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

export async function listIncidentsForAdmin() {
  const result = await query(
    `
      SELECT
        id,
        tracking_id,
        incident_type,
        incident_date,
        district,
        priority,
        status,
        category,
        created_at
      FROM incidents
      ORDER BY
        CASE priority
          WHEN 'critical' THEN 1
          WHEN 'high' THEN 2
          WHEN 'normal' THEN 3
          ELSE 4
        END,
        created_at DESC
    `
  );
  return result.rows;
}

export async function findIncidentByIdForAdmin(id) {
  const result = await query(
    `
      SELECT
        id,
        tracking_id,
        incident_type,
        incident_date,
        district,
        description,
        urgency_answer,
        priority,
        status,
        category,
        created_at
      FROM incidents
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );
  return result.rows[0] || null;
}

export async function listIncidentNotes(incidentId) {
  const result = await query(
    `
      SELECT id, incident_id, note, created_at
      FROM incident_notes
      WHERE incident_id = $1
      ORDER BY created_at ASC
    `,
    [incidentId]
  );
  return result.rows;
}

export async function listIncidentStatusHistory(incidentId) {
  const result = await query(
    `
      SELECT id, actor_id, entity_type, entity_id, from_status, to_status, created_at
      FROM audit_log
      WHERE entity_type = 'incident' AND entity_id = $1
      ORDER BY created_at ASC
    `,
    [incidentId]
  );
  return result.rows;
}

export async function addIncidentNote(record) {
  const result = await query(
    `
      INSERT INTO incident_notes (id, incident_id, reviewer_id, note)
      VALUES ($1, $2, $3, $4)
      RETURNING id, incident_id, note, created_at
    `,
    [record.id, record.incidentId, record.reviewerId, record.note]
  );
  return result.rows[0];
}

export async function updateIncidentCategory(incidentId, category) {
  const result = await query(
    `
      UPDATE incidents
      SET category = $2
      WHERE id = $1
      RETURNING id, category
    `,
    [incidentId, category]
  );
  return result.rows[0] || null;
}

export async function updateIncidentStatusWithAudit(client, { incidentId, actorId, fromStatus, toStatus, auditId }) {
  const updated = await client.query(
    `
      UPDATE incidents
      SET status = $2
      WHERE id = $1
      RETURNING id, status
    `,
    [incidentId, toStatus]
  );

  const incident = updated.rows[0] || null;
  if (!incident) return null;

  await client.query(
    `
      INSERT INTO audit_log (id, actor_id, entity_type, entity_id, from_status, to_status)
      VALUES ($1, $2, 'incident', $3, $4, $5)
    `,
    [auditId, actorId, incidentId, fromStatus, toStatus]
  );

  return incident;
}
