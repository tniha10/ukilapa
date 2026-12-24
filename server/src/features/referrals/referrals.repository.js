import { query } from "../../config/db.js";

const REFERRAL_COLUMNS = `
  id, incident_id, authority_name, referral_date, reference_details, follow_up, outcome, created_by, created_at
`;

export async function listReferralsByIncidentId(incidentId) {
  const result = await query(
    `
      SELECT ${REFERRAL_COLUMNS}
      FROM referrals
      WHERE incident_id = $1
      ORDER BY referral_date DESC, created_at DESC
    `,
    [incidentId]
  );
  return result.rows;
}

export async function findReferralById(id) {
  const result = await query(
    `
      SELECT ${REFERRAL_COLUMNS}
      FROM referrals
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );
  return result.rows[0] || null;
}

export async function findLatestReferralWithOutcome(incidentId) {
  const result = await query(
    `
      SELECT ${REFERRAL_COLUMNS}
      FROM referrals
      WHERE incident_id = $1
        AND outcome IS NOT NULL
        AND BTRIM(outcome) <> ''
      ORDER BY created_at DESC
      LIMIT 1
    `,
    [incidentId]
  );
  return result.rows[0] || null;
}

export async function createReferral(record) {
  const result = await query(
    `
      INSERT INTO referrals (
        id,
        incident_id,
        authority_name,
        referral_date,
        reference_details,
        follow_up,
        outcome,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING ${REFERRAL_COLUMNS}
    `,
    [
      record.id,
      record.incidentId,
      record.authorityName,
      record.referralDate,
      record.referenceDetails,
      record.followUp,
      record.outcome,
      record.createdBy,
    ]
  );
  return result.rows[0];
}

export async function updateReferral(record) {
  const result = await query(
    `
      UPDATE referrals
      SET authority_name = $2,
          referral_date = $3,
          reference_details = $4,
          follow_up = $5,
          outcome = $6
      WHERE id = $1
      RETURNING ${REFERRAL_COLUMNS}
    `,
    [
      record.id,
      record.authorityName,
      record.referralDate,
      record.referenceDetails,
      record.followUp,
      record.outcome,
    ]
  );
  return result.rows[0] || null;
}

export async function updateLatestReferralOutcome(incidentId, outcome) {
  const result = await query(
    `
      UPDATE referrals
      SET outcome = $2
      WHERE id = (
        SELECT id
        FROM referrals
        WHERE incident_id = $1
        ORDER BY created_at DESC
        LIMIT 1
      )
      RETURNING ${REFERRAL_COLUMNS}
    `,
    [incidentId, outcome]
  );
  return result.rows[0] || null;
}
