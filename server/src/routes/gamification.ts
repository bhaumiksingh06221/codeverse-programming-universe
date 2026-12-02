import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db/database.js';
import { optionalAuth, requireAuth, type AuthRequest } from '../middleware/auth.js';
import { calculateLevel } from '../services/gamification.js';

export const gamificationRouter = Router();

gamificationRouter.get('/dashboard', requireAuth, (req: AuthRequest, res) => {
  const user = db
    .prepare('SELECT id, username, email, role, avatar_id, total_xp, streak_days, created_at FROM users WHERE id = ?')
    .get(req.user!.id) as {
    id: string;
    username: string;
    email: string;
    role: string;
    avatar_id: string;
    total_xp: number;
    streak_days: number;
    created_at: string;
  };

  const completedLessons = (
    db.prepare("SELECT COUNT(*) as c FROM user_progress WHERE user_id = ? AND status = 'completed'").get(user.id) as {
      c: number;
    }
  ).c;

  const totalCLessons = (
    db.prepare("SELECT COUNT(*) as c FROM lessons WHERE course_id = 'course-c' AND is_published = 1").get() as { c: number }
  ).c;

  const completedCLessons = (
    db
      .prepare("SELECT COUNT(*) as c FROM user_progress WHERE user_id = ? AND course_id = 'course-c' AND status = 'completed'")
      .get(user.id) as { c: number }
  ).c;

  const recentAchievements = db
    .prepare(
      `SELECT a.id, a.slug, a.title, a.description, a.icon_key, a.xp_bonus, a.rarity, ua.earned_at
       FROM user_achievements ua
       JOIN achievements a ON ua.achievement_id = a.id
       WHERE ua.user_id = ?
       ORDER BY ua.earned_at DESC LIMIT 6`
    )
    .all(user.id);

  // Next uncompleted lesson in C Programming
  const nextLesson = db
    .prepare(
      `SELECT l.id, l.title, m.title as module_title, m.order_index
       FROM lessons l
       JOIN modules m ON l.module_id = m.id
       WHERE l.course_id = 'course-c' AND l.is_published = 1
         AND l.id NOT IN (SELECT lesson_id FROM user_progress WHERE user_id = ? AND status = 'completed')
       ORDER BY m.order_index ASC, l.order_index ASC
       LIMIT 1`
    )
    .get(user.id) as { id: string; title: string; module_title: string; order_index: number } | undefined;

  const recommendedCourses = db
    .prepare('SELECT id, slug, title, world_name, difficulty, accent_color, icon_key, is_fully_populated FROM courses WHERE is_published = 1 ORDER BY order_index ASC LIMIT 4')
    .all();

  res.json({
    user: { ...user, level: calculateLevel(user.total_xp) },
    stats: {
      completed_lessons: completedLessons,
      active_courses: completedCLessons > 0 ? 1 : 0,
      overall_progress_percent: totalCLessons > 0 ? Math.round((completedCLessons / totalCLessons) * 100) : 0,
      c_completed: completedCLessons,
      c_total: totalCLessons,
    },
    dailyMission: {
      title: nextLesson ? `Complete "${nextLesson.title}"` : 'Review a C World Boss Quiz',
      xpReward: 75,
      completedToday: false,
      lessonId: nextLesson?.id || 'c-les-1',
    },
    continueLesson: nextLesson || { id: 'c-les-1', title: 'Welcome to C World & Your First Program', module_title: 'Introduction to C', order_index: 1 },
    recentAchievements,
    recommendedCourses,
  });
});

gamificationRouter.get('/profile', requireAuth, (req: AuthRequest, res) => {
  const user = db
    .prepare('SELECT id, username, email, role, avatar_id, total_xp, streak_days, is_public_profile, created_at FROM users WHERE id = ?')
    .get(req.user!.id) as Record<string, unknown>;

  const allAchievements = db.prepare('SELECT * FROM achievements ORDER BY xp_bonus ASC').all() as Array<
    Record<string, unknown>
  >;
  const earnedRows = db
    .prepare('SELECT achievement_id, earned_at FROM user_achievements WHERE user_id = ?')
    .all(req.user!.id) as Array<{ achievement_id: string; earned_at: string }>;
  const earnedMap = new Map(earnedRows.map((e) => [e.achievement_id, e.earned_at]));

  const achievements = allAchievements.map((a) => ({
    ...a,
    earned: earnedMap.has(String(a.id)),
    earned_at: earnedMap.get(String(a.id)) || null,
  }));

  const quizHistory = db
    .prepare(
      `SELECT qs.id, qs.score, qs.accuracy, qs.correct_answers, qs.total_questions, qs.xp_earned, qs.passed, qs.created_at, q.title as quiz_title
       FROM quiz_scores qs
       JOIN quizzes q ON qs.quiz_id = q.id
       WHERE qs.user_id = ?
       ORDER BY qs.created_at DESC LIMIT 20`
    )
    .all(req.user!.id);

  const completedLessons = (
    db.prepare("SELECT COUNT(*) as c FROM user_progress WHERE user_id = ? AND status = 'completed'").get(req.user!.id) as {
      c: number;
    }
  ).c;

  res.json({
    user: {
      ...user,
      is_public_profile: Boolean(user.is_public_profile),
      level: calculateLevel(Number(user.total_xp)),
    },
    stats: {
      completed_lessons: completedLessons,
      quizzes_taken: quizHistory.length,
      badges_earned: earnedRows.length,
    },
    achievements,
    quizHistory,
  });
});

