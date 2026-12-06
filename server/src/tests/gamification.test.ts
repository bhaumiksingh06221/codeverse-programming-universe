import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateLevel } from '../services/gamification.js';

describe('CODEVERSE Gamification Level Calculator', () => {
  it('starts at Level 1 Beginner with 0 XP', () => {
    const lvl = calculateLevel(0);
    assert.equal(lvl.level, 1);
    assert.equal(lvl.title, 'Beginner');
    assert.equal(lvl.nextXp, 150);
  });

  it('promotes to Level 3 Apprentice at 450 XP', () => {
    const lvl = calculateLevel(450);
    assert.equal(lvl.level, 3);
    assert.equal(lvl.title, 'Apprentice');
  });

  it('reaches max Level 8 Legendary Engineer at 4800+ XP', () => {
    const lvl = calculateLevel(5000);
    assert.equal(lvl.level, 8);
    assert.equal(lvl.title, 'Legendary Engineer');
    assert.equal(lvl.nextXp, null);
    assert.equal(lvl.progressPercent, 100);
  });
});
