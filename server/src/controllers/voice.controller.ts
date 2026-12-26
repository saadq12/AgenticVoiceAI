import { Request, Response } from "express";
import User from "../models/User.js";
import { createVoiceSession } from "../services/gemini.service.js";

export async function createSession(req: Request, res: Response) {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const session = await createVoiceSession(user.name);

    return res.json({
      success: true,
      ...session
    });
  } catch (error) {
    console.error("Voice session error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to initialize voice session"
    });
  }
}
