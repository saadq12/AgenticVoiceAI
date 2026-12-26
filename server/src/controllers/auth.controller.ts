import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { env } from "../config/env.js";

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 8)
      return res.status(400).json({ success: false, message: "Valid name, email and 8-character password required" });

    const normalizedEmail = String(email).trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail }))
      return res.status(409).json({ success: false, message: "Email already registered" });

    const user = await User.create({
      name, email: normalizedEmail,
      password: await bcrypt.hash(password, 12)
    });

    return res.status(201).json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch {
    return res.status(500).json({ success: false, message: "Registration failed" });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    const accessToken = jwt.sign({ userId: user.id }, env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
    const refreshToken = jwt.sign({ userId: user.id }, env.JWT_REFRESH_SECRET, { expiresIn: "7d" });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true, secure: process.env.NODE_ENV === "production",
      sameSite: "strict", maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.json({
      success: true, accessToken,
      user: { id: user.id, name: user.name, email: user.email }
    });
  } catch {
    return res.status(500).json({ success: false, message: "Login failed" });
  }
}

export function logout(_req: Request, res: Response) {
  res.clearCookie("refreshToken", { httpOnly: true, sameSite: "strict" });
  return res.json({ success: true, message: "Logged out" });
}

export async function refresh(req: Request, res: Response) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: "Refresh token missing" });

    const payload = jwt.verify(token, env.JWT_REFRESH_SECRET) as { userId: string };
    const user = await User.findById(payload.userId);

    if (!user) return res.status(401).json({ success: false, message: "User not found" });

    const accessToken = jwt.sign(
      { userId: user.id },
      env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );

    return res.json({ success: true, accessToken });
  } catch {
    return res.status(401).json({ success: false, message: "Invalid refresh token" });
  }
}

export async function getMe(req: Request, res: Response) {
  const user = await User.findById(req.userId).select("-password");
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  return res.json({ success: true, user });
}
