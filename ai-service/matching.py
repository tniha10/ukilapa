"""Keyword / TF-IDF passage matching for English and Bangla legal resources.

Only the passages supplied in `resources` are used. Nothing is stored or logged.
"""

import math
import re
from collections import Counter

TOKEN_RE = re.compile(r"[\w\u0980-\u09ff]+", re.UNICODE)
BANGLA_RE = re.compile(r"^[\u0980-\u09ff]+$")
SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?\u0964])\s+")
PARAGRAPH_SPLIT_RE = re.compile(r"\n\s*\n")

ENGLISH_STOPWORDS = frozenset({
    "a", "about", "an", "and", "are", "at", "be", "been", "being", "by",
    "can", "do", "does", "for", "from", "had", "has", "have", "here", "how",
    "i", "if", "in", "into", "is", "it", "its", "know", "me", "my", "need",
    "of", "on", "or", "our", "please", "tell", "that", "the", "their",
    "there", "these", "this", "those", "to", "want", "was", "we", "were",
    "what", "when", "where", "which", "who", "with", "you", "your",
})

BANGLA_STOPWORDS = frozenset({
    "আমি", "আমার", "আমাদের", "আপনি", "আপনার", "কি", "কী", "কেন", "কোথায়",
    "কোথায়", "কখন", "কে", "কার", "যে", "যা", "এবং", "ও", "বা", "তবে",
    "কিন্তু", "এ", "এটি", "সেটি", "এই", "সেই", "একটি", "এর", "এরপর",
    "থেকে", "দিয়ে", "দিয়ে", "জন্য", "সম্পর্কে", "বিষয়ে", "বিষয়ে",
    "জানতে", "চাই", "করি", "করব", "করে", "করতে", "হয়", "হয়", "আছে",
    "নেই", "না", "হ্যাঁ", "ধরুন", "দয়া করে", "দয়া করে", "প্লিজ",
})

STOPWORDS = ENGLISH_STOPWORDS | BANGLA_STOPWORDS

CONFIDENCE_THRESHOLD = 0.25
MIN_MATCHED_TERMS = 1
MIN_COVERAGE = 0.25
MAX_SOURCES = 3

FALLBACK_ANSWER = (
    "No verified source was found for this question. "
    "Please contact a qualified lawyer or call 16699 (999 in an emergency)."
)


def normalize_token(token):
    """Light suffix folding for English; Bangla tokens stay intact."""
    if BANGLA_RE.match(token) or not token.isascii():
        return token
    if len(token) > 5 and token.endswith("ies"):
        return token[:-3] + "y"
    for suffix in ("ing", "ed", "es", "s"):
        if len(token) > 4 and token.endswith(suffix):
            stem = token[: -len(suffix)]
            if len(stem) >= 3:
                return stem
    return token


def tokenize(text):
    if not text:
        return []
    return [token.lower() for token in TOKEN_RE.findall(str(text))]


def content_terms(text):
    """Return (base_terms, weighted_feature_counter) for a piece of text."""
    base = set()
    features = Counter()
    for raw in tokenize(text):
        if raw in STOPWORDS or len(raw) < 2:
            continue
        term = normalize_token(raw)
        base.add(term)
        features[term] += 1

        # Character trigrams help Bangla inflectional variants match.
        if BANGLA_RE.match(term) and len(term) >= 4:
            for index in range(len(term) - 2):
                features[f"~{term[index:index + 3]}"] += 1

    return base, features


def _idf(document_features, corpus_size):
    doc_freq = Counter()
    for features in document_features:
        doc_freq.update(features.keys())
    return {
        term: math.log(1 + (corpus_size + 1) / (freq + 1)) + 1
        for term, freq in doc_freq.items()
    }


def _tfidf_vector(features, idf):
    return {term: count * idf.get(term, 0.0) for term, count in features.items()}


def _cosine(vector_a, vector_b):
    if not vector_a or not vector_b:
        return 0.0
    shared = vector_a.keys() & vector_b.keys()
    if not shared:
        return 0.0
    dot = sum(vector_a[term] * vector_b[term] for term in shared)
    norm_a = math.sqrt(sum(value * value for value in vector_a.values()))
    norm_b = math.sqrt(sum(value * value for value in vector_b.values()))
    if not norm_a or not norm_b:
        return 0.0
    return dot / (norm_a * norm_b)


