import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { createSession } from "../controllers/voice.controller.js";

const router = Router();

router.post("/session", protect, createSession);

export default router;
