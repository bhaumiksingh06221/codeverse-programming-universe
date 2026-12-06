import bcrypt from 'bcryptjs';
import { db } from './database.js';
import { COURSES_SEED, ACHIEVEMENTS_SEED } from './seedCourses.js';
import { C_MODULES_AND_LESSONS } from './seedCLessons.js';
import { PROJECTS_SEED, BUILDS_SEED } from './seedProjects.js';

export function seedProjectsAndBuilds() {
  const existingProjects = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  if (existingProjects > 0) return;

  const now = new Date().toISOString();
  const insertProject = db.prepare(
    `INSERT INTO projects (id, slug, title, language, difficulty, description, xp_reward, steps_json, starter_code, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const p of PROJECTS_SEED) {
    insertProject.run(
      p.id,
      p.slug,
      p.title,
      p.language,
      p.difficulty,
      p.description,
      p.xp_reward,
      JSON.stringify(p.steps),
      p.starter_code,
      now
    );
  }

  const insertBuild = db.prepare(
    `INSERT INTO builds (id, user_id, title, language, code, description, is_public, likes_count, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`
  );
  for (const b of BUILDS_SEED) {
    insertBuild.run(b.id, b.user_id, b.title, b.language, b.code, b.description, b.likes_count, now);
  }
}

export function seedDatabase() {
  const existingCourses = (db.prepare('SELECT COUNT(*) as c FROM courses').get() as { c: number }).c;
  if (existingCourses > 0) {
    seedProjectsAndBuilds();
    return;
  }

  const now = new Date().toISOString();

  db.exec('BEGIN');
  try {
    // 1. Seed 18 Courses
    const insertCourse = db.prepare(`
      INSERT INTO courses (id, slug, title, world_name, category, difficulty, description, theme_color, accent_color, icon_key, order_index, is_published, is_fully_populated, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);

    for (const c of COURSES_SEED) {
      insertCourse.run(
        c.id,
        c.slug,
        c.title,
        c.world_name,
        c.category,
        c.difficulty,
        c.description,
        c.theme_color,
        c.accent_color,
        c.icon_key,
        c.order_index,
        c.is_fully_populated,
        now
      );
    }

    // 2. Seed Achievements
    const insertAchievement = db.prepare(`
      INSERT INTO achievements (id, slug, title, description, icon_key, xp_bonus, rarity)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of ACHIEVEMENTS_SEED) {
      insertAchievement.run(a.id, a.slug, a.title, a.description, a.icon_key, a.xp_bonus, a.rarity);
    }

    // 3. Seed all 15 C Programming Modules, Lessons, Videos, Quizzes, Questions, Options
    const insertModule = db.prepare(`
      INSERT INTO modules (id, course_id, title, description, order_index, xp_reward, is_published)
      VALUES (?, 'course-c', ?, ?, ?, ?, 1)
    `);
    const insertLesson = db.prepare(`
      INSERT INTO lessons (
        id, module_id, course_id, title, order_index, xp_reward,
        objectives_json, concept_intro, step_by_step_json, important_syntax,
        code_example, expected_output, line_by_line_json, deep_dive,
        real_world_apps_json, common_mistakes_json, practice_questions_json,
        lesson_summary, is_published
      ) VALUES (?, ?, 'course-c', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    const insertVideo = db.prepare(`
      INSERT INTO videos (id, lesson_id, title, duration_seconds, video_url, is_placeholder, animation_steps_json, subtitles_json, transcript)
      VALUES (?, ?, ?, ?, NULL, 1, ?, ?, ?)
    `);
    const insertQuiz = db.prepare(`
      INSERT INTO quizzes (id, lesson_id, title, difficulty, passing_score, xp_reward)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const insertQuestion = db.prepare(`
      INSERT INTO questions (id, quiz_id, question_type, difficulty, prompt, code_snippet, explanation, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOption = db.prepare(`
      INSERT INTO answer_options (id, question_id, option_text, is_correct, order_index)
      VALUES (?, ?, ?, ?, ?)
    `);

    C_MODULES_AND_LESSONS.forEach((item, idx) => {
      const order = idx + 1;
      insertModule.run(item.moduleId, item.moduleTitle, item.moduleDescription, order, item.moduleXp);

      insertLesson.run(
        item.lessonId,
        item.moduleId,
        item.lessonTitle,
        1,
        item.lessonXp,
        JSON.stringify(item.objectives),
        item.conceptIntro,
        JSON.stringify(item.stepByStep),
        item.importantSyntax,
        item.codeExample,
        item.expectedOutput,
        JSON.stringify(item.lineByLine),
        item.deepDive,
        JSON.stringify(item.realWorldApps),
        JSON.stringify(item.commonMistakes),
        JSON.stringify(item.practiceQuestions),
        item.lessonSummary
      );

      insertVideo.run(
        `vid-${item.lessonId}`,
        item.lessonId,
        item.video.title,
        item.video.durationSeconds,
        JSON.stringify(item.video.animationSteps),
        JSON.stringify(item.video.subtitles),
        item.video.transcript
      );

      insertQuiz.run(
        item.quiz.id,
        item.lessonId,
        item.quiz.title,
        item.quiz.difficulty,
        item.quiz.passingScore,
        item.quiz.xpReward
      );

      item.quiz.questions.forEach((q, qIdx) => {
        insertQuestion.run(
          q.id,
          item.quiz.id,
          q.question_type,
          q.difficulty,
          q.prompt,
          q.code_snippet,
          q.explanation,
          qIdx + 1
        );
        q.options.forEach((opt, oIdx) => {
          insertOption.run(`${q.id}-opt-${oIdx + 1}`, q.id, opt.text, opt.is_correct ? 1 : 0, oIdx + 1);
        });
      });
    });

    // 4. Seed Admin + Sample Explorers for Leaderboard & Testing
    const adminHash = bcrypt.hashSync('Admin123!', 10);
    const demoHash = bcrypt.hashSync('Explorer123!', 10);

    const insertUser = db.prepare(`
      INSERT INTO users (id, username, email, password_hash, role, avatar_id, total_xp, streak_days, last_active_date, is_public_profile, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    const today = now.slice(0, 10);
    insertUser.run('user-admin', 'CommanderNova', 'admin@codeverse.dev', adminHash, 'admin', 'bit-astro', 3450, 14, today, now);
    insertUser.run('user-demo-1', 'AdaLovelace', 'ada@codeverse.dev', demoHash, 'student', 'bit-cyber', 2450, 9, today, now);
    insertUser.run('user-demo-2', 'LinusKernel', 'linus@codeverse.dev', demoHash, 'student', 'bit-wizard', 1890, 7, today, now);
    insertUser.run('user-demo-3', 'GraceHopper', 'grace@codeverse.dev', demoHash, 'student', 'bit-nebula', 1320, 5, today, now);
    insertUser.run('user-demo-4', 'ByteExplorer', 'explorer@codeverse.dev', demoHash, 'student', 'bit-astro', 450, 3, today, now);

    // Seed some XP transactions for weekly leaderboard realism
    const insertXp = db.prepare(
      'INSERT INTO xp_transactions (id, user_id, amount, source, reference_id, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    insertXp.run('xp-seed-1', 'user-demo-1', 550, 'quiz:c-quiz-1', 'c-quiz-1', now);
    insertXp.run('xp-seed-2', 'user-demo-2', 420, 'quiz:c-quiz-2', 'c-quiz-2', now);
    insertXp.run('xp-seed-3', 'user-demo-3', 310, 'lesson:c-les-1', 'c-les-1', now);
    insertXp.run('xp-seed-4', 'user-admin', 600, 'lesson:c-les-15', 'c-les-15', now);

    // Seed friendship for demo explorer
    db.prepare('INSERT INTO friendships (id, user_id, friend_id, created_at) VALUES (?, ?, ?, ?)').run(
      'fr-1',
      'user-demo-4',
      'user-demo-1',
      now
    );
    db.prepare('INSERT INTO friendships (id, user_id, friend_id, created_at) VALUES (?, ?, ?, ?)').run(
      'fr-2',
      'user-demo-4',
      'user-demo-2',
      now
    );

    db.exec('COMMIT');
    seedProjectsAndBuilds();
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
