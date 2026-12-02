import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { db } from '../db/database.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { awardXp, calculateLevel, evaluateAchievements, updateUserStreak } from '../services/gamification.js';

export const quizzesRouter = Router();

quizzesRouter.get('/lesson/:lessonId', requireAuth, (req: AuthRequest, res) => {
  const quiz = db
    .prepare('SELECT * FROM quizzes WHERE lesson_id = ?')
    .get(String(req.params.lessonId)) as Record<string, unknown> | undefined;

  if (!quiz) {
    res.status(404).json({ error: 'Quiz not found for this lesson' });
    return;
  }

  const lesson = db
    .prepare('SELECT id, title, course_id, module_id FROM lessons WHERE id = ?')
    .get(String(quiz.lesson_id)) as { id: string; title: string; course_id: string; module_id: string };

  const questions = db
    .prepare('SELECT id, question_type, difficulty, prompt, code_snippet, order_index FROM questions WHERE quiz_id = ? ORDER BY order_index ASC')
    .all(String(quiz.id)) as Array<Record<string, unknown>>;

  const enrichedQuestions = questions.map((q) => {
    const options = db
      .prepare('SELECT id, option_text, order_index FROM answer_options WHERE question_id = ? ORDER BY order_index ASC')
      .all(String(q.id));
    return { ...q, options };
  });

  res.json({
    quiz,
    lesson,
    questions: enrichedQuestions,
  });
});

const submitSchema = z.object({
  answers: z.record(z.string(), z.string()),
});

quizzesRouter.post('/:quizId/submit', requireAuth, (req: AuthRequest, res) => {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid quiz submission payload' });
    return;
  }

  const quiz = db
    .prepare('SELECT * FROM quizzes WHERE id = ?')
    .get(String(req.params.quizId)) as
    | { id: string; lesson_id: string; title: string; difficulty: string; passing_score: number; xp_reward: number }
    | undefined;

  if (!quiz) {
    res.status(404).json({ error: 'Quiz not found' });
    return;
  }

  const lesson = db
    .prepare('SELECT id, course_id, module_id FROM lessons WHERE id = ?')
    .get(quiz.lesson_id) as { id: string; course_id: string; module_id: string };

  const questions = db
    .prepare('SELECT id, prompt, explanation, question_type FROM questions WHERE quiz_id = ? ORDER BY order_index ASC')
    .all(quiz.id) as Array<{ id: string; prompt: string; explanation: string; question_type: string }>;

  let correctCount = 0;
  const breakdown = questions.map((q) => {
    const selectedOptionId = parsed.data.answers[q.id];
    const correctOption = db
      .prepare('SELECT id, option_text FROM answer_options WHERE question_id = ? AND is_correct = 1')
      .get(q.id) as { id: string; option_text: string } | undefined;

    const isCorrect = Boolean(correctOption && selectedOptionId === correctOption.id);
    if (isCorrect) correctCount++;

    return {
      question_id: q.id,
      question_type: q.question_type,
      prompt: q.prompt,
      selected_option_id: selectedOptionId || null,
      correct_option_id: correctOption?.id || null,
      correct_option_text: correctOption?.option_text || '',
      is_correct: isCorrect,
      explanation: q.explanation,
    };
  });

  const totalQuestions = questions.length;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = accuracy >= quiz.passing_score;

  // Award XP: full reward if first time passing, or bonus for perfect score improvement
  const priorPass = db
    .prepare('SELECT id FROM quiz_scores WHERE user_id = ? AND quiz_id = ? AND passed = 1')
    .get(req.user!.id, quiz.id);

  let xpEarned = 0;
  if (passed && !priorPass) {
    xpEarned = quiz.xp_reward + (accuracy === 100 ? 50 : 0);
    awardXp(req.user!.id, xpEarned, `quiz:${quiz.id}`, quiz.id);
  } else if (passed) {
    // Small practice XP for retrying and passing
    xpEarned = 15;
    awardXp(req.user!.id, xpEarned, `quiz_practice:${quiz.id}`, quiz.id);
  }

  // Auto-mark lesson completed if quiz passed
  if (passed) {
    const prog = db
      .prepare('SELECT id FROM user_progress WHERE user_id = ? AND lesson_id = ?')
      .get(req.user!.id, lesson.id);
    if (!prog) {
      db.prepare(
        `INSERT INTO user_progress (id, user_id, course_id, module_id, lesson_id, status, completed_at)
         VALUES (?, ?, ?, ?, ?, 'completed', ?)`
      ).run(crypto.randomUUID(), req.user!.id, lesson.course_id, lesson.module_id, lesson.id, new Date().toISOString());
    }
  }

  db.prepare(
    `INSERT INTO quiz_scores (id, user_id, quiz_id, score, total_questions, correct_answers, accuracy, xp_earned, passed, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    req.user!.id,
    quiz.id,
    accuracy,
    totalQuestions,
    correctCount,
    accuracy,
    xpEarned,
    passed ? 1 : 0,
    new Date().toISOString()
  );

  const streak = updateUserStreak(req.user!.id);
  const newAchievements = evaluateAchievements(req.user!.id, {
    courseId: lesson.course_id,
    accuracy,
    passed,
  });

  const user = db.prepare('SELECT total_xp FROM users WHERE id = ?').get(req.user!.id) as { total_xp: number };

  res.json({
    quiz_id: quiz.id,
    quiz_title: quiz.title,
    score: accuracy,
    accuracy,
    total_questions: totalQuestions,
    correct_answers: correctCount,
    incorrect_answers: totalQuestions - correctCount,
    passed,
    xp_earned: xpEarned,
    total_xp: user.total_xp,
    streak_days: streak,
    level: calculateLevel(user.total_xp),
    newAchievements,
    breakdown,
  });
});
