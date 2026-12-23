import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import {
  createCase,
  createDraft,
  getMyCase,
  listCaseCategories,
  listMyCases,
  updateMyCase,
} from "./cases.service.js";

const router = Router();

router.use(requireAuth, requireRole("client"));

router.get("/categories", (req, res) => {
  res.json({ categories: listCaseCategories() });
});

router.post("/draft", async (req, res, next) => {
  try {
    const result = await createDraft(req.body || {});
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const summary = await createCase(req.user.id, req.body || {});
    res.status(201).json({ summary });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const summaries = await listMyCases(req.user.id);
    res.json({ summaries });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const summary = await getMyCase(req.user.id, req.params.id);
    res.json({ summary });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const summary = await updateMyCase(req.user.id, req.params.id, req.body || {});
    res.json({ summary });
  } catch (error) {
    next(error);
  }
});

export default router;
