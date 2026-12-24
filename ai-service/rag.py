"""Retrieval augmented generation over approved legal passages using Gemini.

Only passages supplied by the server (approved resources) are embedded and sent
to the generation model. Questions, API keys and passage text are never logged;
on failure only the exception type is recorded.
"""

import hashlib
import json
import logging
import os
import re
import threading
import time
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

# Load the service's .env into the environment without overriding explicit variables.
load_dotenv(Path(__file__).resolve().parent / ".env")

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
logger = logging.getLogger(__name__)

KEY_RE = re.compile(r"(?i)(api[_-]?key\s*[=:]\s*)\S+")
GOOGLE_KEY_RE = re.compile(r"AIza[0-9A-Za-z_-]{20,}")


def redact_message(message, question, api_key):
    """Remove the question and API key before logging an error message."""
    text = str(message or "")
    for secret in (api_key, question):
        if secret and len(secret) >= 3:
            text = text.replace(secret, "[REDACTED]")
    text = KEY_RE.sub(r"\1[REDACTED]", text)
    text = GOOGLE_KEY_RE.sub("[REDACTED]", text)
    return " ".join(text.split())[:500]


def log_gemini_error(error, question, api_key):
    status = (
        getattr(error, "code", None)
        or getattr(error, "status_code", None)
        or getattr(getattr(error, "response", None), "status_code", None)
    )
    message = getattr(error, "message", None) or str(error)
    logger.error(
        "Gemini call failed: error_type=%s status=%s message=%s",
        type(error).__name__,
        status,
        redact_message(message, question, api_key),
    )

EMBEDDING_MODEL = "gemini-embedding-001"
SIMILARITY_THRESHOLD = 0.60
MAX_RESULTS = 3
MAX_CACHE_ENTRIES = 1000
GEMINI_TIMEOUT_MS = 12000
TRANSIENT_STATUS_CODES = frozenset({429, 503, 504})

EMBEDDING_CACHE: dict[str, tuple[float, ...]] = {}
CACHE_LOCK = threading.Lock()

FALLBACK_ANSWERS = {
    "en": (
        "No verified source was found for this question. Please contact a qualified lawyer "
        "or call 16699 for legal aid, or 999 in an emergency."
    ),
    "bn": (
        "এই প্রশ্নের সঙ্গে মেলে এমন কোনো যাচাইকৃত উৎস পাওয়া যায়নি। অনুগ্রহ করে একজন "
        "যোগ্য আইনজীবীর সঙ্গে পরামর্শ করুন, আইনি সহায়তার জন্য ১৬৬৯৯ কল করুন, "
        "অথবা জরুরি অবস্থায় ৯৯৯ কল করুন।"
    ),
}


def fallback_response(lang: str) -> dict:
    return {
        "answer": FALLBACK_ANSWERS[lang],
        "language": lang,
        "results": [],
        "sources": [],
    }


def cache_key(text: str, task_type: str) -> str:
    payload = f"{task_type}\0{text}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def embed_texts(client, texts: list[str], task_type: str) -> list[tuple[float, ...]]:
    """Embed texts with gemini-embedding-001, reusing cached vectors by text hash."""
    if not texts:
        return []

    keys = [cache_key(text, task_type) for text in texts]
    with CACHE_LOCK:
        cached = [EMBEDDING_CACHE.get(key) for key in keys]
        missing_indices = [i for i, vector in enumerate(cached) if vector is None]
        missing_texts = list(dict.fromkeys(texts[i] for i in missing_indices))

    logger.info(
        "Embeddings: model=%s task_type=%s requested=%d cache_hits=%d cache_misses=%d",
        EMBEDDING_MODEL,
        task_type,
        len(texts),
        len(texts) - len(missing_indices),
        len(missing_texts),
    )

    if missing_texts:
        response = client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=missing_texts,
            config=types.EmbedContentConfig(task_type=task_type),
        )
        embeddings = getattr(response, "embeddings", None) or []
        if len(embeddings) != len(missing_texts):
            raise RuntimeError("Unexpected embedding response length")

        fresh = {}
        for text, embedding in zip(missing_texts, embeddings):
            values = getattr(embedding, "values", None)
            if not values:
                raise RuntimeError("Empty embedding vector")
            fresh[cache_key(text, task_type)] = tuple(float(value) for value in values)

        with CACHE_LOCK:
            if len(EMBEDDING_CACHE) + len(fresh) > MAX_CACHE_ENTRIES:
                EMBEDDING_CACHE.clear()
            EMBEDDING_CACHE.update(fresh)
            cached = [EMBEDDING_CACHE.get(key) for key in keys]

    if any(vector is None for vector in cached):
        raise RuntimeError("Missing embedding vector")
    return cached


