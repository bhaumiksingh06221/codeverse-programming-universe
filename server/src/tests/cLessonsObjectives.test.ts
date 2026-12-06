import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { C_MODULES_AND_LESSONS } from '../db/seedCLessons.js';

describe('C World 15-Section Lesson Completeness', () => {
  it('ensures every C lesson has objectives, syntax, expectedOutput, and video steps', () => {
    for (const m of C_MODULES_AND_LESSONS) {
      assert.ok(m.objectives.length >= 1, `${m.lessonId} has objectives`);
      assert.ok(m.importantSyntax.length > 0, `${m.lessonId} has syntax`);
      assert.ok(m.expectedOutput.length > 0, `${m.lessonId} has expectedOutput`);
      assert.ok(m.video.animationSteps.length >= 1, `${m.lessonId} has video animation steps`);
    }
  });
});
