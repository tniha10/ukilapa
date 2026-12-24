import { query } from "../../config/db.js";

const COLUMNS = `
  id, user_id, full_name, practice_areas, district, years_experience, languages, short_bio, is_verified, is_sample, created_at
`;

export async function listLawyers({ name, practiceArea, district }) {
  const conditions = [];
  const values = [];

  if (name) {
    values.push(`%${name}%`);
    conditions.push(`full_name ILIKE $${values.length}`);
  }

  if (practiceArea) {
    values.push(practiceArea);
    conditions.push(`$${values.length} = ANY(practice_areas)`);
  }

  if (district) {
    values.push(`%${district}%`);
    conditions.push(`district ILIKE $${values.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await query(
    `
      SELECT ${COLUMNS}
      FROM lawyers
      ${whereClause}
      ORDER BY is_sample ASC, is_verified DESC, full_name ASC
    `,
    values
  );

  return result.rows;
}

export async function findLawyerById(id) {
  const result = await query(
    `
      SELECT ${COLUMNS}
      FROM lawyers
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );

  return result.rows[0] || null;
}

export async function listLawyersForAdmin() {
  const result = await query(
    `
      SELECT ${COLUMNS}
      FROM lawyers
      ORDER BY is_sample ASC, created_at DESC
    `
  );
  return result.rows;
}

export async function updateLawyerVerificationWithAudit(client, { lawyerId, isVerified, actorId, auditId }) {
  const updated = await client.query(
    `
      UPDATE lawyers
      SET is_verified = $2,
          verified_by = $3,
          verified_at = $4
      WHERE id = $1
      RETURNING ${COLUMNS}
    `,
    [lawyerId, isVerified, actorId, isVerified ? new Date().toISOString() : null]
  );

  const lawyer = updated.rows[0] || null;
  if (!lawyer) return null;

  await client.query(
    `
      INSERT INTO audit_log (id, actor_id, entity_type, entity_id, from_status, to_status)
      VALUES ($1, $2, 'lawyer_verification', $3, $4, $5)
    `,
    [auditId, actorId, lawyerId, isVerified ? "unverified" : "verified", isVerified ? "verified" : "unverified"]
  );

  return lawyer;
}

export async function findLawyerByUserId(userId) {
  const result = await query(
    `
      SELECT ${COLUMNS}
      FROM lawyers
      WHERE user_id = $1
      LIMIT 1
    `,
    [userId]
  );

  return result.rows[0] || null;
}

export async function upsertLawyerByUserId(userId, data) {
  const result = await query(
    `
      INSERT INTO lawyers (
        id,
        user_id,
        full_name,
        practice_areas,
        district,
        years_experience,
        languages,
        short_bio
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (user_id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        practice_areas = EXCLUDED.practice_areas,
        district = EXCLUDED.district,
        years_experience = EXCLUDED.years_experience,
        languages = EXCLUDED.languages,
        short_bio = EXCLUDED.short_bio
      RETURNING ${COLUMNS}
    `,
    [
      data.id,
      userId,
      data.fullName,
      data.practiceAreas,
      data.district,
      data.yearsExperience,
      data.languages,
      data.shortBio,
    ]
  );

  return result.rows[0] || null;
}
