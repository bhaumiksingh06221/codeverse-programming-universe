import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { optionalAuth, requireAuth, type AuthRequest } from '../middleware/auth.js';
import { awardXp, calculateLevel, evaluateAchievements, grantAchievementBySlug, updateUserStreak } from '../services/gamification.js';

export const coursesRouter = Router();

coursesRouter.get('/', optionalAuth, (req: AuthRequest, res) => {
  const courses = db
    .prepare('SELECT * FROM courses WHERE is_published = 1 ORDER BY order_index ASC')
    .all() as Array<Record<string, unknown>>;

  const enriched = courses.map((c) => {
    const moduleCount = (
      db.prepare('SELECT COUNT(*) as count FROM modules WHERE course_id = ? AND is_published = 1').get(String(c.id)) as {
        count: number;
      }
    ).count;

    const totalLessons = (
      db.prepare('SELECT COUNT(*) as count FROM lessons WHERE course_id = ? AND is_published = 1').get(String(c.id)) as {
        count: number;
      }
    ).count;

    let completedLessons = 0;
    if (req.user) {
      completedLessons = (
        db
          .prepare("SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND course_id = ? AND status = 'completed'")
          .get(req.user.id, String(c.id)) as { count: number }
      ).count;
    }

    const completionPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      ...c,
      is_fully_populated: Boolean(c.is_fully_populated),
      total_modules: moduleCount,
      total_lessons: totalLessons,
      completed_lessons: completedLessons,
      completion_percent: completionPercent,
      unlocked: true,
    };
  });

  res.json({ courses: enriched });
});

coursesRouter.get('/:slug', optionalAuth, (req: AuthRequest, res) => {
  const course = db
    .prepare('SELECT * FROM courses WHERE slug = ? AND is_published = 1')
    .get(String(req.params.slug)) as Record<string, unknown> | undefined;

  if (!course) {
    res.status(404).json({ error: 'Programming world not found' });
    return;
  }

  // Unlock Python Explorer badge if user visits Python World while logged in
  if (req.user && course.slug === 'python') {
    grantAchievementBySlug(req.user.id, 'python-explorer');
  }

  const modules = db
    .prepare('SELECT * FROM modules WHERE course_id = ? AND is_published = 1 ORDER BY order_index ASC')
    .all(String(course.id)) as Array<Record<string, unknown>>;

  const completedSet = new Set<string>();
  if (req.user) {
    const rows = db
      .prepare("SELECT lesson_id FROM user_progress WHERE user_id = ? AND course_id = ? AND status = 'completed'")
      .all(req.user.id, String(course.id)) as Array<{ lesson_id: string }>;
    rows.forEach((r) => completedSet.add(r.lesson_id));
  }

  let previousModuleCompleted = true;
  const enrichedModules = modules.map((m, idx) => {
    const lessons = db
      .prepare('SELECT id, title, order_index, xp_reward FROM lessons WHERE module_id = ? AND is_published = 1 ORDER BY order_index ASC')
      .all(String(m.id)) as Array<{ id: string; title: string; order_index: number; xp_reward: number }>;

    const enrichedLessons = lessons.map((l) => ({
      ...l,
      completed: completedSet.has(l.id),
    }));

    const isCompleted = enrichedLessons.length > 0 && enrichedLessons.every((l) => l.completed);
    const status = isCompleted ? 'completed' : previousModuleCompleted || idx === 0 ? 'current' : 'locked';
    previousModuleCompleted = isCompleted;

    return {
      ...m,
      status,
      lessons: enrichedLessons,
    };
  });

  res.json({
    course: {
      ...course,
      is_fully_populated: Boolean(course.is_fully_populated),
    },
    modules: enrichedModules,
  });
});

