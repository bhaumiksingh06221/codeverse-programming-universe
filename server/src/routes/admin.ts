import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('admin', 'instructor'));

adminRouter.get('/analytics', (_req, res) => {
  const totalStudents = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'student'").get() as { c: number }).c;
  const totalCourses = (db.prepare('SELECT COUNT(*) as c FROM courses').get() as { c: number }).c;
  const totalLessons = (db.prepare('SELECT COUNT(*) as c FROM lessons').get() as { c: number }).c;
  const totalQuizAttempts = (db.prepare('SELECT COUNT(*) as c FROM quiz_scores').get() as { c: number }).c;
  const avgAccuracy = (db.prepare('SELECT COALESCE(ROUND(AVG(accuracy)), 0) as a FROM quiz_scores').get() as { a: number }).a;

  const courses = db
    .prepare('SELECT id, slug, title, world_name, category, difficulty, is_published, is_fully_populated FROM courses ORDER BY order_index ASC')
    .all();

  const recentStudents = db
    .prepare("SELECT id, username, email, total_xp, streak_days, created_at FROM users WHERE role = 'student' ORDER BY total_xp DESC LIMIT 10")
    .all();

  res.json({
    metrics: {
      totalStudents,
      totalCourses,
      totalLessons,
      totalQuizAttempts,
      avgAccuracy,
    },
    courses,
    recentStudents,
  });
});

adminRouter.patch('/courses/:courseId/publish', (req, res) => {
  const isPublished = req.body?.is_published ? 1 : 0;
  db.prepare('UPDATE courses SET is_published = ? WHERE id = ?').run(isPublished, String(req.params.courseId));
  res.json({ ok: true, is_published: Boolean(isPublished) });
});

adminRouter.post('/modules', (req, res) => {
  const schema = z.object({
    course_id: z.string().min(1),
    title: z.string().min(2).max(120),
    description: z.string().min(2).max(400),
    xp_reward: z.number().int().min(10).max(1000).default(100),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid module payload' });
    return;
  }

  const maxOrder = (
    db.prepare('SELECT COALESCE(MAX(order_index), 0) as m FROM modules WHERE course_id = ?').get(parsed.data.course_id) as {
      m: number;
    }
  ).m;

  const id = `mod-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    'INSERT INTO modules (id, course_id, title, description, order_index, xp_reward, is_published) VALUES (?, ?, ?, ?, ?, ?, 1)'
  ).run(id, parsed.data.course_id, parsed.data.title, parsed.data.description, maxOrder + 1, parsed.data.xp_reward);

  res.status(201).json({ id, ...parsed.data, order_index: maxOrder + 1 });
});

adminRouter.post('/lessons', (req, res) => {
  const schema = z.object({
    course_id: z.string().min(1),
    module_id: z.string().min(1),
    title: z.string().min(2).max(150),
    concept_intro: z.string().min(5),
    important_syntax: z.string().min(2),
    code_example: z.string().min(2),
    expected_output: z.string().min(1),
    lesson_summary: z.string().min(5),
    xp_reward: z.number().int().min(10).max(500).default(50),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid lesson payload', details: parsed.error.flatten() });
    return;
  }

  const maxOrder = (
    db.prepare('SELECT COALESCE(MAX(order_index), 0) as m FROM lessons WHERE module_id = ?').get(parsed.data.module_id) as {
      m: number;
    }
  ).m;

  const id = `les-${crypto.randomUUID().slice(0, 8)}`;
  db.prepare(
    `INSERT INTO lessons (
      id, module_id, course_id, title, order_index, xp_reward,
      objectives_json, concept_intro, step_by_step_json, important_syntax,
      code_example, expected_output, line_by_line_json, deep_dive,
      real_world_apps_json, common_mistakes_json, practice_questions_json,
      lesson_summary, is_published
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
  ).run(
    id,
    parsed.data.module_id,
    parsed.data.course_id,
    parsed.data.title,
    maxOrder + 1,
    parsed.data.xp_reward,
    JSON.stringify([`Master ${parsed.data.title}`]),
    parsed.data.concept_intro,
    JSON.stringify([{ title: 'Core Concept', detail: parsed.data.concept_intro }]),
    parsed.data.important_syntax,
    parsed.data.code_example,
    parsed.data.expected_output,
    JSON.stringify([{ line: parsed.data.important_syntax, explanation: 'Core syntax for this lesson.' }]),
    parsed.data.concept_intro,
    JSON.stringify(['Software Engineering', 'Problem Solving']),
    JSON.stringify([{ mistake: 'Syntax typo', fix: 'Verify semicolons and brackets.' }]),
    JSON.stringify([{ question: 'Modify the example and run it in the sandbox.', hint: 'Experiment with values.' }]),
    parsed.data.lesson_summary
  );

  db.prepare('UPDATE courses SET is_fully_populated = 1 WHERE id = ?').run(parsed.data.course_id);

  res.status(201).json({ id, title: parsed.data.title });
});
