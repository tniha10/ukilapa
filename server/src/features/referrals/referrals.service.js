import crypto from "node:crypto";
import { getAdminIncidentDetail } from "../incidents/incidents.service.js";
import {
  createReferral,
  findLatestReferralWithOutcome,
  findReferralById,
  listReferralsByIncidentId,
  updateLatestReferralOutcome,
  updateReferral as updateReferralRecord,
} from "./referrals.repository.js";

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeText(value) {
  return String(value || "").trim();
}

function normalizeOptionalText(value, maxLength, label) {
  const normalized = normalizeText(value);
  if (!normalized) return null;
  if (normalized.length > maxLength) {
    throw makeHttpError(400, `${label} must be ${maxLength} characters or fewer`);
  }
  return normalized;
}

function validateReferralDate(value) {
  const date = normalizeText(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T00:00:00Z`).getTime())) {
    throw makeHttpError(400, "A valid referral date is required");
  }
  return date;
}

function validateReferralPayload(payload) {
  if (payload.contactVerified !== true) {
    throw makeHttpError(400, "Confirm that the contact is verified before saving a referral");
  }

  const authorityName = normalizeText(payload.authorityName);
  if (authorityName.length < 2 || authorityName.length > 200) {
    throw makeHttpError(400, "Authority name must be between 2 and 200 characters");
  }

  return {
    authorityName,
    referralDate: validateReferralDate(payload.referralDate),
    referenceDetails: normalizeOptionalText(payload.referenceDetails, 2000, "Reference details"),
    followUp: normalizeOptionalText(payload.followUp, 2000, "Follow up"),
    outcome: normalizeOptionalText(payload.outcome, 2000, "Outcome"),
  };
}

function toReferral(row) {
  if (!row) return null;
  // created_by is intentionally not exposed.
  return {
    id: row.id,
    incidentId: row.incident_id,
    authorityName: row.authority_name,
    referralDate: row.referral_date,
    referenceDetails: row.reference_details,
    followUp: row.follow_up,
    outcome: row.outcome,
    createdAt: row.created_at,
  };
}

export async function listReferrals(incidentId) {
  const incident = await getAdminIncidentDetail(normalizeText(incidentId));
  const rows = await listReferralsByIncidentId(incident.id);
  return rows.map(toReferral);
}

export async function addReferral(incidentId, actorId, payload) {
  const data = validateReferralPayload(payload || {});
  const incident = await getAdminIncidentDetail(normalizeText(incidentId));

  // Adding a referral never changes the incident status (in particular, never resolves it).
  const row = await createReferral({
    id: crypto.randomUUID(),
    incidentId: incident.id,
    ...data,
    createdBy: actorId,
  });

  return toReferral(row);
}

export async function updateReferral(id, payload) {
  const data = validateReferralPayload(payload || {});
  const existing = await findReferralById(normalizeText(id));
  if (!existing) {
    throw makeHttpError(404, "Referral not found");
  }

  // Updating a referral never changes the incident status.
  const row = await updateReferralRecord({
    id: existing.id,
    ...data,
  });

  return toReferral(row);
}

export async function getRecordedOutcome(incidentId) {
  const row = await findLatestReferralWithOutcome(normalizeText(incidentId));
  return normalizeText(row?.outcome) || null;
}

export async function recordReferralOutcome(incidentId, outcome) {
  const normalizedOutcome = normalizeText(outcome);
  if (!normalizedOutcome) {
    throw makeHttpError(400, "A recorded outcome is required");
  }
  if (normalizedOutcome.length > 2000) {
    throw makeHttpError(400, "Outcome must be 2000 characters or fewer");
  }

  const row = await updateLatestReferralOutcome(normalizeText(incidentId), normalizedOutcome);
  if (!row) {
    throw makeHttpError(400, "Add a referral before recording a resolution outcome");
  }
  return normalizedOutcome;
}