def cosine_similarity(a: tuple[float, ...], b: tuple[float, ...]) -> float:
    if len(a) != len(b) or not a:
        return 0.0
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(y * y for y in b) ** 0.5
    if not norm_a or not norm_b:
        return 0.0
    return dot / (norm_a * norm_b)


def build_passages(resources: list[dict]) -> list[dict]:
    """Build exact passable texts from approved resources."""
    passages = []
    for resource in resources or []:
        resource_id = str(resource.get("id") or "").strip()
        law_name = str(resource.get("lawName") or "").strip()
        section = str(resource.get("section") or "").strip()
        title = str(resource.get("title") or "").strip()
        url = str(resource.get("url") or "").strip()
        date = str(resource.get("date")) if resource.get("date") else None

        texts = []
        for lang, field in (("bn", "textBn"), ("en", "textEn")):
            text = str(resource.get(field) or "").strip()
            if text:
                texts.append((lang, text))
        if not texts:
            content = str(resource.get("content") or "").strip()
            if content:
                texts.append(("en", content))

        for lang, text in texts:
            embedding_text = " | ".join(part for part in (law_name, section, text) if part)
            passages.append(
                {
                    "resourceId": resource_id,
                    "lawName": law_name,
                    "section": section,
                    "title": title,
                    "url": url,
                    "date": date,
                    "lang": lang,
                    "text": text,
                    "embedding_text": embedding_text,
                }
            )
    return passages


def select_passages(client, question: str, passages: list[dict]) -> list[dict]:
    """Embed question and passages, keep the top 3 distinct resources above threshold."""
    if not passages:
        return []

    query_vector = embed_texts(client, [question], "QUESTION_ANSWERING")[0]
    passage_vectors = embed_texts(
        client,
        [passage["embedding_text"] for passage in passages],
        "RETRIEVAL_DOCUMENT",
    )

    scored = []
    for passage, vector in zip(passages, passage_vectors):
        score = cosine_similarity(query_vector, vector)
        logger.info(
            "Similarity: score=%.4f threshold=%.4f above_threshold=%s resource=%s passage_lang=%s",
            score,
            SIMILARITY_THRESHOLD,
            score >= SIMILARITY_THRESHOLD,
            passage["resourceId"],
            passage["lang"],
        )
        if score >= SIMILARITY_THRESHOLD:
            scored.append((score, passage))

    scored.sort(key=lambda item: item[0], reverse=True)

    selected = []
    seen = set()
    for _, passage in scored:
        key = passage["resourceId"] or passage["text"]
        if key in seen:
            continue
        seen.add(key)
        selected.append(passage)
        if len(selected) >= MAX_RESULTS:
            break
    logger.info(
        "Retrieval: threshold=%.4f above_threshold=%d selected=%d max_results=%d",
        SIMILARITY_THRESHOLD,
        len(scored),
        len(selected),
        MAX_RESULTS,
    )
    return selected


def generation_config(lang: str) -> types.GenerateContentConfig:
    language_instruction = (
        "Respond entirely in Bangla (বাংলা)."
        if lang == "bn"
        else "Respond entirely in English."
    )
    system_instruction = (
        "You are UkilApa's preliminary legal information assistant for Bangladesh. "
        "Use ONLY the numbered passages provided in the user message. Do not use any other "
        "law, source, or outside knowledge, and do not invent or reproduce legal text. "
        'When referring to a passage, say that the law or provision "may be relevant" '
        '(in Bangla: "প্রাসঙ্গিক হতে পারে") to the described situation. '
        "Never decide guilt, liability, or the outcome of a case, and never promise or "
        "predict a legal result. This is not legal advice. "
        "If the passages do not answer the question, say so and advise speaking with a "
        "qualified lawyer, calling 16699 for legal aid, or calling 999 in an emergency. "
        "Do not ask for or repeat personal names, phone numbers, or addresses. "
        f"{language_instruction} "
        'Return ONLY valid JSON with keys "answer" (2-3 short sentences of general '
        'information) and "explanations" (an array of short explanations, one per numbered '
        "passage in the same order, each noting that the law may be relevant)."
    )
    return types.GenerateContentConfig(
        system_instruction=system_instruction,
        temperature=0.2,
        response_mime_type="application/json",
    )


