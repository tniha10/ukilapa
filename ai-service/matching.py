"""English and Bangla keyword matching over approved legal resources.

Only the resources supplied by the server are searched. Nothing is stored or
logged, no embeddings or models are used, and quotes are exact stored texts.
"""
import re

TOKEN_RE = re.compile(r"[^\W_]+", re.UNICODE)
BANGLA_RE = re.compile(r"^[\u0980-\u09ff]+$")

ENGLISH_STOPWORDS = frozenset({
    "a", "about", "am", "an", "and", "are", "at", "be", "been", "being", "by",
    "can", "do", "does", "for", "from", "had", "has", "have", "here", "how",
    "i", "if", "in", "into", "is", "it", "its", "know", "law", "me", "my",
    "need", "of", "on", "or", "our", "please", "tell", "that", "the", "their",
    "there", "these", "this", "those", "to", "want", "was", "we", "were",
    "what", "when", "where", "which", "who", "with", "would", "you", "your",
})

BANGLA_STOPWORDS = frozenset({
    "আমি", "আমার", "আমাদের", "আপনি", "আপনার", "কি", "কী", "কেন", "কোথায়",
    "কোথায়", "কখন", "কে", "কার", "যে", "যা", "এবং", "ও", "বা", "তবে",
    "কিন্তু", "এ", "এটি", "সেটি", "এই", "সেই", "একটি", "এর", "এরপর",
    "থেকে", "দিয়ে", "দিয়ে", "জন্য", "সম্পর্কে", "বিষয়ে", "বিষয়ে",
    "জানতে", "চাই", "করি", "করব", "করে", "করতে", "হয়", "হয়", "আছে",
    "নেই", "না", "হ্যাঁ", "ধরুন", "দয়া করে", "দয়া করে", "প্লিজ", "কীভাবে",
})

STOPWORDS = ENGLISH_STOPWORDS | BANGLA_STOPWORDS

# English and Bangla synonyms for each supported legal topic.
TOPIC_SYNONYMS = {
    "maintenance": {
        "en": (
            "maintenance", "monthly support", "financial support", "alimony",
            "spousal support", "child support", "support allowance", "allowance",
            "support",
        ),
        "bn": (
            "ভরণপোষণ", "মাসিক ভাতা", "মাসিক সহায়তা", "মাসিক সহায়তা",
            "আর্থিক সহায়তা", "আর্থিক সহায়তা", "ভাতা", "খরচ",
        ),
    },
    "divorce": {
        "en": ("divorce", "separation", "marital", "marriage", "talaq", "khula", "family law"),
        "bn": ("বিবাহবিচ্ছেদ", "তালাক", "খুলা", "বৈবাহিক", "বিবাহ", "পারিবারিক আইন"),
    },
    "domestic_violence_dowry": {
        "en": ("domestic violence", "dowry", "cruelty", "abuse", "violence", "spousal abuse"),
        "bn": ("গার্হস্থ্য সহিংসতা", "যৌতুক", "নির্যাতন", "সহিংসতা", "অত্যাচার"),
    },
    "child_custody": {
        "en": ("child custody", "custody", "visitation", "guardianship", "child", "children"),
        "bn": ("শিশু হেফাজত", "হেফাজত", "অভিভাবকত্ব", "সন্তান", "শিশু", "দেখাশোনা"),
    },
    "sexual_harassment": {
        "en": ("sexual harassment", "harassment", "eve teasing", "molestation", "assault"),
        "bn": ("যৌন হয়রানি", "যৌন হয়রানি", "হয়রানি", "হয়রানি", "ইভ টিজিং", "যৌন নির্যাতন"),
    },
    "child_marriage": {
        "en": ("child marriage", "early marriage", "underage marriage", "minor marriage"),
        "bn": ("বাল্যবিবাহ", "শিশু বিবাহ", "অপ্রাপ্তবয়স্ক বিবাহ", "কম বয়সে বিবাহ"),
    },
    "inheritance": {
        "en": ("inheritance", "succession", "property", "will", "heir", "estate"),
        "bn": ("উত্তরাধিকার", "সম্পত্তি", "উইল", "উত্তরাধিকারী"),
    },
    "gender_discrimination": {
        "en": ("gender discrimination", "discrimination", "equality", "equal pay"),
        "bn": ("লিঙ্গ বৈষম্য", "বৈষম্য", "সমতা", "সমান অধিকার"),
    },
    "legal_aid": {
        "en": ("legal aid", "helpline", "lawyer", "legal assistance"),
        "bn": ("আইনি সহায়তা", "আইনি সহায়তা", "হেল্পলাইন", "আইনজীবী"),
    },
}

