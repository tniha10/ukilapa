import crypto from "node:crypto";
import {
  createCaseSummary,
  findCaseSummaryById,
  findCaseSummaryByIdForUser,
  getCaseSummaryStatsByUserId,
  listCaseSummariesByUserId,
  updateCaseSummaryByIdForUser,
} from "./cases.repository.js";
import { generateCaseDraft, getSupportedCategories, isSupportedCategory } from "./cases.generator.js";

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeText(value) {
  return String(value || "").trim();
}

function normalizeOptionalText(value) {
  const text = normalizeText(value);
  return text || null;
}

function isValidDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function validateIncidentDate(value) {
  const text = normalizeText(value);
  if (!text) return null;

  if (!isValidDateString(text)) {
    throw makeHttpError(400, "Incident date must be a valid date");
  }

  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    throw makeHttpError(400, "Incident date must be a valid date");
  }

  const today = new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (date > todayUtc) {
    throw makeHttpError(400, "Incident date cannot be in the future");
  }

  return text;
}

function normalizeCaseInput(payload, { requireSummary = true } = {}) {
  const title = normalizeText(payload.title);
  const category = normalizeText(payload.category);
  const parties = normalizeText(payload.parties);
  const incidentDate = validateIncidentDate(payload.incidentDate);
  const facts = normalizeText(payload.facts);
  const desiredOutcome = normalizeOptionalText(payload.desiredOutcome);
  const summary = normalizeText(payload.summary);
  const status = normalizeText(payload.status) || "draft";

  if (title.length < 3) {
    throw makeHttpError(400, "Title must be at least 3 characters");
  }

  if (!isSupportedCategory(category)) {
    throw makeHttpError(400, "A valid category is required");
  }

  if (!parties) {
    throw makeHttpError(400, "Parties are required");
  }

  if (facts.length < 20) {
    throw makeHttpError(400, "Facts must be at least 20 characters");
  }

  if (requireSummary && summary.length < 20) {
    throw makeHttpError(400, "Summary must be at least 20 characters");
  }

  if (status !== "draft") {
    throw makeHttpError(400, "Invalid status");
  }

  return {
    title,
    category,
    parties,
    incidentDate,
    facts,
    desiredOutcome,
    summary,
    status,
  };
}

function toPublicCase(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    parties: row.parties,
    incidentDate: row.incident_date,
    facts: row.facts,
    desiredOutcome: row.desired_outcome,
    summary: row.summary,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listCaseCategories() {
  return getSupportedCategories();
}

export async function createDraft(payload) {
  // Draft is generated from provided fields only; no facts are invented.
  const input = normalizeCaseInput(payload, { requireSummary: false });
  const summary = generateCaseDraft({
    title: input.title,
    category: input.category,
    parties: input.parties,
    incidentDate: input.incidentDate,
    facts: input.facts,
    desiredOutcome: input.desiredOutcome,
  });

  return { summary };
}

export async function createCase(userId, payload) {
  const input = normalizeCaseInput(payload, { requireSummary: true });
  const row = await createCaseSummary({
    id: crypto.randomUUID(),
    userId,
    ...input,
  });

  return toPublicCase(row);
}

export async function listMyCases(userId) {
  const rows = await listCaseSummariesByUserId(userId);
  return rows.map(toPublicCase);
}

export async function getMyCase(userId, caseId) {
  const row = await findCaseSummaryByIdForUser(caseId, userId);
  if (!row) {
    throw makeHttpError(404, "Case summary not found");
  }
  return toPublicCase(row);
}

export async function updateMyCase(userId, caseId, payload) {
  const input = normalizeCaseInput(payload, { requireSummary: true });
  const row = await updateCaseSummaryByIdForUser(caseId, userId, input);
  if (!row) {
    throw makeHttpError(404, "Case summary not found");
  }
  return toPublicCase(row);
}

export async function getMyCaseSummaryStats(userId) {
  const row = await getCaseSummaryStatsByUserId(userId);
  return {
    summaryCount: row.summary_count || 0,
    latestTitle: row.latest_title || null,
  };
}

export async function getOwnedCaseSummary(userId, caseId) {
  return getMyCase(userId, caseId);
}

export async function getCaseSummaryByIdForAuthorizedAccess(caseId) {
  const row = await findCaseSummaryById(caseId);
  if (!row) {
    throw makeHttpError(404, "Case summary not found");
  }
  return toPublicCase(row);
}
