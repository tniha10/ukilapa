import {
  countUsersByRole,
  findProfileByUserId,
  updateProfileByUserId,
} from "./profile.repository.js";
import { getLawyerProfile, saveLawyerProfile } from "../lawyers/lawyers.service.js";

const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;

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

function toPublicProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    bio: row.bio,
    district: row.district,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

function validateCommonProfile(payload) {
  const fullName = normalizeText(payload.fullName);
  const phone = normalizeText(payload.phone);
  const bio = normalizeOptionalText(payload.bio, 1000, "Bio");
  const district = normalizeOptionalText(payload.district, 100, "District");

  if (fullName.length < 2) {
    throw makeHttpError(400, "Name must be at least 2 characters");
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    throw makeHttpError(400, "Phone number is invalid");
  }

  return {
    fullName,
    phone: phone || null,
    bio,
    district,
  };
}

export async function getProfile(userId) {
  const user = await findProfileByUserId(userId);
  if (!user) {
    throw makeHttpError(404, "Profile not found");
  }

  const profile = toPublicProfile(user);
  let lawyerProfile = null;

  if (profile.role === "lawyer") {
    lawyerProfile = await getLawyerProfile(userId);
  }

  return { profile, lawyerProfile };
}

export async function updateProfile(userId, payload) {
  const existing = await findProfileByUserId(userId);
  if (!existing) {
    throw makeHttpError(404, "Profile not found");
  }

  // Ignore role, email, and is_active even if sent.
  const common = validateCommonProfile(payload);
  const updated = await updateProfileByUserId(userId, common);

  let lawyerProfile = null;
  if (updated.role === "lawyer") {
    lawyerProfile = await saveLawyerProfile(userId, {
      fullName: common.fullName,
      district: common.district,
      shortBio: common.bio,
      practiceAreas: payload.practiceAreas,
      yearsExperience: payload.yearsExperience,
      languages: payload.languages,
    });
  }

  return { profile: toPublicProfile(updated), lawyerProfile };
}

export async function getUsersByRoleSummary() {
  const rows = await countUsersByRole();
  const summary = {
    client: 0,
    witness: 0,
    lawyer: 0,
    admin: 0,
    total: 0,
  };

  for (const row of rows) {
    if (Object.hasOwn(summary, row.role)) {
      summary[row.role] = row.count;
    }
    summary.total += row.count;
  }

  return summary;
}
