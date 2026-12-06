import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS_SEED } from '../db/seedProjects.js';

describe('Projects Catalog Filtering', () => {
  it('filters beginner projects accurately', () => {
    const beginners = PROJECTS_SEED.filter((p) => p.difficulty === 'Beginner');
    assert.ok(beginners.length >= 3);
  });

  it('has unique slugs for every guided project', () => {
    const slugs = new Set(PROJECTS_SEED.map((p) => p.slug));
    assert.equal(slugs.size, PROJECTS_SEED.length);
  });
});
