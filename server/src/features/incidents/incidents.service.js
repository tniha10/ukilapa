import crypto from "node:crypto";
import {
  createIncident,
  findIncidentByTrackingId,
  getIncidentStats as getIncidentStatsFromRepository,
  getIncidentSummaryByUserId,
  listIncidentsByUserId,
} from "./incidents.repository.js";

const ALLOWED_TYPES = new Set([
  "domestic_violence",
  "sexual_harassment",
  "stalking",
  "workplace_harassment",
  "assault",
  "other",
]);

const URGENCY_TO_PRIORITY = {
  immediate_danger: "critical",
  needs_help: "high",
  already_happened: "normal",
};

const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;

const trackingLookups = new Map();
const TRACKING_WINDOW_MS = 15 * 60 * 1000;
const TRACKING_MAX_ATTEMPTS = 20;

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeText(value) {
  return String(value || "").trim();
}

function isValidDateString(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function validateIncidentDate(value) {
  if (!isValidDateString(value)) {
    throw makeHttpError(400, "A valid incident date is required");
  }

  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) {
    throw makeHttpError(400, "A valid incident date is required");
  }

  const today = new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (date > todayUtc) {
    throw makeHttpError(400, "Incident date cannot be in the future");
  }

  return value;
}

function generateTrackingId() {
  // Random and unguessable; formatted for readability.
  return crypto.randomBytes(10).toString("hex").toUpperCase();
}

function checkTrackingLimit(ip) {
  const key = ip || "unknown";
  const entry = trackingLookups.get(key);

  if (!entry || entry.resetAt <= Date.now()) {
    return;
  }

  if (entry.count >= TRACKING_MAX_ATTEMPTS) {
    throw makeHttpError(429, "Too many tracking attempts. Please try again later.");
  }
}

function recordTrackingLookup(ip) {
  const key = ip || "unknown";
  const entry = trackingLookups.get(key);

  if (!entry || entry.resetAt <= Date.now()) {
    trackingLookups.set(key, { count: 1, resetAt: Date.now() + TRACKING_WINDOW_MS });
    return;
  }

  entry.count += 1;
  trackingLookups.set(key, entry);
}

function toPublicIncident(row) {
  return {
    trackingId: row.tracking_id,
    incidentType: row.incident_type,
    incidentDate: row.incident_date,
    district: row.district,
    urgencyAnswer: row.urgency_answer,
    priority: row.priority,
    status: row.status,
    createdAt: row.created_at,
  };
}

function toTrackResult(row) {
  return {
    trackingId: row.tracking_id,
    status: row.status,
    date: row.created_at,
  };
}

export async function createIncidentReport(payload, userId) {
  const incidentType = normalizeText(payload.incidentType);
  const incidentDate = validateIncidentDate(normalizeText(payload.incidentDate));
  const district = normalizeText(payload.district);
  const description = normalizeText(payload.description);
  const urgencyAnswer = normalizeText(payload.urgencyAnswer);
  const contactPhone = normalizeText(payload.contactPhone);
  const consent = payload.consent === true;

  if (!ALLOWED_TYPES.has(incidentType)) {
    throw makeHttpError(400, "A valid incident type is required");
  }

  if (district.length < 2) {
    throw makeHttpError(400, "District must be at least 2 characters");
  }

  if (description.length < 20) {
    throw makeHttpError(400, "Description must be at least 20 characters");
  }

  if (!Object.hasOwn(URGENCY_TO_PRIORITY, urgencyAnswer)) {
    throw makeHttpError(400, "A valid urgency answer is required");
  }

  if (contactPhone && !PHONE_PATTERN.test(contactPhone)) {
    throw makeHttpError(400, "Contact phone is invalid");
  }

  if (!consent) {
    throw makeHttpError(400, "Consent is required before submitting a report");
  }

  // Priority is set on the server; any client-sent priority is ignored.
  const priority = URGENCY_TO_PRIORITY[urgencyAnswer];
  const trackingId = generateTrackingId();

  await createIncident({
    id: crypto.randomUUID(),
    trackingId,
    userId,
    incidentType,
    incidentDate,
    district,
    description,
    urgencyAnswer,
    priority,
    consent,
    contactPhone: contactPhone || null,
  });

  return { trackingId, status: "submitted" };
}

export async function getMyIncidents(userId) {
  const rows = await listIncidentsByUserId(userId);
  return rows.map(toPublicIncident);
}

export async function trackIncident(trackingId, ip) {
  checkTrackingLimit(ip);

  const normalizedTrackingId = normalizeText(trackingId).toUpperCase();
  if (!normalizedTrackingId) {
    recordTrackingLookup(ip);
    throw makeHttpError(404, "No report found for this tracking ID.");
  }

  recordTrackingLookup(ip);

  const incident = await findIncidentByTrackingId(normalizedTrackingId);
  if (!incident) {
    throw makeHttpError(404, "No report found for this tracking ID.");
  }

  return toTrackResult(incident);
}

export async function getMyIncidentSummary(userId) {
  const row = await getIncidentSummaryByUserId(userId);
  return {
    reportCount: row.report_count || 0,
    latestStatus: row.latest_status || null,
  };
}

export async function getIncidentStats() {
  const stats = await getIncidentStatsFromRepository();

  const byPriority = { critical: 0, high: 0, normal: 0 };
  for (const row of stats.byPriority) {
    if (Object.hasOwn(byPriority, row.priority)) {
      byPriority[row.priority] = row.count;
    }
  }

  const byStatus = { submitted: 0 };
  for (const row of stats.byStatus) {
    byStatus[row.status] = row.count;
  }

  return {
    totalReports: stats.total || 0,
    byPriority,
    byStatus,
  };
}
