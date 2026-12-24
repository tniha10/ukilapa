import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import { getLawyerById, listAdminLawyers, searchLawyers, setLawyerVerification } from "./lawyers.service.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const lawyers = await searchLawyers({
      name: req.query.name,
      practiceArea: req.query.practiceArea,
      district: req.query.district,
    });
    res.json({ lawyers });
  } catch (error) {
    next(error);
  }
});

router.get("/admin/list", requireRole("admin"), async (req, res, next) => {
  try {
    const lawyers = await listAdminLawyers();
    res.json({ lawyers });
  } catch (error) {
    next(error);
  }
});

router.patch("/admin/:id/verification", requireRole("admin"), async (req, res, next) => {
  try {
    const lawyer = await setLawyerVerification(req.params.id, req.body?.isVerified, req.user.id);
    res.json({ lawyer });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const lawyer = await getLawyerById(req.params.id);
    res.json({ lawyer });
  } catch (error) {
    next(error);
  }
});

export default router;
