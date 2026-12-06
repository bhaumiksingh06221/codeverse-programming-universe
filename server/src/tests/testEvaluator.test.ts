import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTestCases, normalizeOutput } from '../services/runner/testEvaluator.js';
import { runJavaScriptInVm } from '../services/runner/jsRunner.js';

describe('Test Evaluator & Output Normalization', () => {
  it('normalizes CRLF and trailing whitespace', () => {
    assert.equal(normalizeOutput('hello\r\nworld  \n'), 'hello\nworld');
  });

  it('evaluates multiple stdin/expectedOutput test cases', async () => {
    const code = 'const n = Number(input()); console.log(n * n);';
    const result = await evaluateTestCases(
      'javascript',
      code,
      [
        { name: 'Square 3', stdin: '3', expectedOutput: '9' },
        { name: 'Square 5', stdin: '5', expectedOutput: '25' },
      ],
      async (_lang, src, stdin) => runJavaScriptInVm(src, stdin)
    );
    assert.equal(result.allTestsPassed, true);
    assert.equal(result.testResults.length, 2);
    assert.equal(result.testResults[1].actual, '25');
  });
});
