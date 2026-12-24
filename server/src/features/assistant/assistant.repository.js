import { query } from "../../config/db.js";

export async function listApprovedLegalResources() {
  const result = await query(
    `
      SELECT id, law_name, section, text_bn, text_en, title, source_url, source_date, topic, content
      FROM legal_resources
      WHERE status = 'approved'
      ORDER BY created_at DESC
    `
  );
  return result.rows;
}
