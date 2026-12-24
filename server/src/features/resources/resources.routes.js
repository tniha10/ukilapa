import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import {
  addResource,
  listResources,
  removeResource,
  retireResource,
  updateResource,
} from "./resources.service.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", async (req, res, next) => {
  try {
    const resources = await listResources();
    res.json({ resources });
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const resource = await addResource(req.body || {});
    res.status(201).json({ resource });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const resource = await updateResource(req.params.id, req.body || {});
    res.json({ resource });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/retire", async (req, res, next) => {
  try {
    const resource = await retireResource(req.params.id);
    res.json({ resource });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const resource = await removeResource(req.params.id);
    res.json({ resource });
  } catch (error) {
    next(error);
  }
});

export default router;
