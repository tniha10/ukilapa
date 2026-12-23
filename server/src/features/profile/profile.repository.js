import { query } from "../../config/db.js";

const SAFE_USER_COLUMNS = `
  id, full_name, email, phone, role, bio, district, is_active, created_at
`;

export async function findProfileByUserId(userId) {
  const result = await query(
    `
      SELECT ${SAFE_USER_COLUMNS}
      FROM users
      WHERE id = $1
      LIMIT 1
    `,
    [userId]
  );

  return result.rows[0] || null;
}

export async function updateProfileByUserId(userId, { fullName, phone, bio, district }) {
  const result = await query(
    `
      UPDATE users
      SET full_name = $2,
          phone = $3,
          bio = $4,
          district = $5
      WHERE id = $1
      RETURNING ${SAFE_USER_COLUMNS}
    `,
    [userId, fullName, phone, bio, district]
  );

  return result.rows[0] || null;
}

export async function countUsersByRole() {
  const result = await query(
    `
      SELECT role, COUNT(*)::int AS count
      FROM users
      GROUP BY role
      ORDER BY role
    `
  );

  return result.rows;
}
