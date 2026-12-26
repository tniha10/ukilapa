import { useEffect, useState } from "react";
import {
  createCommunityComment,
  createCommunityPost,
  deleteCommunityComment,
  deleteCommunityPost,
  flagCommunityComment,
  flagCommunityPost,
  getCommunityPosts,
  hideCommunityComment,
  hideCommunityPost,
} from "../../shared/api.js";
import { useLanguage } from "../../shared/LanguageContext.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString();
}

export default function CommunityPage() {
  const { copy } = useLanguage();
  const { user } = useAuth();
  const t = copy.community;
  const isAdmin = user?.role === "admin";

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [postBody, setPostBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentDrafts, setCommentDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);

  async function loadPosts() {
    setLoading(true);
    setError("");
    try {
      const data = await getCommunityPosts();
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message || "Could not load community posts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  function updatePost(postId, updater) {
    setPosts((previous) =>
      previous.map((post) => (post.id === postId ? updater(post) : post))
    );
  }

  function authorLabel(authorType) {
    return authorType === "verified_lawyer" ? t.verifiedLawyer : t.anonymous;
  }

  function flagCountText(count) {
    return t.flagCount.replace("{count}", String(count || 0));
  }

  async function runAction(key, action, successMessage) {
    setBusyId(key);
    setError("");
    setNotice("");
    try {
      await action();
      if (successMessage) setNotice(successMessage);
    } catch (err) {
      setError(err.message || "Could not complete the action.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreatePost(event) {
    event.preventDefault();
    if (!postBody.trim() || posting) return;
    setPosting(true);
    setError("");
    setNotice("");
    try {
      const data = await createCommunityPost(postBody);
      setPosts((previous) => [data.post, ...previous]);
      setPostBody("");
    } catch (err) {
      setError(err.message || "Could not post.");
    } finally {
      setPosting(false);
    }
  }

  async function handleCreateComment(event, postId) {
    event.preventDefault();
    const body = commentDrafts[postId] || "";
    if (!body.trim() || busyId === `comment-${postId}`) return;
    await runAction(`comment-${postId}`, async () => {
      const data = await createCommunityComment(postId, body);
      updatePost(postId, (post) => ({
        ...post,
        comments: [...post.comments, data.comment],
      }));
      setCommentDrafts((previous) => ({ ...previous, [postId]: "" }));
    });
  }

  async function handleDeletePost(postId) {
    await runAction(`delete-post-${postId}`, async () => {
      await deleteCommunityPost(postId);
      setPosts((previous) => previous.filter((post) => post.id !== postId));
    }, t.deleted);
  }

  async function handleFlagPost(postId) {
    await runAction(`flag-post-${postId}`, async () => {
      const data = await flagCommunityPost(postId);
      updatePost(postId, (post) => ({
        ...post,
        flagCount: data.flagCount,
        flaggedByMe: true,
      }));
    }, t.flaggedSuccess);
  }

  async function handleHidePost(postId) {
    await runAction(`hide-post-${postId}`, async () => {
      await hideCommunityPost(postId);
      setPosts((previous) => previous.filter((post) => post.id !== postId));
    }, t.hiddenSuccess);
  }

  async function handleDeleteComment(postId, commentId) {
    await runAction(`delete-comment-${commentId}`, async () => {
      await deleteCommunityComment(commentId);
      updatePost(postId, (post) => ({
        ...post,
        comments: post.comments.filter((comment) => comment.id !== commentId),
      }));
    }, t.deleted);
  }

  async function handleFlagComment(postId, commentId) {
    await runAction(`flag-comment-${commentId}`, async () => {
      const data = await flagCommunityComment(commentId);
      updatePost(postId, (post) => ({
        ...post,
        comments: post.comments.map((comment) =>
          comment.id === commentId
            ? { ...comment, flagCount: data.flagCount, flaggedByMe: true }
            : comment
        ),
      }));
    }, t.flaggedSuccess);
  }

  async function handleHideComment(postId, commentId) {
    await runAction(`hide-comment-${commentId}`, async () => {
      await hideCommunityComment(commentId);
      updatePost(postId, (post) => ({
        ...post,
        comments: post.comments.filter((comment) => comment.id !== commentId),
      }));
    }, t.hiddenSuccess);
  }

  return (
    <main className="page">
      <section className="card wide-card">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>

        <div className="notice-box" role="note">
          <p><strong>{t.warningTitle}</strong></p>
          <p>{t.warningBody}</p>
        </div>

        <form className="form" onSubmit={handleCreatePost}>
          <label className="field">
            <span>{t.writePost}</span>
            <textarea
              rows={3}
              required
              maxLength={2000}
              value={postBody}
              onChange={(e) => setPostBody(e.target.value)}
              placeholder={t.postPlaceholder}
            />
          </label>
          <div className="actions-row">
            <button className="button secondary-button" type="submit" disabled={posting}>
              {posting ? t.posting : t.postButton}
            </button>
          </div>
        </form>

        {loading && <p className="muted" role="status">...</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {notice && <p className="form-success" role="status">{notice}</p>}

        <div className="section-block">
          {!loading && posts.length === 0 && <p className="muted">{t.noPosts}</p>}
          {posts.length > 0 && (
            <div className="report-list">
              {posts.map((post) => (
                <article key={post.id} className="report-item">
                  <p className="small-text">
                    <strong>{authorLabel(post.authorType)}</strong>
                    <span className="muted"> · {formatDateTime(post.createdAt)}</span>
                  </p>
                  <p className="summary-text">{post.body}</p>
                  <div className="actions-row">
                    <button
                      className="nav-button"
                      type="button"
                      disabled={post.flaggedByMe || busyId === `flag-post-${post.id}`}
                      onClick={() => handleFlagPost(post.id)}
                    >
                      {post.flaggedByMe ? t.flagged : t.flag}
                    </button>
                    <span className="small-text muted">{flagCountText(post.flagCount)}</span>
                    {post.isOwner && (
                      <button
                        className="nav-button"
                        type="button"
                        disabled={busyId === `delete-post-${post.id}`}
                        onClick={() => handleDeletePost(post.id)}
                      >
                        {t.delete}
                      </button>
                    )}
                    {isAdmin && (
                      <button
                        className="nav-button"
                        type="button"
                        disabled={busyId === `hide-post-${post.id}`}
                        onClick={() => handleHidePost(post.id)}
                      >
                        {t.hide}
                      </button>
                    )}
                  </div>

                  <div className="section-block">
                    {post.comments.length > 0 && (
                      <div className="messages-list">
                        {post.comments.map((comment) => (
                          <div key={comment.id} className="message-item">
                            <div className="message-meta">
                              {comment.authorType === "verified_lawyer" ? (
                                <span className="role-badge badge-verified">{t.verifiedLawyer}</span>
                              ) : (
                                <strong>{authorLabel(comment.authorType)}</strong>
                              )}
                              <span className="muted"> · {formatDateTime(comment.createdAt)}</span>
                            </div>
                            <p className="message-body">{comment.body}</p>
                            <div className="actions-row">
                              <button
                                className="nav-button"
                                type="button"
                                disabled={comment.flaggedByMe || busyId === `flag-comment-${comment.id}`}
                                onClick={() => handleFlagComment(post.id, comment.id)}
                              >
                                {comment.flaggedByMe ? t.flagged : t.flag}
                              </button>
                              <span className="small-text muted">{flagCountText(comment.flagCount)}</span>
                              {comment.isOwner && (
                                <button
                                  className="nav-button"
                                  type="button"
                                  disabled={busyId === `delete-comment-${comment.id}`}
                                  onClick={() => handleDeleteComment(post.id, comment.id)}
                                >
                                  {t.delete}
                                </button>
                              )}
                              {isAdmin && (
                                <button
                                  className="nav-button"
                                  type="button"
                                  disabled={busyId === `hide-comment-${comment.id}`}
                                  onClick={() => handleHideComment(post.id, comment.id)}
                                >
                                  {t.hide}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <form
                      className="form"
                      onSubmit={(event) => handleCreateComment(event, post.id)}
                    >
                      <label className="field">
                        <span>{t.writeComment}</span>
                        <textarea
                          rows={2}
                          required
                          maxLength={2000}
                          value={commentDrafts[post.id] || ""}
                          onChange={(e) =>
                            setCommentDrafts((previous) => ({
                              ...previous,
                              [post.id]: e.target.value,
                            }))
                          }
                          placeholder={t.commentPlaceholder}
                        />
                      </label>
                      <div className="actions-row">
                        <button
                          className="button secondary-button"
                          type="submit"
                          disabled={busyId === `comment-${post.id}`}
                        >
                          {busyId === `comment-${post.id}` ? t.commenting : t.commentButton}
                        </button>
                      </div>
                    </form>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
