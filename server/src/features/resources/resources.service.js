import crypto from "node:crypto";
import {
  createLegalResource,
  deleteLegalResource,
  findLegalResourceById,
  listLegalResources,
  retireLegalResource,
  updateLegalResource,
} from "./resources.repository.js";

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeText(value) {
  return String(value || "").trim();
}

function validateSourceUrl(value) {
  const url = normalizeText(value);
  if (!url || url.length > 2048 || /\s/.test(url)) {
    throw makeHttpError(400, "A valid source URL is required");
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw makeHttpError(400, "A valid source URL is required");
  }

  if ((parsed.protocol !== "http:" && parsed.protocol !== "https:") || !parsed.hostname) {
    throw makeHttpError(400, "Source URL must use http:// or https://");
  }

  return parsed.toString();
}

function validateSourceDate(value) {
  const date = normalizeText(value);
  if (!date) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T00:00:00Z`).getTime())) {
    throw makeHttpError(400, "A valid source date is required");
  }
  return date;
}

function validateContent(value) {
  const content = normalizeText(value);
  if (!content) return null;
  if (content.length > 20000) {
    throw makeHttpError(400, "Content must be 20000 characters or fewer");
  }
  return content;
}

function validateResourcePayload(payload) {
  const title = normalizeText(payload.title);
  if (title.length < 2 || title.length > 200) {
    throw makeHttpError(400, "Title must be between 2 and 200 characters");
  }

  const topic = normalizeText(payload.topic);
  if (topic.length < 2 || topic.length > 100) {
    throw makeHttpError(400, "Topic must be between 2 and 100 characters");
  }

  return {
    title,
    sourceUrl: validateSourceUrl(payload.sourceUrl),
    topic,
    sourceDate: validateSourceDate(payload.sourceDate),
    content: validateContent(payload.content),
  };
}

function toResource(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    sourceUrl: row.source_url,
    topic: row.topic,
    sourceDate: row.source_date,
    content: row.content,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function listResources() {
  const rows = await listLegalResources();
  return rows.map(toResource);
}

export async function addResource(payload) {
  const data = validateResourcePayload(payload || {});
  const row = await createLegalResource({ id: crypto.randomUUID(), ...data });
  return toResource(row);
}

export async function updateResource(id, payload) {
  const existing = await findLegalResourceById(normalizeText(id));
  if (!existing) {
    throw makeHttpError(404, "Legal resource not found");
  }

  const data = validateResourcePayload(payload || {});
  const row = await updateLegalResource({ id: existing.id, ...data });
  return toResource(row);
}

export async function retireResource(id) {
  const existing = await findLegalResourceById(normalizeText(id));
  if (!existing) {
    throw makeHttpError(404, "Legal resource not found");
  }

  const row = await retireLegalResource(existing.id);
  return toResource(row);
}

export async function removeResource(id) {
  const row = await deleteLegalResource(normalizeText(id));
  if (!row) {
    throw makeHttpError(404, "Legal resource not found");
  }
  return toResource(row);
}