def _overlap_score(query_features, doc_features, idf):
    """Confidence combining TF-IDF similarity and query feature coverage."""
    if not query_features:
        return 0.0, 0

    query_terms = set(query_features.keys())
    matched = len(query_terms & set(doc_features.keys()))
    coverage = matched / len(query_terms)

    cosine = _cosine(_tfidf_vector(query_features, idf), _tfidf_vector(doc_features, idf))
    confidence = 0.6 * cosine + 0.4 * coverage
    if matched < MIN_MATCHED_TERMS or coverage < MIN_COVERAGE:
        return 0.0, matched
    return confidence, matched


def split_passages(content):
    """Split source content into exact passages (paragraphs or sentences)."""
    text = str(content or "").strip()
    if not text:
        return []

    passages = []
    for paragraph in PARAGRAPH_SPLIT_RE.split(text):
        paragraph = paragraph.strip()
        if not paragraph:
            continue
        if len(paragraph) > 600:
            for sentence in SENTENCE_SPLIT_RE.split(paragraph):
                sentence = sentence.strip()
                if sentence:
                    passages.append(sentence)
        else:
            passages.append(paragraph)

    return passages or [text]


def best_passage(content, query_features, doc_features):
    """Return the highest-scoring exact passage from the resource content."""
    passages = split_passages(content)
    if not passages:
        return None, 0.0, 0

    passage_data = [content_terms(passage) for passage in passages]
    corpus = [features for _, features in passage_data] + [query_features]
    idf = _idf(corpus, len(corpus))
    query_vector = _tfidf_vector(query_features, idf)
    query_terms = set(query_features.keys())

    best = None
    best_score = 0.0
    best_matched = 0
    for passage, (_, p_features) in zip(passages, passage_data):
        score, matched = _overlap_score(query_features, p_features, idf)
        if matched < MIN_MATCHED_TERMS:
            continue
        cosine = _cosine(query_vector, _tfidf_vector(p_features, idf))
        score = 0.6 * cosine + 0.4 * (len(query_terms & set(p_features.keys())) / len(query_terms))
        if score > best_score:
            best, best_score, best_matched = passage, score, matched

    if best is None:
        return None, 0.0, best_matched
    return best, best_score, best_matched


def answer_question(question, resources):
    """Rank supplied resources and return the matched passage with sources."""
    _, query_features = content_terms(question)
    if not query_features:
        return {"answer": FALLBACK_ANSWER, "sources": []}

    scored = []
    for resource in resources or []:
        content = str(resource.get("content") or "").strip()
        if not content:
            continue
        _, doc_features = content_terms(
            " ".join([
                str(resource.get("title") or ""),
                str(resource.get("topic") or ""),
                content,
            ])
        )
        scored.append((resource, doc_features))

    if not scored:
        return {"answer": FALLBACK_ANSWER, "sources": []}

    corpus = [features for _, features in scored] + [query_features]
    idf = _idf(corpus, len(corpus))

    candidates = []
    for resource, doc_features in scored:
        confidence, _ = _overlap_score(query_features, doc_features, idf)
        if confidence >= CONFIDENCE_THRESHOLD:
            candidates.append((confidence, resource, doc_features))

    if not candidates:
        return {"answer": FALLBACK_ANSWER, "sources": []}

    candidates.sort(key=lambda item: (item[0], item[1].get("title") or ""), reverse=True)
    _, top_resource, top_doc_features = candidates[0]

    passage, _, _ = best_passage(
        top_resource.get("content"), query_features, top_doc_features
    )
    if not passage:
        return {"answer": FALLBACK_ANSWER, "sources": []}

    sources = [
        {
            "title": str(resource.get("title") or ""),
            "url": str(resource.get("url") or ""),
            "date": str(resource.get("date")) if resource.get("date") else None,
        }
        for _, resource, _ in candidates[:MAX_SOURCES]
    ]

    return {"answer": passage, "sources": sources}
