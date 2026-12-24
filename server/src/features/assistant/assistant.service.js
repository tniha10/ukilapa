import { env } from "../../config/env.js";
import { listApprovedLegalResources } from "./assistant.repository.js";

const AI_TIMEOUT_MS = 10 * 1000;
const MAX_RESULTS = 3;

const FALLBACK_BY_LANG = {
  en:
    "No verified source was found for this question. Please contact a qualified lawyer " +
    "or call 16699 for legal aid, or 999 in an emergency.",
  bn:
    "এই প্রশ্নের সঙ্গে মেলে এমন কোনো যাচাইকৃত উৎস পাওয়া যায়নি। অনুগ্রহ করে একজন " +
    "যোগ্য আইনজীবীর সঙ্গে পরামর্শ করুন, আইনি সহায়তার জন্য ১৬৬৯৯ কল করুন, " +
    "অথবা জরুরি অবস্থায় ৯৯৯ কল করুন।",
};

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeLang(value) {
  return value === "bn" ? "bn" : "en";
}

function fallbackFor(lang) {
  return { answer: FALLBACK_BY_LANG[lang], language: lang, results: [], sources: [] };
}

function redactQuestion(message, question) {
  const text = String(message || "");
  return question && question.length >= 3
    ? text.split(question).join("[REDACTED]").slice(0, 500)
    : text.slice(0, 500);
}

function toAiResource(row) {
  return {
    id: String(row.id),
    lawName: row.law_name || "",
    section: row.section || "",
    textBn: row.text_bn || "",
    textEn: row.text_en || "",
    title: row.title,
    url: row.source_url,
    date: row.source_date ? String(row.source_date) : null,
    topic: row.topic || null,
    content: row.content || null,
  };
}

function normalizeAiResponse(data, rows, lang) {
  const answer = typeof data?.answer === "string" ? data.answer.trim() : "";
  const rawResults = Array.isArray(data?.results) ? data.results : [];
  if (!answer || rawResults.length === 0) {
    return fallbackFor(lang);
  }

  const byId = new Map(rows.map((row) => [String(row.id), row]));
  const results = [];
  const seen = new Set();

  for (const item of rawResults) {
    if (results.length >= MAX_RESULTS) break;
    const resourceId = String(item?.resourceId || item?.id || "");
    const row = byId.get(resourceId);
    if (!row || seen.has(resourceId)) continue;

    // Quotes always come from the approved database row, never from the model.
    const quote = (
      lang === "bn"
        ? row.text_bn
        : row.text_en || row.text_bn
    );
    const cleanQuote = String(quote || "").trim();
    const explanation = typeof item?.explanation === "string" ? item.explanation.trim() : "";
    if (!cleanQuote || !explanation) continue;

    seen.add(resourceId);
    results.push({
      resourceId,
      lawName: String(row.law_name || "").trim(),
      section: String(row.section || "").trim(),
      quote: cleanQuote,
      explanation,
      title: row.title,
      url: row.source_url,
      date: row.source_date ? String(row.source_date) : null,
    });
  }

  if (results.length === 0) {
    return fallbackFor(lang);
  }

  return {
    answer,
    language: lang,
    results,
    sources: results.map(({ title, url, date }) => ({ title, url, date })),
  };
}

export async function askLegalAssistant(question, lang) {
  // Questions are never stored or logged.
  const normalizedQuestion = String(question || "").trim();
  if (!normalizedQuestion) {
    throw makeHttpError(400, "A question is required");
  }
  if (normalizedQuestion.length > 2000) {
    throw makeHttpError(400, "Question must be 2000 characters or fewer");
  }

  const language = normalizeLang(lang);
  const rows = await listApprovedLegalResources();
  const resources = rows.map(toAiResource);
  const aiBaseUrl = String(env.AI_SERVICE_URL || "").replace(/\/+$/, "");
  console.log(
    `[assistant] sending resources=${resources.length} lang=${language} to AI service`,
  );
  if (!aiBaseUrl) {
    console.error("[assistant] AI service error: AI_SERVICE_URL is not configured");
    return fallbackFor(language);
  }

  try {
    const response = await fetch(`${aiBaseUrl}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: normalizedQuestion,
        lang: language,
        resources,
      }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(
        `[assistant] AI service error: status=${response.status} type=HttpError`,
      );
      return fallbackFor(language);
    }

    const data = await response.json();
    const normalized = normalizeAiResponse(data, rows, language);
    console.log(
      `[assistant] AI service response: status=${response.status} results=${normalized.results.length} sources=${normalized.sources.length}`,
    );
    return normalized;
  } catch (error) {
    console.error(
      `[assistant] AI service call failed: type=${error?.name || "Error"} status=${error?.status || "n/a"} message=${redactQuestion(error?.message, normalizedQuestion)}`,
    );
    return fallbackFor(language);
  }
}
