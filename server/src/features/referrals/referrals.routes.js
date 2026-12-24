import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import { addReferral, listReferrals, updateReferral } from "./referrals.service.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/incident/:incidentId", async (req, res, next) => {
  try {
    const referrals = await listReferrals(req.params.incidentId);
    res.json({ referrals });
  } catch (error) {
    next(error);
  }
});

router.post("/incident/:incidentId", async (req, res, next) => {
  try {
    const referral = await addReferral(req.params.incidentId, req.user.id, req.body || {});
    res.status(201).json({ referral });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const referral = await updateReferral(req.params.id, req.body || {});
    res.json({ referral });
  } catch (error) {
    next(error);
  }
});

export default router;
