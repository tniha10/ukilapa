import { query } from "../../config/db.js";

const REQUEST_COLUMNS = `
  cr.id,
  cr.lawyer_id,
  cr.user_id,
  cr.message,
  cr.contact_phone,
  cr.case_summary_id,
  cr.status,
  cr.created_at,
  l.full_name AS lawyer_name,
  l.is_sample AS lawyer_is_sample,
  l.user_id AS lawyer_user_id,
  u.full_name AS client_name
`;

export async function createConsultationRequest(record) {
  const result = await query(
    `
      INSERT INTO consultation_requests (
        id, lawyer_id, user_id, message, contact_phone, case_summary_id, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING id
    `,
    [
      record.id,
      record.lawyerId,
      record.userId,
      record.message,
      record.contactPhone,
      record.caseSummaryId,
    ]
  );

  return result.rows[0];
}

export async function findConsultationRequestById(id) {
  const result = await query(
    `
      SELECT ${REQUEST_COLUMNS}
      FROM consultation_requests cr
      INNER JOIN lawyers l ON l.id = cr.lawyer_id
      INNER JOIN users u ON u.id = cr.user_id
      WHERE cr.id = $1
      LIMIT 1
    `,
    [id]
  );

  return result.rows[0] || null;
}

export async function listConsultationRequestsForUser(userId) {
  const result = await query(
    `
      SELECT ${REQUEST_COLUMNS}
      FROM consultation_requests cr
      INNER JOIN lawyers l ON l.id = cr.lawyer_id
      INNER JOIN users u ON u.id = cr.user_id
      WHERE cr.user_id = $1
      ORDER BY cr.created_at DESC
    `,
    [userId]
  );
  return result.rows;
}

export async function listConsultationRequestsForLawyerUser(lawyerUserId) {
  const result = await query(
    `
      SELECT ${REQUEST_COLUMNS}
      FROM consultation_requests cr
      INNER JOIN lawyers l ON l.id = cr.lawyer_id
      INNER JOIN users u ON u.id = cr.user_id
      WHERE l.user_id = $1
      ORDER BY cr.created_at DESC
    `,
    [lawyerUserId]
  );
  return result.rows;
}

export async function listAllConsultationRequests() {
  const result = await query(
    `
      SELECT ${REQUEST_COLUMNS}
      FROM consultation_requests cr
      INNER JOIN lawyers l ON l.id = cr.lawyer_id
      INNER JOIN users u ON u.id = cr.user_id
      ORDER BY cr.created_at DESC
    `
  );
  return result.rows;
}

export async function updateConsultationRequestStatus(id, status) {
  const result = await query(
    `
      UPDATE consultation_requests
      SET status = $2
      WHERE id = $1
      RETURNING id, status
    `,
    [id, status]
  );
  return result.rows[0] || null;
}

export async function listConsultationMessages(requestId) {
  const result = await query(
    `
      SELECT
        cm.id,
        cm.request_id,
        cm.sender_id,
        cm.body,
        cm.created_at,
        u.full_name AS sender_name,
        u.role AS sender_role
      FROM consultation_messages cm
      INNER JOIN users u ON u.id = cm.sender_id
      WHERE cm.request_id = $1
      ORDER BY cm.created_at ASC
    `,
    [requestId]
  );
  return result.rows;
}

export async function createConsultationMessage(record) {
  const result = await query(
    `
      INSERT INTO consultation_messages (id, request_id, sender_id, body)
      VALUES ($1, $2, $3, $4)
      RETURNING id, request_id, sender_id, body, created_at
    `,
    [record.id, record.requestId, record.senderId, record.body]
  );
  return result.rows[0];
}

export async function getConsultationStatsForUser(userId) {
  const result = await query(
    `
      SELECT
        COUNT(*)::int AS request_count,
        (
          SELECT status
          FROM consultation_requests
          WHERE user_id = $1
          ORDER BY created_at DESC
          LIMIT 1
        ) AS latest_status
      FROM consultation_requests
      WHERE user_id = $1
    `,
    [userId]
  );
  return result.rows[0] || { request_count: 0, latest_status: null };
}

export async function getConsultationStatsForLawyerUser(lawyerUserId) {
  const result = await query(
    `
      SELECT
        COUNT(*)::int AS request_count,
        (
          SELECT cr.status
          FROM consultation_requests cr
          INNER JOIN lawyers l ON l.id = cr.lawyer_id
          WHERE l.user_id = $1
          ORDER BY cr.created_at DESC
          LIMIT 1
        ) AS latest_status
      FROM consultation_requests cr
      INNER JOIN lawyers l ON l.id = cr.lawyer_id
      WHERE l.user_id = $1
    `,
    [lawyerUserId]
  );
  return result.rows[0] || { request_count: 0, latest_status: null };
}

export async function getConsultationStatsForAdmin() {
  const result = await query(
    `
      SELECT
        COUNT(*)::int AS total_requests,
        COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_requests
      FROM consultation_requests
    `
  );
  return result.rows[0] || { total_requests: 0, pending_requests: 0 };
}