gamificationRouter.get('/leaderboard', optionalAuth, (req: AuthRequest, res) => {
  const type = String(req.query.type || 'global');
  const courseId = String(req.query.courseId || 'course-c');

  let rows: Array<{ id: string; username: string; avatar_id: string; total_xp: number; streak_days: number }> = [];

  if (type === 'weekly') {
    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    rows = db
      .prepare(
        `SELECT u.id, u.username, u.avatar_id, COALESCE(SUM(xt.amount), 0) as total_xp, u.streak_days
         FROM users u
         LEFT JOIN xp_transactions xt ON u.id = xt.user_id AND xt.created_at >= ?
         WHERE u.is_public_profile = 1 OR u.id = ?
         GROUP BY u.id
         ORDER BY total_xp DESC, u.streak_days DESC
         LIMIT 25`
      )
      .all(sevenDaysAgo, req.user?.id || '') as typeof rows;
  } else if (type === 'course') {
    rows = db
      .prepare(
        `SELECT u.id, u.username, u.avatar_id,
                (COUNT(DISTINCT up.lesson_id) * 100) as total_xp,
                u.streak_days
         FROM users u
         LEFT JOIN user_progress up ON u.id = up.user_id AND up.course_id = ? AND up.status = 'completed'
         WHERE u.is_public_profile = 1 OR u.id = ?
         GROUP BY u.id
         ORDER BY total_xp DESC, u.total_xp DESC
         LIMIT 25`
      )
      .all(courseId, req.user?.id || '') as typeof rows;
  } else if (type === 'friends' && req.user) {
    rows = db
      .prepare(
        `SELECT u.id, u.username, u.avatar_id, u.total_xp, u.streak_days
         FROM users u
         WHERE u.id = ?
            OR u.id IN (SELECT friend_id FROM friendships WHERE user_id = ?)
         ORDER BY u.total_xp DESC
         LIMIT 25`
      )
      .all(req.user.id, req.user.id) as typeof rows;
  } else {
    rows = db
      .prepare(
        `SELECT id, username, avatar_id, total_xp, streak_days
         FROM users
         WHERE is_public_profile = 1 OR id = ?
         ORDER BY total_xp DESC, streak_days DESC
         LIMIT 25`
      )
      .all(req.user?.id || '') as typeof rows;
  }

  const leaderboard = rows.map((r, index) => ({
    rank: index + 1,
    id: r.id,
    username: r.username,
    avatar_id: r.avatar_id,
    xp: r.total_xp,
    streak_days: r.streak_days,
    level: calculateLevel(r.total_xp),
    is_current_user: req.user?.id === r.id,
  }));

  res.json({ type, leaderboard });
});

gamificationRouter.post('/friends', requireAuth, (req: AuthRequest, res) => {
  const username = String(req.body?.username || '').trim();
  if (!username) {
    res.status(400).json({ error: 'Username is required' });
    return;
  }

  const friend = db
    .prepare('SELECT id, username FROM users WHERE username = ? AND is_public_profile = 1')
    .get(username) as { id: string; username: string } | undefined;

  if (!friend) {
    res.status(404).json({ error: 'Public explorer with that username not found' });
    return;
  }
  if (friend.id === req.user!.id) {
    res.status(400).json({ error: 'Cannot add yourself as a friend' });
    return;
  }

  const exists = db
    .prepare('SELECT id FROM friendships WHERE user_id = ? AND friend_id = ?')
    .get(req.user!.id, friend.id);

  if (!exists) {
    db.prepare('INSERT INTO friendships (id, user_id, friend_id, created_at) VALUES (?, ?, ?, ?)').run(
      crypto.randomUUID(),
      req.user!.id,
      friend.id,
      new Date().toISOString()
    );
  }

  res.json({ message: `Added ${friend.username} to your friends leaderboard!` });
});
