import crypto from "node:crypto";
import { hashPassword, verifyPassword } from "../../shared/password.js";
import { generateSessionToken, getSessionExpiry, hashToken } from "../../shared/tokens.js";
import {
  createSession,
  createUser,
  deleteSessionByTokenHash,
  findActiveSessionByTokenHash,
  findUserByEmail,
} from "./auth.repository.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;
const ALLOWED_ROLES = new Set(["client", "witness", "lawyer"]);

const loginAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function normalizeName(name) {
  return String(name || "").trim();
}

function normalizePhone(phone) {
  const value = String(phone || "").trim();
  return value || null;
}

function validateRegistration({ fullName, email, phone, password, role }) {
  if (!fullName || fullName.length < 2) {
    throw makeHttpError(400, "Name must be at least 2 characters");
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw makeHttpError(400, "A valid email is required");
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    throw makeHttpError(400, "Phone number is invalid");
  }

  if (!password || String(password).length < 8) {
    throw makeHttpError(400, "Password must be at least 8 characters");
  }

  if (!ALLOWED_ROLES.has(role)) {
    throw makeHttpError(400, "A valid role is required");
  }
}

function toSafeUser(row) {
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

function getLoginKey(email, ip) {
  return `${normalizeEmail(email)}|${ip || "unknown"}`;
}

function checkLoginLimit(key) {
  const entry = loginAttempts.get(key);
  if (!entry) return;

  if (entry.resetAt <= Date.now()) {
    loginAttempts.delete(key);
    return;
  }

  if (entry.count >= LOGIN_MAX_ATTEMPTS) {
    throw makeHttpError(429, "Too many login attempts. Please try again later.");
  }
}

function recordLoginFailure(key) {
  const existing = loginAttempts.get(key);
  if (!existing || existing.resetAt <= Date.now()) {
    loginAttempts.set(key, { count: 1, resetAt: Date.now() + LOGIN_WINDOW_MS });
    return;
  }

  existing.count += 1;
  loginAttempts.set(key, existing);
}

function clearLoginFailures(key) {
  loginAttempts.delete(key);
}

async function createUserSession(userId) {
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = getSessionExpiry();

  await createSession({ tokenHash, userId, expiresAt });

  return { token, expiresAt };
}

export async function register(payload) {
  const fullName = normalizeName(payload.fullName);
  const email = normalizeEmail(payload.email);
  const phone = normalizePhone(payload.phone);
  const password = String(payload.password || "");
  const role = String(payload.role || "").trim().toLowerCase();

  validateRegistration({ fullName, email, phone, password, role });

  const existing = await findUserByEmail(email);
  if (existing) {
    throw makeHttpError(409, "An account with this email already exists");
  }

  const passwordHash = hashPassword(password);
  const user = await createUser({
    id: crypto.randomUUID(),
    fullName,
    email,
    phone,
    passwordHash,
    role,
  });

  const session = await createUserSession(user.id);

  return {
    token: session.token,
    user: toSafeUser(user),
  };
}

export async function login(payload, ip) {
  const email = normalizeEmail(payload.email);
  const password = String(payload.password || "");
  const key = getLoginKey(email, ip);

  checkLoginLimit(key);

  if (!EMAIL_PATTERN.test(email) || !password) {
    recordLoginFailure(key);
    throw makeHttpError(401, "Invalid email or password");
  }

  const user = await findUserByEmail(email);
  if (!user || !user.is_active) {
    recordLoginFailure(key);
    throw makeHttpError(401, "Invalid email or password");
  }

  const ok = verifyPassword(password, user.password_hash);
  if (!ok) {
    recordLoginFailure(key);
    throw makeHttpError(401, "Invalid email or password");
  }

  clearLoginFailures(key);
  const session = await createUserSession(user.id);

  return {
    token: session.token,
    user: toSafeUser(user),
  };
}

export async function logout(token) {
  if (!token) return;
  await deleteSessionByTokenHash(hashToken(token));
}

export async function getCurrentUser(token) {
  const sessionUser = await getSessionUser(token);
  return toSafeUser(sessionUser);
}

export async function getSessionUser(token) {
  if (!token) {
    throw makeHttpError(401, "Authentication required");
  }

  const session = await findActiveSessionByTokenHash(hashToken(token));
  if (!session) {
    throw makeHttpError(401, "Session is invalid or expired");
  }

  if (!session.is_active) {
    throw makeHttpError(401, "Account is not active");
  }

  return session;
}
