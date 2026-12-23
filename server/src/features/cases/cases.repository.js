import { query } from "../../config/db.js";

const COLUMNS = `
  id, user_id, title, category, parties, incident_date, facts, desired_outcome, summary, status, created_at, updated_at
`;

export async function createCaseSummary(record) {
  const result = await query(
    `
      INSERT INTO case_summaries (
        id, user_id, title, category, parties, incident_date, facts, desired_outcome, summary, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING ${COLUMNS}
    `,
    [
      record.id,
      record.userId,
      record.title,
      record.category,
      record.parties,
      record.incidentDate,
      record.facts,
      record.desiredOutcome,
      record.summary,
      record.status,
    ]
  );

  return result.rows[0];
}

export async function listCaseSummariesByUserId(userId) {
  const result = await query(
    `
      SELECT ${COLUMNS}
      FROM case_summaries
      WHERE user_id = $1
      ORDER BY created_at DESC
    `,
    [userId]
  );

  return result.rows;
}

export async function findCaseSummaryByIdForUser(id, userId) {
  const result = await query(
    `
      SELECT ${COLUMNS}
      FROM case_summaries
      WHERE id = $1 AND user_id = $2
      LIMIT 1
    `,
    [id, userId]
  );

  return result.rows[0] || null;
}

export async function updateCaseSummaryByIdForUser(id, userId, data) {
  const result = await query(
    `
      UPDATE case_summaries
      SET title = $3,
          category = $4,
          parties = $5,
          incident_date = $6,
          facts = $7,
          desired_outcome = $8,
          summary = $9,
          status = $10,
          updated_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING ${COLUMNS}
    `,
    [
      id,
      userId,
      data.title,
      data.category,
      data.parties,
      data.incidentDate,
      data.facts,
      data.desiredOutcome,
      data.summary,
      data.status,
    ]
  );

  return result.rows[0] || null;
}

export async function getCaseSummaryStatsByUserId(userId) {
  const result = await query(
    `
      SELECT
        COUNT(*)::int AS summary_count,
        (
          SELECT title
          FROM case_summaries
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT 1
        ) AS latest_title
      FROM case_summaries
      WHERE user_id = $1
    `,
    [userId]
  );

  return result.rows[0] || { summary_count: 0, latest_title: null };
}

export async function findCaseSummaryById(id) {
  const result = await query(
    `
      SELECT ${COLUMNS}
      FROM case_summaries
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );

  return result.rows[0] || null;
}
