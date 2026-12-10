import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq, or } from "drizzle-orm";
import { db } from "../db/index.ts";
import { users } from "../db/schemas/index.ts";
import { authMiddleware, getJwtSecret } from "../middleware/authMiddleware.ts";

export const authRouter = express.Router();

const TOKEN_LIFETIME = "7d";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user: { id: string; username: string }): string {
  return jwt.sign(
    { id: user.id, username: user.username },
    getJwtSecret(),
    { expiresIn: TOKEN_LIFETIME }
  );
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// POST /api/auth/register
authRouter.post("/register", async (req, res) => {
  const username = asString(req.body?.username);
  const email = asString(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (username.length < 3 || username.length > 50) {
    return res.status(400).json({ error: "Username must be 3-50 characters" });
  }
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ error: "A valid email is required" });
  }
  if (password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: "Password must be 8-72 characters" });
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.username, username), eq(users.email, email)))
    .limit(1);

  if (existing.length > 0) {
    return res.status(409).json({ error: "Username or email already in use" });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [created] = await db
    .insert(users)
    .values({ username, email, passwordHash })
    .returning({ id: users.id, username: users.username, email: users.email });

  if (!created) {
    return res.status(500).json({ error: "Could not create user" });
  }

  return res.status(201).json({ user: created, token: signToken(created) });
});

// POST /api/auth/login  (accepts username OR email in the "identifier" field)
authRouter.post("/login", async (req, res) => {
  const identifier = asString(req.body?.identifier);
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!identifier || !password) {
    return res.status(400).json({ error: "identifier and password are required" });
  }

  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.username, identifier), eq(users.email, identifier.toLowerCase())))
    .limit(1);

  // Same message for "no such user" and "wrong password" so attackers can't tell which accounts exist.
  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !valid) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  return res.json({
    user: { id: user.id, username: user.username, email: user.email },
    token: signToken(user),
  });
});

// GET /api/auth/me  (requires a valid token)
authRouter.get("/me", authMiddleware, async (req, res) => {
  const [user] = await db
    .select({ id: users.id, username: users.username, email: users.email, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, req.user!.id))
    .limit(1);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  return res.json({ user });
});
