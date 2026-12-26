import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import {
  addComment,
  addPost,
  flagAComment,
  flagAPost,
  hideAComment,
  hideAPost,
  listPosts,
  removeComment,
  removePost,
} from "./community.service.js";

const router = Router();

router.use(requireAuth);

router.get("/posts", async (req, res, next) => {
  try {
    const posts = await listPosts(req.user);
    res.json({ posts });
  } catch (error) {
    next(error);
  }
});

router.post("/posts", async (req, res, next) => {
  try {
    const post = await addPost(req.user, req.body || {});
    res.status(201).json({ post });
  } catch (error) {
    next(error);
  }
});

router.delete("/posts/:id", async (req, res, next) => {
  try {
    await removePost(req.user, req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.post("/posts/:id/flag", async (req, res, next) => {
  try {
    const result = await flagAPost(req.user, req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.patch("/posts/:id/hide", requireRole("admin"), async (req, res, next) => {
  try {
    await hideAPost(req.user, req.params.id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

router.post("/posts/:id/comments", async (req, res, next) => {
  try {
    const comment = await addComment(req.user, req.params.id, req.body || {});
    res.status(201).json({ comment });
  } catch (error) {
    next(error);
  }
});

router.delete("/comments/:id", async (req, res, next) => {
  try {
    await removeComment(req.user, req.params.id);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

router.post("/comments/:id/flag", async (req, res, next) => {
  try {
    const result = await flagAComment(req.user, req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.patch("/comments/:id/hide", requireRole("admin"), async (req, res, next) => {
  try {
    await hideAComment(req.user, req.params.id);
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

export default router;
