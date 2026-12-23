import { Router } from "express";
import { requireAuth } from "../../shared/authMiddleware.js";
import { getProfile, updateProfile } from "./profile.service.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const result = await getProfile(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.put("/", requireAuth, async (req, res, next) => {
  try {
    const result = await updateProfile(req.user.id, req.body || {});
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
