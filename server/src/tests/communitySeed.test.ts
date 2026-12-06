import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS_SEED, BUILDS_SEED } from '../db/seedProjects.js';

describe('Guided Projects & Builds Seed Integrity', () => {
  it('includes 6 guided projects with valid steps and starter code', () => {
    assert.equal(PROJECTS_SEED.length, 6);
    for (const p of PROJECTS_SEED) {
      assert.ok(p.steps.length >= 2);
      assert.ok(p.starter_code.length > 10);
    }
  });

  it('includes 3 starter community builds', () => {
    assert.equal(BUILDS_SEED.length, 3);
  });
});
