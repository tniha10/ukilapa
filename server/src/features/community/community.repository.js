import { query } from "../../config/db.js";

const POST_COLUMNS = `
  p.id,
  p.user_id,
  p.body,
  p.is_hidden,
  p.created_at,
  (SELECT COUNT(*)::int FROM community_post_flags pf WHERE pf.post_id = p.id) AS flag_count,
  EXISTS (
    SELECT 1 FROM community_post_flags pf
    WHERE pf.post_id = p.id AND pf.user_id = $1
  ) AS flagged_by_me
`;

const COMMENT_COLUMNS = `
  c.id,
  c.post_id,
  c.user_id,
  c.body,
  c.is_hidden,
  c.created_at,
  (SELECT COUNT(*)::int FROM community_comment_flags cf WHERE cf.comment_id = c.id) AS flag_count,
  EXISTS (
    SELECT 1 FROM community_comment_flags cf
    WHERE cf.comment_id = c.id AND cf.user_id = $1
  ) AS flagged_by_me,
  EXISTS (
    SELECT 1 FROM lawyers l
    WHERE l.user_id = c.user_id AND l.is_verified = TRUE
  ) AS is_verified_lawyer
`;

export async function listVisiblePosts(viewerId) {
  const result = await query(
    `
      SELECT ${POST_COLUMNS}
      FROM community_posts p
      WHERE p.is_hidden = FALSE
      ORDER BY p.created_at DESC
    `,
    [viewerId]
  );
  return result.rows;
}

export async function listVisibleComments(postIds, viewerId) {
  if (!postIds.length) return [];
  const result = await query(
    `
      SELECT ${COMMENT_COLUMNS}
      FROM community_comments c
      WHERE c.post_id = ANY($2::text[]) AND c.is_hidden = FALSE
      ORDER BY c.created_at ASC
    `,
    [viewerId, postIds]
  );
  return result.rows;
}

export async function findPostById(id, viewerId) {
  const result = await query(
    `
      SELECT ${POST_COLUMNS}
      FROM community_posts p
      WHERE p.id = $2
      LIMIT 1
    `,
    [viewerId, id]
  );
  return result.rows[0] || null;
}

export async function findCommentById(id, viewerId) {
  const result = await query(
    `
      SELECT ${COMMENT_COLUMNS}
      FROM community_comments c
      WHERE c.id = $2
      LIMIT 1
    `,
    [viewerId, id]
  );
  return result.rows[0] || null;
}

export async function createPost(record) {
  const result = await query(
    `
      INSERT INTO community_posts (id, user_id, body)
      VALUES ($1, $2, $3)
      RETURNING id
    `,
    [record.id, record.userId, record.body]
  );
  return result.rows[0];
}

export async function createComment(record) {
  const result = await query(
    `
      INSERT INTO community_comments (id, post_id, user_id, body)
      VALUES ($1, $2, $3, $4)
      RETURNING id
    `,
    [record.id, record.postId, record.userId, record.body]
  );
  return result.rows[0];
}

export async function deletePost(id) {
  await query("DELETE FROM community_posts WHERE id = $1", [id]);
}

export async function deleteComment(id) {
  await query("DELETE FROM community_comments WHERE id = $1", [id]);
}

export async function hidePost(id) {
  await query("UPDATE community_posts SET is_hidden = TRUE WHERE id = $1", [id]);
}

export async function hideComment(id) {
  await query("UPDATE community_comments SET is_hidden = TRUE WHERE id = $1", [id]);
}

export async function flagPost(postId, userId) {
  await query(
    `
      INSERT INTO community_post_flags (post_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (post_id, user_id) DO NOTHING
    `,
    [postId, userId]
  );
  const result = await query(
    "SELECT COUNT(*)::int AS flag_count FROM community_post_flags WHERE post_id = $1",
    [postId]
  );
  return result.rows[0].flag_count;
}

export async function flagComment(commentId, userId) {
  await query(
    `
      INSERT INTO community_comment_flags (comment_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (comment_id, user_id) DO NOTHING
    `,
    [commentId, userId]
  );
  const result = await query(
    "SELECT COUNT(*)::int AS flag_count FROM community_comment_flags WHERE comment_id = $1",
    [commentId]
  );
  return result.rows[0].flag_count;
}
