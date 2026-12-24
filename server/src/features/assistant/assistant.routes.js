import { Router } from "express";
import { requireAuth } from "../../shared/authMiddleware.js";
import { askLegalAssistant } from "./assistant.service.js";

const router = Router();

router.post("/ask", requireAuth, async (req, res, next) => {
  try {
    const result = await askLegalAssistant(req.body?.question, req.body?.lang);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
