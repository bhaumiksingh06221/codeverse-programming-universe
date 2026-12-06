import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PLAYER_LEVELS, calculateLevel } from '../services/gamification.js';

describe('Gamification Rank Boundaries', () => {
  it('defines 8 monotonically increasing XP thresholds', () => {
    assert.equal(PLAYER_LEVELS.length, 8);
    for (let i = 1; i < PLAYER_LEVELS.length; i++) {
      assert.ok(PLAYER_LEVELS[i].minXp > PLAYER_LEVELS[i - 1].minXp);
    }
  });

  it('calculates 0% progress right at rank threshold', () => {
    const lvl = calculateLevel(150);
    assert.equal(lvl.level, 2);
    assert.equal(lvl.progressPercent, 0);
  });
});
