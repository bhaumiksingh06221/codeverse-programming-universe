import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db/database.js';
import { optionalAuth, requireAuth, type AuthRequest } from '../middleware/auth.js';

export const communityRouter = Router();

communityRouter.get('/projects', (req, res) => {
  const language = String(req.query.language || '').trim().toLowerCase();
  const difficulty = String(req.query.difficulty || '').trim();
  const search = String(req.query.search || '').trim().toLowerCase();

  let rows = db.prepare('SELECT * FROM projects ORDER BY created_at ASC').all() as Array<Record<string, unknown>>;
  if (language && language !== 'all') {
    rows = rows.filter((r) => String(r.language).toLowerCase() === language);
  }
  if (difficulty && difficulty !== 'All') {
    rows = rows.filter((r) => String(r.difficulty) === difficulty);
  }
  if (search) {
    rows = rows.filter(
      (r) =>
        String(r.title).toLowerCase().includes(search) ||
        String(r.description).toLowerCase().includes(search)
    );
  }

  res.json({
    projects: rows.map((r) => ({
      ...r,
      steps: JSON.parse(String(r.steps_json)),
    })),
  });
});

communityRouter.get('/builds', optionalAuth, (req: AuthRequest, res) => {
  const rows = db
    .prepare(
      `SELECT b.*, u.username, u.avatar_id
       FROM builds b
       JOIN users u ON b.user_id = u.id
       WHERE b.is_public = 1 OR b.user_id = ?
       ORDER BY b.created_at DESC
       LIMIT 50`
    )
    .all(req.user?.id || '');

  res.json({ builds: rows });
});

const createBuildSchema = z.object({
  title: z.string().trim().min(2).max(80),
  language: z.enum(['c', 'cpp', 'javascript', 'python', 'html']),
  code: z.string().min(1).max(20000),
  description: z.string().trim().max(300).default(''),
  is_public: z.boolean().default(true),
});

communityRouter.post('/builds', requireAuth, (req: AuthRequest, res) => {
  const parsed = createBuildSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid build details', details: parsed.error.flatten() });
    return;
  }

  const id = `bld-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();

  db.prepare(
    `INSERT INTO builds (id, user_id, title, language, code, description, is_public, likes_count, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`
  ).run(
    id,
    req.user!.id,
    parsed.data.title,
    parsed.data.language,
    parsed.data.code,
    parsed.data.description,
    parsed.data.is_public ? 1 : 0,
    now
  );

  res.status(201).json({ id, ...parsed.data, created_at: now });
});

communityRouter.post('/builds/:id/like', requireAuth, (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const existing = db.prepare('SELECT id, likes_count FROM builds WHERE id = ?').get(id) as
    | { id: string; likes_count: number }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Build not found' });
    return;
  }
  db.prepare('UPDATE builds SET likes_count = likes_count + 1 WHERE id = ?').run(id);
  res.json({ likes_count: existing.likes_count + 1 });
});

communityRouter.delete('/builds/:id', requireAuth, (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const existing = db.prepare('SELECT id, user_id FROM builds WHERE id = ?').get(id) as
    | { id: string; user_id: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Build not found' });
    return;
  }
  if (existing.user_id !== req.user!.id && req.user!.role !== 'admin') {
    res.status(403).json({ error: 'You can only delete your own builds' });
    return;
  }
  db.prepare('DELETE FROM builds WHERE id = ?').run(id);
  res.json({ ok: true });
});
