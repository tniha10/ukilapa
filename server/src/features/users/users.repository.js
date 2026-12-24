import { query, withTransaction } from "../../config/db.js";

const BASIC_USER_COLUMNS = `
  id, full_name, email, phone, role, district, is_active, created_at
`;

export async function listUsersByRole(role) {
  if (role) {
    const result = await query(
      `
        SELECT ${BASIC_USER_COLUMNS}
        FROM users
        WHERE role = $1
        ORDER BY created_at DESC
      `,
      [role]
    );
    return result.rows;
  }

  const result = await query(
    `
      SELECT ${BASIC_USER_COLUMNS}
      FROM users
      ORDER BY role ASC, created_at DESC
    `
  );
  return result.rows;
}

export async function findUserBasicById(id) {
  const result = await query(
    `
      SELECT ${BASIC_USER_COLUMNS}
      FROM users
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );
  return result.rows[0] || null;
}

export async function deactivateUserAndDeleteSessions(userId) {
  return withTransaction(async (client) => {
    const updated = await client.query(
      `
        UPDATE users
        SET is_active = FALSE
        WHERE id = $1
        RETURNING ${BASIC_USER_COLUMNS}
      `,
      [userId]
    );

    const user = updated.rows[0] || null;
    if (!user) return null;

    await client.query(`DELETE FROM sessions WHERE user_id = $1`, [userId]);
    return user;
  });
}

export async function deleteUserAndSessions(userId) {
  return withTransaction(async (client) => {
    const deleted = await client.query(
      `
        DELETE FROM users
        WHERE id = $1
        RETURNING ${BASIC_USER_COLUMNS}
      `,
      [userId]
    );

    const user = deleted.rows[0] || null;
    if (!user) return null;

    await client.query(`DELETE FROM sessions WHERE user_id = $1`, [userId]);
    return user;
  });
}
