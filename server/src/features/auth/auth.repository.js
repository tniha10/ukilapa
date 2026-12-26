import { query } from "../../config/db.js";

const SAFE_USER_COLUMNS = `
  id, full_name, email, phone, role, bio, district, is_active, created_at
`;

export async function createUser({ id, fullName, email, phone, passwordHash, role }) {
  const result = await query(
    `
      INSERT INTO users (id, full_name, email, phone, password_hash, role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING ${SAFE_USER_COLUMNS}
    `,
    [id, fullName, email, phone || null, passwordHash, role]
  );

  return result.rows[0];
}

export async function findUserByEmail(email) {
  const result = await query(
    `
      SELECT ${SAFE_USER_COLUMNS}, password_hash
      FROM users
      WHERE email = $1
      LIMIT 1
    `,
    [email]
  );

  return result.rows[0] || null;
}

export async function findUserByGoogleSub(googleSub) {
  const result = await query(
    `
      SELECT ${SAFE_USER_COLUMNS}
      FROM users
      WHERE google_sub = $1
      LIMIT 1
    `,
    [googleSub]
  );

  return result.rows[0] || null;
}

export async function createGoogleUser({ id, fullName, email, role, googleSub }) {
  // "google-only" is not a valid password hash, so password login always fails.
  const result = await query(
    `
      INSERT INTO users (id, full_name, email, password_hash, role, google_sub)
      VALUES ($1, $2, $3, 'google-only', $4, $5)
      RETURNING ${SAFE_USER_COLUMNS}
    `,
    [id, fullName, email, role, googleSub]
  );

  return result.rows[0];
}

export async function findUserById(id) {
  const result = await query(
    `
      SELECT ${SAFE_USER_COLUMNS}
      FROM users
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );

  return result.rows[0] || null;
}

export async function createSession({ tokenHash, userId, expiresAt }) {
  await query(
    `
      INSERT INTO sessions (token_hash, user_id, expires_at)
      VALUES ($1, $2, $3)
    `,
    [tokenHash, userId, expiresAt]
  );
}

export async function findActiveSessionByTokenHash(tokenHash) {
  const result = await query(
    `
      SELECT
        s.token_hash,
        s.user_id,
        s.expires_at,
        u.id,
        u.full_name,
        u.email,
        u.phone,
        u.role,
        u.bio,
        u.district,
        u.is_active,
        u.created_at
      FROM sessions s
      INNER JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1
        AND s.expires_at > NOW()
      LIMIT 1
    `,
    [tokenHash]
  );

  return result.rows[0] || null;
}

export async function deleteSessionByTokenHash(tokenHash) {
  await query(`DELETE FROM sessions WHERE token_hash = $1`, [tokenHash]);
}
