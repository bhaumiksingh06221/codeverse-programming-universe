import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db/database.js';
import { requireAuth, signToken, type AuthRequest } from '../middleware/auth.js';
import { calculateLevel, updateUserStreak } from '../services/gamification.js';

export const authRouter = Router();

const registerSchema = z.object({
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),
  email: z.string().trim().email(),
  password: z.string().min(6).max(100),
  avatar_id: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

authRouter.post('/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration details', details: parsed.error.flatten() });
    return;
  }

  const { username, email, password, avatar_id } = parsed.data;
  const existing = db
    .prepare('SELECT id FROM users WHERE email = ? OR username = ?')
    .get(email.toLowerCase(), username);

  if (existing) {
    res.status(409).json({ error: 'Email or username already taken' });
    return;
  }

  const id = crypto.randomUUID();
  const passwordHash = bcrypt.hashSync(password, 10);
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  db.prepare(
    `INSERT INTO users (id, username, email, password_hash, role, avatar_id, total_xp, streak_days, last_active_date, is_public_profile, created_at)
     VALUES (?, ?, ?, ?, 'student', ?, 0, 1, ?, 1, ?)`
  ).run(id, username, email.toLowerCase(), passwordHash, avatar_id || 'bit-astro', today, now);

  const user = {
    id,
    username,
    email: email.toLowerCase(),
    role: 'student' as const,
    avatar_id: avatar_id || 'bit-astro',
  };
  const token = signToken(user);

  res.status(201).json({
    token,
    user: { ...user, total_xp: 0, streak_days: 1, level: calculateLevel(0) },
  });
});

authRouter.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid email or password format' });
    return;
  }

  const { email, password } = parsed.data;
  const row = db
    .prepare('SELECT id, username, email, password_hash, role, avatar_id, total_xp, streak_days, is_public_profile FROM users WHERE email = ?')
    .get(email.toLowerCase()) as
    | {
        id: string;
        username: string;
        email: string;
        password_hash: string;
        role: 'student' | 'instructor' | 'admin';
        avatar_id: string;
        total_xp: number;
        streak_days: number;
        is_public_profile: number;
      }
    | undefined;

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const streak = updateUserStreak(row.id);
  const token = signToken({
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    avatar_id: row.avatar_id,
  });

  res.json({
    token,
    user: {
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role,
      avatar_id: row.avatar_id,
      total_xp: row.total_xp,
      streak_days: streak,
      is_public_profile: Boolean(row.is_public_profile),
      level: calculateLevel(row.total_xp),
    },
  });
});

authRouter.get('/me', requireAuth, (req: AuthRequest, res) => {
  const row = db
    .prepare('SELECT id, username, email, role, avatar_id, total_xp, streak_days, is_public_profile, created_at FROM users WHERE id = ?')
    .get(req.user!.id) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({
    user: {
      ...row,
      is_public_profile: Boolean(row.is_public_profile),
      level: calculateLevel(Number(row.total_xp)),
    },
  });
});

authRouter.patch('/profile', requireAuth, (req: AuthRequest, res) => {
  const schema = z.object({
    avatar_id: z.string().min(2).max(40).optional(),
    is_public_profile: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid profile update' });
    return;
  }

  if (parsed.data.avatar_id !== undefined) {
    db.prepare('UPDATE users SET avatar_id = ? WHERE id = ?').run(parsed.data.avatar_id, req.user!.id);
  }
  if (parsed.data.is_public_profile !== undefined) {
    db.prepare('UPDATE users SET is_public_profile = ? WHERE id = ?').run(
      parsed.data.is_public_profile ? 1 : 0,
      req.user!.id
    );
  }

  res.json({ ok: true });
});

authRouter.post('/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email) {
    res.status(400).json({ error: 'Email is required' });
    return;
  }

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: string } | undefined;
  let devResetToken: string | undefined;

  if (user) {
    const token = crypto.randomBytes(16).toString('hex');
    const expires = Date.now() + 3600000;
    db.prepare('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?').run(token, expires, user.id);
    if (process.env.NODE_ENV !== 'production') {
      devResetToken = token;
    }
  }

  res.json({
    message: 'If an account with that email exists, password reset instructions have been generated.',
    devResetToken,
  });
});

authRouter.post('/reset-password', (req, res) => {
  const schema = z.object({
    token: z.string().min(6),
    newPassword: z.string().min(6).max(100),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid token or password (min 6 chars)' });
    return;
  }

  const user = db
    .prepare('SELECT id, reset_token_expires FROM users WHERE reset_token = ?')
    .get(parsed.data.token) as { id: string; reset_token_expires: number } | undefined;

  if (!user || user.reset_token_expires < Date.now()) {
    res.status(400).json({ error: 'Invalid or expired reset token' });
    return;
  }

  const hash = bcrypt.hashSync(parsed.data.newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?').run(
    hash,
    user.id
  );

  res.json({ message: 'Password updated successfully. You can now log in.' });
});

authRouter.get('/google-config', (_req, res) => {
  res.json({
    enabled: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
  });
});
