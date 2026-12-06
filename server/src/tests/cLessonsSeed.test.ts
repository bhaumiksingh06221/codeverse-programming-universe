import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { COURSES_SEED, ACHIEVEMENTS_SEED } from '../db/seedCourses.js';
import { C_MODULES_AND_LESSONS } from '../db/seedCLessons.js';

describe('CODEVERSE Seed Data Integrity', () => {
  it('contains all 18 programming worlds and 7 achievements', () => {
    assert.equal(COURSES_SEED.length, 18);
    assert.equal(ACHIEVEMENTS_SEED.length, 7);
  });

  it('contains 15 C modules with valid quizzes and exactly 1 correct option per question', () => {
    assert.equal(C_MODULES_AND_LESSONS.length, 15);
    for (const mod of C_MODULES_AND_LESSONS) {
      assert.ok(mod.quiz.questions.length >= 5, `${mod.moduleTitle} has >= 5 questions`);
      for (const q of mod.quiz.questions) {
        const correctCount = q.options.filter((o) => o.is_correct).length;
        assert.equal(correctCount, 1, `Question ${q.id} must have exactly 1 correct option`);
      }
    }
  });
});
