import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import {
  createIncidentReport,
  getMyIncidents,
  trackIncident,
} from "./incidents.service.js";

const router = Router();

router.post("/", requireAuth, requireRole("client", "witness"), async (req, res, next) => {
  try {
    const result = await createIncidentReport(req.body || {}, req.user.id);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/mine", requireAuth, requireRole("client", "witness"), async (req, res, next) => {
  try {
    const incidents = await getMyIncidents(req.user.id);
    res.json({ incidents });
  } catch (error) {
    next(error);
  }
});

router.get("/track/:trackingId", requireAuth, async (req, res, next) => {
  try {
    const incident = await trackIncident(req.params.trackingId, req.ip);
    res.json({ incident });
  } catch (error) {
    next(error);
  }
});

export default router;
