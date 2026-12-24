import { env } from "../../config/env.js";
import { listApprovedLegalResources } from "./assistant.repository.js";

const AI_TIMEOUT_MS = 10 * 1000;
const UNAVAILABLE_ANSWER =
  "No answer is generated because the legal assistant service is unavailable. Please try again later or contact a qualified lawyer.";

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function toAiResource(row) {
  return {
    title: row.title,
    url: row.source_url,
    date: row.source_date ? String(row.source_date) : null,
    topic: row.topic || null,
    content: row.content || null,
  };
}

function normalizeAiResponse(data) {
  const answer = typeof data?.answer === "string" ? data.answer.trim() : "";
  if (!answer) return null;

  const sources = Array.isArray(data?.sources)
    ? data.sources.slice(0, 10).map((source) => ({
        title: typeof source?.title === "string" ? source.title : "",
        url: typeof source?.url === "string" ? source.url : "",
        date: source?.date ? String(source.date) : null,
      }))
    : [];

  return { answer, sources };
}

export async function askLegalAssistant(question) {
  // Questions are never stored or logged.
  const normalizedQuestion = String(question || "").trim();
  if (!normalizedQuestion) {
    throw makeHttpError(400, "A question is required");
  }
  if (normalizedQuestion.length > 2000) {
    throw makeHttpError(400, "Question must be 2000 characters or fewer");
  }

  const rows = await listApprovedLegalResources();
  const resources = rows.map(toAiResource);
  const aiBaseUrl = String(env.AI_SERVICE_URL || "").replace(/\/+$/, "");
  if (!aiBaseUrl) {
    return { answer: UNAVAILABLE_ANSWER, sources: [] };
  }

  try {
    const response = await fetch(`${aiBaseUrl}/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: normalizedQuestion, resources }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });

    if (!response.ok) {
      return { answer: UNAVAILABLE_ANSWER, sources: [] };
    }

    const data = await response.json();
    return normalizeAiResponse(data) || { answer: UNAVAILABLE_ANSWER, sources: [] };
  } catch {
    return { answer: UNAVAILABLE_ANSWER, sources: [] };
  }
}