MIN_SCORE = 2
MAX_RESULTS = 3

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


def normalize_text(value):
    return " ".join(str(value or "").lower().split())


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
    tokens = []
    for raw in TOKEN_RE.findall(normalize_text(text)):
        if raw in STOPWORDS:
            continue
        token = normalize_token(raw)
        if token in STOPWORDS or len(token) < (2 if BANGLA_RE.match(token) else 3):
            continue
        tokens.append(token)
    return tokens


def english_term(term):
    return " ".join(normalize_token(word) for word in term.lower().split())


def has_term(term, prepared):
    """Check a synonym in the prepared resource text."""
    if BANGLA_RE.match(term):
        return term in prepared["search"]
    return f" {english_term(term)} " in prepared["tokens"]


def matched_topic_keys(text):
    """Find canonical topics mentioned in English or Bangla text."""
    search = normalize_text(text)
    tokens = f" {' '.join(tokenize(text))} "
    keys = set()
    for key, group in TOPIC_SYNONYMS.items():
        if any(has_term(term, {"search": search, "tokens": tokens}) for term in group["en"] + group["bn"]):
            keys.add(key)
    return keys


def prepare_resource(resource):
    searchable = " ".join(
        normalize_text(resource.get(field))
        for field in ("lawName", "topic", "textEn", "textBn")
    )
    topic_text = " ".join(
        normalize_text(resource.get(field)) for field in ("lawName", "topic")
    )
    return {
        "search": searchable,
        "tokens": f" {' '.join(tokenize(searchable))} ",
        "topic_keys": matched_topic_keys(topic_text),
    }


def score_resource(query_tokens, query_topics, prepared):
    score = 0
    for token in query_tokens:
        if BANGLA_RE.match(token):
            if token in prepared["search"]:
                score += 1
        elif f" {token} " in prepared["tokens"]:
            score += 1

    for key in query_topics:
        group = TOPIC_SYNONYMS[key]
        if any(has_term(term, prepared) for term in group["en"] + group["bn"]):
            score += 3
        if key in prepared["topic_keys"]:
            score += 2
    return score


def stored_quote(resource, lang):
    primary, secondary = ("textBn", "textEn") if lang == "bn" else ("textEn", "textBn")
    return (
        str(resource.get(primary) or "").strip()
        or str(resource.get(secondary) or "").strip()
    )


def fallback_response(lang):
    return {
        "answer": FALLBACK_ANSWERS[lang],
        "language": lang,
        "results": [],
        "sources": [],
    }


def answer_question(question, resources, lang="en"):
    """Match keywords and return exact stored quotes with their sources."""
    language = "bn" if lang == "bn" else "en"
    query_tokens = tokenize(question)
    query_topics = matched_topic_keys(question)
    if not query_tokens and not query_topics:
        return fallback_response(language)

    candidates = []
    for resource in resources or []:
        quote = stored_quote(resource, language)
        if not quote:
            continue
        prepared = prepare_resource(resource)
        score = score_resource(query_tokens, query_topics, prepared)
        if score >= MIN_SCORE:
            candidates.append((score, resource, quote))

    if not candidates:
        return fallback_response(language)

    candidates.sort(key=lambda item: (-item[0], str(item[1].get("id") or "")))
    selected = candidates[:MAX_RESULTS]

    results = []
    sources = []
    seen = set()
    for _, resource, quote in selected:
        resource_id = str(resource.get("id") or "")
        key = resource_id or quote
        if key in seen:
            continue
        seen.add(key)
        results.append(
            {
                "resourceId": resource_id,
                "lawName": str(resource.get("lawName") or "").strip(),
                "section": str(resource.get("section") or "").strip(),
                "quote": quote,
            }
        )
        sources.append(
            {
                "title": str(resource.get("title") or "").strip(),
                "url": str(resource.get("url") or "").strip(),
                "date": str(resource.get("date")) if resource.get("date") else None,
            }
        )

    if not results:
        return fallback_response(language)

    return {
        "answer": results[0]["quote"],
        "language": language,
        "results": results,
        "sources": sources,
    }