def build_prompt(question: str, passages: list[dict], lang: str) -> str:
    lines = [f"Question: {question}", "", "Approved passages (use only these):"]
    for index, passage in enumerate(passages, start=1):
        lines.append(
            f"[{index}] Law: {passage['lawName'] or 'Not specified'} | "
            f"Section: {passage['section'] or 'Not specified'}"
        )
        lines.append(passage["text"])
        lines.append("")
    lines.append("Explain only what the passages say, in " + ("Bangla." if lang == "bn" else "English."))
    return "\n".join(lines)


def generate_explanations(client, question: str, passages: list[dict], lang: str) -> dict:
    model = os.environ.get("GEMINI_MODEL") or ""
    if not model:
        raise RuntimeError("GEMINI_MODEL is not configured")

    logger.info("Generation: model=%s passages=%d lang=%s", model, len(passages), lang)
    response = client.models.generate_content(
        model=model,
        contents=build_prompt(question, passages, lang),
        config=generation_config(lang),
    )
    text = getattr(response, "text", None)
    if not text:
        raise RuntimeError("Empty generation response")

    data = json.loads(text)
    answer = data.get("answer") if isinstance(data, dict) else None
    explanations = data.get("explanations") if isinstance(data, dict) else None
    if not isinstance(answer, str) or not answer.strip():
        raise RuntimeError("Invalid generation answer")
    if not isinstance(explanations, list):
        raise RuntimeError("Invalid generation explanations")

    clean_explanations = [
        item.strip() if isinstance(item, str) else "" for item in explanations[: len(passages)]
    ]
    clean_explanations.extend([""] * (len(passages) - len(clean_explanations)))
    return {"answer": answer.strip(), "explanations": clean_explanations}


def answer_question(question: str, resources: list[dict] | None, lang: str = "en") -> dict:
    """Retrieve top matching passages and generate a grounded explanation."""
    language = "bn" if lang == "bn" else "en"
    api_key = os.environ.get("GEMINI_API_KEY") or ""
    try:
        logger.info(
            "AI /ask: resources=%d lang=%s threshold=%.4f",
            len(resources or []),
            language,
            SIMILARITY_THRESHOLD,
        )
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is not configured")

        client = genai.Client(api_key=api_key)
        passages = build_passages(resources)
        logger.info("AI /ask: passages=%d", len(passages))
        if not passages:
            return fallback_response(language)

        selected = select_passages(client, question, passages)
        if not selected:
            return fallback_response(language)

        generated = generate_explanations(client, question, selected, language)
        results = []
        for passage, explanation in zip(selected, generated["explanations"]):
            if explanation:
                results.append(
                    {
                        "resourceId": passage["resourceId"],
                        "lawName": passage["lawName"],
                        "section": passage["section"],
                        "explanation": explanation,
                    }
                )
        if not results:
            return fallback_response(language)

        used_ids = {result["resourceId"] for result in results}
        sources = []
        seen_sources = set()
        for passage in selected:
            if passage["resourceId"] not in used_ids:
                continue
            key = passage["resourceId"] or passage["text"]
            if key in seen_sources:
                continue
            seen_sources.add(key)
            sources.append(
                {
                    "title": passage["title"],
                    "url": passage["url"],
                    "date": passage["date"],
                }
            )

        return {
            "answer": generated["answer"],
            "language": language,
            "results": results,
            "sources": sources,
        }
    except Exception as error:
        # Never log the question or the API key.
        log_gemini_error(error, question, api_key)
        return fallback_response(language)
