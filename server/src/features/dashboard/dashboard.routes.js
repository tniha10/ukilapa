import { Router } from "express";
import { requireAuth } from "../../shared/authMiddleware.js";
import { getDashboardForUser } from "./dashboard.service.js";

const router = Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const data = await getDashboardForUser(req.user);
    res.json({ dashboard: data });
  } catch (error) {
    next(error);
  }
});

export default router;
