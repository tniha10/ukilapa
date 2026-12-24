import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import {
  addAdminIncidentNote,
  changeIncidentStatus,
  createIncidentReport,
  getAdminIncidentDetail,
  getMyIncidents,
  listAdminIncidents,
  setIncidentCategory,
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

router.get("/admin", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const incidents = await listAdminIncidents();
    res.json({ incidents });
  } catch (error) {
    next(error);
  }
});

router.get("/admin/:id", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const incident = await getAdminIncidentDetail(req.params.id);
    res.json({ incident });
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/:id/category", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const result = await setIncidentCategory(req.params.id, req.body?.category);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/admin/:id/notes", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const note = await addAdminIncidentNote(req.params.id, req.user.id, req.body?.note);
    res.status(201).json({ note });
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/:id/status", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const result = await changeIncidentStatus(req.params.id, req.user.id, req.body?.status, req.body?.outcome);
    res.json(result);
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
