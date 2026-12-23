import crypto from "node:crypto";

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export function generateSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function getSessionExpiry() {
  return new Date(Date.now() + SESSION_TTL_MS);
}
