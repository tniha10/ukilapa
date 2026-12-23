import { Router } from "express";
import { requireAuth } from "../../shared/authMiddleware.js";
import {
  createRequest,
  getAttachedSummary,
  getMessages,
  getRequest,
  listRequests,
  sendMessage,
  updateRequestStatus,
} from "./consultations.service.js";

const router = Router();

router.use(requireAuth);

router.post("/", async (req, res, next) => {
  try {
    const request = await createRequest(req.user, req.body || {});
    res.status(201).json({ request });
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const requests = await listRequests(req.user);
    res.json({ requests });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const request = await getRequest(req.user, req.params.id);
    res.json({ request });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    const request = await updateRequestStatus(req.user, req.params.id, req.body?.status);
    res.json({ request });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/messages", async (req, res, next) => {
  try {
    const messages = await getMessages(req.user, req.params.id);
    res.json({ messages });
  } catch (error) {
    next(error);
  }
});

router.post("/:id/messages", async (req, res, next) => {
  try {
    const message = await sendMessage(req.user, req.params.id, req.body || {});
    res.status(201).json({ message });
  } catch (error) {
    next(error);
  }
});

router.get("/:id/attached-summary", async (req, res, next) => {
  try {
    const summary = await getAttachedSummary(req.user, req.params.id);
    res.json({ summary });
  } catch (error) {
    next(error);
  }
});

export default router;
