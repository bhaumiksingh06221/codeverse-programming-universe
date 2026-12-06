import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod';

const createBuildSchema = z.object({
  title: z.string().trim().min(2).max(80),
  language: z.enum(['c', 'cpp', 'javascript', 'python', 'html']),
  code: z.string().min(1).max(20000),
  description: z.string().trim().max(300).default(''),
  is_public: z.boolean().default(true),
});

describe('Builds Payload Validation', () => {
  it('accepts valid HTML build payloads', () => {
    const res = createBuildSchema.safeParse({
      title: 'Neon Card',
      language: 'html',
      code: '<h1>Hi</h1>',
    });
    assert.equal(res.success, true);
  });

  it('rejects unsupported languages or empty code', () => {
    const res = createBuildSchema.safeParse({
      title: 'Bad',
      language: 'brainfuck',
      code: '',
    });
    assert.equal(res.success, false);
  });
});
