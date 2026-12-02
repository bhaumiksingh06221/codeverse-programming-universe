import crypto from 'node:crypto';
import { db } from '../db/database.js';

export interface PlayerLevel {
  level: number;
  title: string;
  minXp: number;
  nextXp: number | null;
  progressPercent: number;
}

export const PLAYER_LEVELS = [
  { level: 1, title: 'Beginner', minXp: 0 },
  { level: 2, title: 'Explorer', minXp: 150 },
  { level: 3, title: 'Apprentice', minXp: 400 },
  { level: 4, title: 'Coder', minXp: 800 },
  { level: 5, title: 'Programmer', minXp: 1400 },
  { level: 6, title: 'Advanced Developer', minXp: 2200 },
  { level: 7, title: 'Code Master', minXp: 3300 },
  { level: 8, title: 'Legendary Engineer', minXp: 4800 },
];

export function calculateLevel(totalXp: number): PlayerLevel {
  let current = PLAYER_LEVELS[0];
  let next: (typeof PLAYER_LEVELS)[number] | null = PLAYER_LEVELS[1];

  for (let i = 0; i < PLAYER_LEVELS.length; i++) {
    if (totalXp >= PLAYER_LEVELS[i].minXp) {
      current = PLAYER_LEVELS[i];
      next = PLAYER_LEVELS[i + 1] ?? null;
    }
  }

  const progressPercent = next
    ? Math.min(100, Math.round(((totalXp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;

  return {
    level: current.level,
    title: current.title,
    minXp: current.minXp,
    nextXp: next ? next.minXp : null,
    progressPercent,
  };
}

export function awardXp(userId: string, amount: number, source: string, referenceId?: string): number {
  if (amount <= 0) return 0;
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  db.prepare(
    'INSERT INTO xp_transactions (id, user_id, amount, source, reference_id, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, userId, amount, source, referenceId ?? null, now);

  db.prepare('UPDATE users SET total_xp = total_xp + ? WHERE id = ?').run(amount, userId);
  return amount;
}

export function updateUserStreak(userId: string): number {
  const user = db.prepare('SELECT streak_days, last_active_date FROM users WHERE id = ?').get(userId) as
    | { streak_days: number; last_active_date: string | null }
    | undefined;
  if (!user) return 0;

  const today = new Date().toISOString().slice(0, 10);
  if (user.last_active_date === today) {
    return user.streak_days;
  }

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak = user.last_active_date === yesterday ? user.streak_days + 1 : 1;

  db.prepare('UPDATE users SET streak_days = ?, last_active_date = ? WHERE id = ?').run(nextStreak, today, userId);

  if (nextStreak >= 7) {
    grantAchievementBySlug(userId, 'seven-day-streak');
  }

  return nextStreak;
}

export function grantAchievementBySlug(userId: string, slug: string): { id: string; title: string; description: string; icon_key: string; xp_bonus: number; rarity: string } | null {
  const achievement = db
    .prepare('SELECT id, title, description, icon_key, xp_bonus, rarity FROM achievements WHERE slug = ?')
    .get(slug) as
    | { id: string; title: string; description: string; icon_key: string; xp_bonus: number; rarity: string }
    | undefined;

  if (!achievement) return null;

  const existing = db
    .prepare('SELECT id FROM user_achievements WHERE user_id = ? AND achievement_id = ?')
    .get(userId, achievement.id);
  if (existing) return null;

  const now = new Date().toISOString();
  db.prepare('INSERT INTO user_achievements (id, user_id, achievement_id, earned_at) VALUES (?, ?, ?, ?)').run(
    crypto.randomUUID(),
    userId,
    achievement.id,
    now
  );

  awardXp(userId, achievement.xp_bonus, `achievement:${slug}`, achievement.id);
  return achievement;
}

export function evaluateAchievements(userId: string, context: { courseId?: string; accuracy?: number; passed?: boolean }) {
  const unlocked: Array<{ id: string; title: string; description: string; icon_key: string; xp_bonus: number; rarity: string }> = [];

  const completedCount = (
    db.prepare("SELECT COUNT(*) as c FROM user_progress WHERE user_id = ? AND status = 'completed'").get(userId) as {
      c: number;
    }
  ).c;

  if (completedCount >= 1) {
    const a = grantAchievementBySlug(userId, 'first-step');
    if (a) unlocked.push(a);
  }

  if (context.accuracy === 100) {
    const a = grantAchievementBySlug(userId, 'first-perfect-score');
    if (a) unlocked.push(a);
  }

  const passedQuizzes = (
    db.prepare('SELECT COUNT(DISTINCT quiz_id) as c FROM quiz_scores WHERE user_id = ? AND passed = 1').get(userId) as {
      c: number;
    }
  ).c;
  if (passedQuizzes >= 5) {
    const a = grantAchievementBySlug(userId, 'quiz-master');
    if (a) unlocked.push(a);
  }

  if (context.courseId === 'course-c') {
    const totalCLessons = (
      db.prepare('SELECT COUNT(*) as c FROM lessons WHERE course_id = ? AND is_published = 1').get('course-c') as {
        c: number;
      }
    ).c;
    const completedCLessons = (
      db
        .prepare("SELECT COUNT(*) as c FROM user_progress WHERE user_id = ? AND course_id = ? AND status = 'completed'")
        .get(userId, 'course-c') as { c: number }
    ).c;

    if (totalCLessons > 0 && completedCLessons >= totalCLessons) {
      const a1 = grantAchievementBySlug(userId, 'c-programming-champion');
      const a2 = grantAchievementBySlug(userId, 'full-course-completion');
      if (a1) unlocked.push(a1);
      if (a2) unlocked.push(a2);
    }
  }

  return unlocked;
}
