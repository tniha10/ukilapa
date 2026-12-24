import {
  deactivateUserAndDeleteSessions,
  deleteUserAndSessions,
  findUserBasicById,
  listUsersByRole,
} from "./users.repository.js";

const ALLOWED_ROLES = new Set(["client", "witness", "lawyer", "admin"]);

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeText(value) {
  return String(value || "").trim();
}

function toBasicUser(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    district: row.district,
    isActive: row.is_active,
    createdAt: row.created_at,
  };
}

export async function getUsersByRole(role) {
  const normalizedRole = normalizeText(role).toLowerCase();
  if (normalizedRole && !ALLOWED_ROLES.has(normalizedRole)) {
    throw makeHttpError(400, "Invalid role");
  }

  const rows = await listUsersByRole(normalizedRole || null);
  return rows.map(toBasicUser);
}

export async function deactivateUser(id) {
  const user = await findUserBasicById(normalizeText(id));
  if (!user) {
    throw makeHttpError(404, "User not found");
  }
  if (user.role === "admin") {
    throw makeHttpError(403, "Admin accounts cannot be deactivated");
  }

  const updated = await deactivateUserAndDeleteSessions(user.id);
  if (!updated) {
    throw makeHttpError(404, "User not found");
  }

  return toBasicUser(updated);
}

export async function deleteUser(id) {
  const user = await findUserBasicById(normalizeText(id));
  if (!user) {
    throw makeHttpError(404, "User not found");
  }
  if (user.role === "admin") {
    throw makeHttpError(403, "Admin accounts cannot be deleted");
  }

  const deleted = await deleteUserAndSessions(user.id);
  if (!deleted) {
    throw makeHttpError(404, "User not found");
  }

  return toBasicUser(deleted);
}
