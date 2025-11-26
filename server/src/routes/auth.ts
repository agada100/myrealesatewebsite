import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { JWT_SECRET } from "../config";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "Email already registered" });
    const hash = password ? await bcrypt.hash(password, 10) : undefined;
    const u = new User({ name, email, passwordHash: hash, role });
    await u.save();
    const token = jwt.sign({ id: u._id, role: u.role }, JWT_SECRET);
    res.json({ token, user: { id: u._id, email: u.email, name: u.name, role: u.role } });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const u = await User.findOne({ email });
    if (!u) return res.status(401).json({ error: "Invalid credentials" });
    if (!u.passwordHash) return res.status(401).json({ error: "Password login not available" });
    const ok = await bcrypt.compare(password, u.passwordHash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });
    const token = jwt.sign({ id: u._id, role: u.role }, JWT_SECRET);
    res.json({ token, user: { id: u._id, email: u.email, name: u.name, role: u.role } });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(e);
    res.status(500).json({ error: "server_error" });
  }
});

export default router;