coursesRouter.get('/lessons/:lessonId', optionalAuth, (req: AuthRequest, res) => {
  const lesson = db
    .prepare('SELECT * FROM lessons WHERE id = ? AND is_published = 1')
    .get(String(req.params.lessonId)) as Record<string, unknown> | undefined;

  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found' });
    return;
  }

  const course = db
    .prepare('SELECT id, slug, title, world_name, accent_color FROM courses WHERE id = ?')
    .get(String(lesson.course_id)) as Record<string, unknown>;

  const moduleRow = db
    .prepare('SELECT id, title, order_index FROM modules WHERE id = ?')
    .get(String(lesson.module_id)) as Record<string, unknown>;

  const video = db.prepare('SELECT * FROM videos WHERE lesson_id = ?').get(String(lesson.id)) as
    | Record<string, unknown>
    | undefined;

  const quiz = db.prepare('SELECT id, title, difficulty, passing_score, xp_reward FROM quizzes WHERE lesson_id = ?').get(String(lesson.id));

  let completed = false;
  if (req.user) {
    const prog = db
      .prepare("SELECT id FROM user_progress WHERE user_id = ? AND lesson_id = ? AND status = 'completed'")
      .get(req.user.id, String(lesson.id));
    completed = Boolean(prog);
  }

  // Find next lesson in the same course
  const allCourseLessons = db
    .prepare(
      `SELECT l.id, l.title FROM lessons l
       JOIN modules m ON l.module_id = m.id
       WHERE l.course_id = ? AND l.is_published = 1
       ORDER BY m.order_index ASC, l.order_index ASC`
    )
    .all(String(lesson.course_id)) as Array<{ id: string; title: string }>;

  const currentIdx = allCourseLessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = currentIdx >= 0 && currentIdx + 1 < allCourseLessons.length ? allCourseLessons[currentIdx + 1] : null;

  res.json({
    lesson: {
      id: lesson.id,
      module_id: lesson.module_id,
      course_id: lesson.course_id,
      title: lesson.title,
      order_index: lesson.order_index,
      xp_reward: lesson.xp_reward,
      objectives: JSON.parse(String(lesson.objectives_json)),
      concept_intro: lesson.concept_intro,
      step_by_step: JSON.parse(String(lesson.step_by_step_json)),
      important_syntax: lesson.important_syntax,
      code_example: lesson.code_example,
      expected_output: lesson.expected_output,
      line_by_line: JSON.parse(String(lesson.line_by_line_json)),
      deep_dive: lesson.deep_dive,
      real_world_apps: JSON.parse(String(lesson.real_world_apps_json)),
      common_mistakes: JSON.parse(String(lesson.common_mistakes_json)),
      practice_questions: JSON.parse(String(lesson.practice_questions_json)),
      lesson_summary: lesson.lesson_summary,
      completed,
    },
    course,
    module: moduleRow,
    video: video
      ? {
          id: video.id,
          title: video.title,
          duration_seconds: video.duration_seconds,
          video_url: video.video_url,
          is_placeholder: Boolean(video.is_placeholder),
          animation_steps: JSON.parse(String(video.animation_steps_json)),
          subtitles: JSON.parse(String(video.subtitles_json)),
          transcript: video.transcript,
        }
      : null,
    quiz,
    nextLesson,
  });
});

coursesRouter.post('/lessons/:lessonId/complete', requireAuth, (req: AuthRequest, res) => {
  const lesson = db
    .prepare('SELECT id, module_id, course_id, xp_reward FROM lessons WHERE id = ?')
    .get(String(req.params.lessonId)) as { id: string; module_id: string; course_id: string; xp_reward: number } | undefined;

  if (!lesson) {
    res.status(404).json({ error: 'Lesson not found' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM user_progress WHERE user_id = ? AND lesson_id = ?')
    .get(req.user!.id, lesson.id);

  let xpAwarded = 0;
  if (!existing) {
    db.prepare(
      `INSERT INTO user_progress (id, user_id, course_id, module_id, lesson_id, status, completed_at)
       VALUES (?, ?, ?, ?, ?, 'completed', ?)`
    ).run(crypto.randomUUID(), req.user!.id, lesson.course_id, lesson.module_id, lesson.id, new Date().toISOString());

    xpAwarded = awardXp(req.user!.id, lesson.xp_reward, `lesson:${lesson.id}`, lesson.id);
  }

  const streak = updateUserStreak(req.user!.id);
  const newAchievements = evaluateAchievements(req.user!.id, { courseId: lesson.course_id });

  const user = db.prepare('SELECT total_xp FROM users WHERE id = ?').get(req.user!.id) as { total_xp: number };

  res.json({
    completed: true,
    xpAwarded,
    total_xp: user.total_xp,
    streak_days: streak,
    level: calculateLevel(user.total_xp),
    newAchievements,
  });
});
