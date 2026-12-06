import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { executeInSandbox } from '../services/sandboxRunner.js';

describe('Multi-Language Sandbox Fallbacks', () => {
  it('returns preview output for unsupported fallback languages', async () => {
    const res = await executeInSandbox('rust', 'fn main() { println!("hi"); }');
    assert.equal(res.exitCode, 0);
    assert.match(res.stdout, /RUST Sandbox Preview/);
  });
});
