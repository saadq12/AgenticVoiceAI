import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { register, login, logout, refresh, getMe } from "../controllers/auth.controller.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.post("/refresh", refresh);
router.get("/me", protect, getMe);

export default router;
