import { query } from "../../config/db.js";

export async function createIncident(record) {
  await query(
    `
      INSERT INTO incidents (
        id,
        tracking_id,
        user_id,
        incident_type,
        incident_date,
        district,
        description,
        urgency_answer,
        priority,
        consent,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'submitted')
    `,
    [
      record.id,
      record.trackingId,
      record.userId,
      record.incidentType,
      record.incidentDate,
      record.district,
      record.description,
      record.urgencyAnswer,
      record.priority,
      record.consent,
    ]
  );

  if (record.contactPhone) {
    await query(
      `
        INSERT INTO incident_contacts (incident_id, contact_phone)
        VALUES ($1, $2)
        ON CONFLICT (incident_id) DO UPDATE SET contact_phone = EXCLUDED.contact_phone
      `,
      [record.id, record.contactPhone]
    );
  }
}

export async function listIncidentsByUserId(userId) {
  const result = await query(
    `
      SELECT
        tracking_id,
        incident_type,
        incident_date,
        district,
        urgency_answer,
        priority,
        status,
        created_at
      FROM incidents
      WHERE user_id = $1
      ORDER BY created_at DESC
    `,
    [userId]
  );

  return result.rows;
}

export async function findIncidentByTrackingId(trackingId) {
  const result = await query(
    `
      SELECT tracking_id, status, created_at
      FROM incidents
      WHERE tracking_id = $1
      LIMIT 1
    `,
    [trackingId]
  );

  return result.rows[0] || null;
}

export async function getIncidentSummaryByUserId(userId) {
  const result = await query(
    `
      SELECT
        COUNT(*)::int AS report_count,
        (
          SELECT status
          FROM incidents
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT 1
        ) AS latest_status
      FROM incidents
      WHERE user_id = $1
    `,
    [userId]
  );

  return result.rows[0] || { report_count: 0, latest_status: null };
}

export async function getIncidentStats() {
  const [totalsResult, priorityResult, statusResult] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total FROM incidents`),
    query(
      `
        SELECT priority, COUNT(*)::int AS count
        FROM incidents
        GROUP BY priority
        ORDER BY priority
      `
    ),
    query(
      `
        SELECT status, COUNT(*)::int AS count
        FROM incidents
        GROUP BY status
        ORDER BY status
      `
    ),
  ]);

  return {
    total: totalsResult.rows[0]?.total || 0,
    byPriority: priorityResult.rows,
    byStatus: statusResult.rows,
  };
}
