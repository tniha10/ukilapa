import crypto from "node:crypto";
import { withTransaction } from "../../config/db.js";
import {
  findLawyerById,
  findLawyerByUserId,
  listLawyers,
  listLawyersForAdmin,
  updateLawyerVerificationWithAudit,
  upsertLawyerByUserId,
} from "./lawyers.repository.js";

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

function normalizePracticeAreas(value) {
  if (value === undefined || value === null || value === "") return [];
  if (!Array.isArray(value)) {
    throw makeHttpError(400, "Practice areas must be a list");
  }

  const areas = value
    .map((item) => normalizeText(item))
    .filter(Boolean);

  const unique = [...new Set(areas)];
  if (unique.length > 20) {
    throw makeHttpError(400, "Practice areas must have 20 items or fewer");
  }
  for (const area of unique) {
    if (area.length > 60) {
      throw makeHttpError(400, "Each practice area must be 60 characters or fewer");
    }
  }
  return unique;
}

function normalizeYearsExperience(value) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 80) {
    throw makeHttpError(400, "Years of experience must be a whole number between 0 and 80");
  }
  return number;
}

function toPublicLawyer(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    practiceAreas: row.practice_areas || [],
    district: row.district,
    yearsExperience: row.years_experience,
    languages: row.languages,
    shortBio: row.short_bio,
    isVerified: row.is_verified,
    isSample: row.is_sample,
    createdAt: row.created_at,
  };
}

function toDirectoryLawyer(row) {
  // No email or phone.
  const lawyer = toPublicLawyer(row);
  if (!lawyer) return null;
  return {
    id: lawyer.id,
    fullName: lawyer.fullName,
    practiceAreas: lawyer.practiceAreas,
    district: lawyer.district,
    yearsExperience: lawyer.yearsExperience,
    languages: lawyer.languages,
    shortBio: lawyer.shortBio,
    isVerified: lawyer.isVerified,
    isSample: lawyer.isSample,
  };
}

export async function getLawyerProfile(userId) {
  const row = await findLawyerByUserId(userId);
  return toPublicLawyer(row);
}

export async function saveLawyerProfile(userId, payload) {
  const fullName = normalizeText(payload.fullName);
  if (fullName.length < 2) {
    throw makeHttpError(400, "Name must be at least 2 characters");
  }

  const district = normalizeOptionalText(payload.district, 100, "District");
  const shortBio = normalizeOptionalText(payload.shortBio, 1000, "Bio");
  const languages = normalizeOptionalText(payload.languages, 200, "Languages");
  const practiceAreas = normalizePracticeAreas(payload.practiceAreas);
  const yearsExperience = normalizeYearsExperience(payload.yearsExperience);

  const row = await upsertLawyerByUserId(userId, {
    id: crypto.randomUUID(),
    fullName,
    district,
    shortBio,
    languages,
    practiceAreas,
    yearsExperience,
  });

  return toPublicLawyer(row);
}

export async function searchLawyers(filters = {}) {
  const name = normalizeText(filters.name);
  const practiceArea = normalizeText(filters.practiceArea);
  const district = normalizeText(filters.district);

  const rows = await listLawyers({
    name: name || null,
    practiceArea: practiceArea || null,
    district: district || null,
  });

  return rows.map(toDirectoryLawyer);
}

export async function getLawyerById(id) {
  const row = await findLawyerById(normalizeText(id));
  if (!row) {
    throw makeHttpError(404, "Lawyer not found");
  }
  return toDirectoryLawyer(row);
}

export async function getLawyerForConsultation(id) {
  const row = await findLawyerById(normalizeText(id));
  if (!row) {
    throw makeHttpError(404, "Lawyer not found");
  }
  return toPublicLawyer(row);
}

export async function listAdminLawyers() {
  const rows = await listLawyersForAdmin();
  return rows.map(toPublicLawyer);
}

export async function setLawyerVerification(lawyerId, isVerified, actorId) {
  const row = await findLawyerById(normalizeText(lawyerId));
  if (!row) {
    throw makeHttpError(404, "Lawyer not found");
  }
  if (row.is_sample) {
    throw makeHttpError(400, "Sample records cannot be verified or unverified");
  }

  if (Boolean(row.is_verified) === Boolean(isVerified)) {
    return toPublicLawyer(row);
  }

  const updated = await withTransaction(async (client) => {
    return updateLawyerVerificationWithAudit(client, {
      lawyerId: row.id,
      isVerified: Boolean(isVerified),
      actorId,
      auditId: crypto.randomUUID(),
    });
  });

  if (!updated) {
    throw makeHttpError(404, "Lawyer not found");
  }

  return toPublicLawyer(updated);
}
