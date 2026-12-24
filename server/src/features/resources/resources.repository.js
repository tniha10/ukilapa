import { query } from "../../config/db.js";

const RESOURCE_COLUMNS = `
  id, title, source_url, topic, source_date, content, status, created_at
`;

export async function listLegalResources() {
  const result = await query(
    `
      SELECT ${RESOURCE_COLUMNS}
      FROM legal_resources
      ORDER BY
        CASE status WHEN 'approved' THEN 1 ELSE 2 END,
        created_at DESC
    `
  );
  return result.rows;
}

export async function findLegalResourceById(id) {
  const result = await query(
    `
      SELECT ${RESOURCE_COLUMNS}
      FROM legal_resources
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );
  return result.rows[0] || null;
}

export async function createLegalResource(record) {
  const result = await query(
    `
      INSERT INTO legal_resources (id, title, source_url, topic, source_date, content, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'approved')
      RETURNING ${RESOURCE_COLUMNS}
    `,
    [record.id, record.title, record.sourceUrl, record.topic, record.sourceDate, record.content]
  );
  return result.rows[0];
}

export async function updateLegalResource(record) {
  const result = await query(
    `
      UPDATE legal_resources
      SET title = $2,
          source_url = $3,
          topic = $4,
          source_date = $5,
          content = $6
      WHERE id = $1
      RETURNING ${RESOURCE_COLUMNS}
    `,
    [record.id, record.title, record.sourceUrl, record.topic, record.sourceDate, record.content]
  );
  return result.rows[0] || null;
}

export async function retireLegalResource(id) {
  const result = await query(
    `
      UPDATE legal_resources
      SET status = 'retired'
      WHERE id = $1
      RETURNING ${RESOURCE_COLUMNS}
    `,
    [id]
  );
  return result.rows[0] || null;
}

export async function deleteLegalResource(id) {
  const result = await query(
    `
      DELETE FROM legal_resources
      WHERE id = $1
      RETURNING ${RESOURCE_COLUMNS}
    `,
    [id]
  );
  return result.rows[0] || null;
}
