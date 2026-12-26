import { Router } from "express";
import { requireAuth } from "../../shared/authMiddleware.js";
import { login, loginWithGoogle, logout, register } from "./auth.service.js";

const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const result = await register(req.body || {});
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const result = await login(req.body || {}, req.ip);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/google", async (req, res, next) => {
  try {
    const result = await loginWithGoogle(req.body || {});
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.post("/logout", requireAuth, async (req, res, next) => {
  try {
    await logout(req.authToken);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res) => {
  res.json({ user: req.user });
});

export default router;
