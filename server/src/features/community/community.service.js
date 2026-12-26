import crypto from "node:crypto";
import {
  createComment,
  createPost,
  deleteComment,
  deletePost,
  findCommentById,
  findPostById,
  flagComment,
  flagPost,
  hideComment,
  hidePost,
  listVisibleComments,
  listVisiblePosts,
} from "./community.repository.js";

const MAX_BODY_LENGTH = 2000;
const INCIDENT_PATH_RE = /\/incidents(?:\b|\/|\?)/i;
const TRACKING_ID_RE = /\b[0-9a-f]{20}\b/i;

function makeHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function validateBody(value) {
  const body = String(value || "").trim();
  if (!body) {
    throw makeHttpError(400, "Text is required");
  }
  if (body.length > MAX_BODY_LENGTH) {
    throw makeHttpError(400, `Text must be ${MAX_BODY_LENGTH} characters or fewer`);
  }
  if (INCIDENT_PATH_RE.test(body) || TRACKING_ID_RE.test(body)) {
    throw makeHttpError(400, "Do not link or copy incident reports here");
  }
  return body;
}

function toPublicPost(row, user, comments = []) {
  return {
    id: row.id,
    body: row.body,
    authorType: "anonymous",
    isOwner: row.user_id === user.id,
    flagCount: row.flag_count || 0,
    flaggedByMe: Boolean(row.flagged_by_me),
    createdAt: row.created_at,
    comments,
  };
}

function toPublicComment(row, user) {
  return {
    id: row.id,
    postId: row.post_id,
    body: row.body,
    authorType: row.is_verified_lawyer ? "verified_lawyer" : "anonymous",
    isOwner: row.user_id === user.id,
    flagCount: row.flag_count || 0,
    flaggedByMe: Boolean(row.flagged_by_me),
    createdAt: row.created_at,
  };
}

async function getVisiblePostOr404(id, viewerId) {
  const row = await findPostById(id, viewerId);
  if (!row || row.is_hidden) {
    throw makeHttpError(404, "Post not found");
  }
  return row;
}

async function getVisibleCommentOr404(id, viewerId) {
  const row = await findCommentById(id, viewerId);
  if (!row || row.is_hidden) {
    throw makeHttpError(404, "Comment not found");
  }
  return row;
}

function assertAdmin(user) {
  if (user.role !== "admin") {
    throw makeHttpError(403, "Not available for your role");
  }
}

export async function listPosts(user) {
  const posts = await listVisiblePosts(user.id);
  const comments = await listVisibleComments(
    posts.map((post) => post.id),
    user.id
  );
  const byPost = new Map();
  for (const comment of comments) {
    const list = byPost.get(comment.post_id) || [];
    list.push(toPublicComment(comment, user));
    byPost.set(comment.post_id, list);
  }
  return posts.map((post) => toPublicPost(post, user, byPost.get(post.id) || []));
}

export async function addPost(user, payload) {
  const body = validateBody(payload?.body);
  const id = crypto.randomUUID();
  await createPost({ id, userId: user.id, body });
  const row = await findPostById(id, user.id);
  return toPublicPost(row, user, []);
}

export async function removePost(user, postId) {
  const row = await findPostById(postId, user.id);
  if (!row) {
    throw makeHttpError(404, "Post not found");
  }
  if (row.user_id !== user.id) {
    throw makeHttpError(403, "You can only delete your own posts");
  }
  await deletePost(postId);
}

export async function addComment(user, postId, payload) {
  await getVisiblePostOr404(postId, user.id);
  const body = validateBody(payload?.body);
  const id = crypto.randomUUID();
  await createComment({ id, postId, userId: user.id, body });
  const row = await findCommentById(id, user.id);
  return toPublicComment(row, user);
}

export async function removeComment(user, commentId) {
  const row = await findCommentById(commentId, user.id);
  if (!row) {
    throw makeHttpError(404, "Comment not found");
  }
  if (row.user_id !== user.id) {
    throw makeHttpError(403, "You can only delete your own comments");
  }
  await deleteComment(commentId);
}

export async function flagAPost(user, postId) {
  await getVisiblePostOr404(postId, user.id);
  return { flagCount: await flagPost(postId, user.id) };
}

export async function flagAComment(user, commentId) {
  await getVisibleCommentOr404(commentId, user.id);
  return { flagCount: await flagComment(commentId, user.id) };
}

export async function hideAPost(user, postId) {
  assertAdmin(user);
  const row = await findPostById(postId, user.id);
  if (!row) {
    throw makeHttpError(404, "Post not found");
  }
  await hidePost(postId);
}

export async function hideAComment(user, commentId) {
  assertAdmin(user);
  const row = await findCommentById(commentId, user.id);
  if (!row) {
    throw makeHttpError(404, "Comment not found");
  }
  await hideComment(commentId);
}
