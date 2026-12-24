import { Router } from "express";
import { requireAuth, requireRole } from "../../shared/authMiddleware.js";
import { deactivateUser, deleteUser, getUsersByRole } from "./users.service.js";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", async (req, res, next) => {
  try {
    const users = await getUsersByRole(req.query.role);
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/deactivate", async (req, res, next) => {
  try {
    const user = await deactivateUser(req.params.id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const user = await deleteUser(req.params.id);
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

export default router;
