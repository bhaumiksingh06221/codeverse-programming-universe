import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { simulateCProgram } from '../services/runner/cRunner.js';

describe('C Simulator Edge Cases', () => {
  it('supports scanf stdin and arithmetic output', async () => {
    const res = simulateCProgram(
      '#include <stdio.h>\nint main(void) {\n  int a = 0;\n  scanf("%d", &a);\n  printf("Double: %d\\n", a * 2);\n  return 0;\n}',
      '21'
    );
    assert.equal(res.exitCode, 0);
    assert.equal(res.stdout, 'Double: 42');
  });

  it('formats float precision with %.1f', async () => {
    const res = simulateCProgram(
      '#include <stdio.h>\nint main(void) {\n  float acc = 96.5f;\n  printf("%.1f%%\\n", acc);\n  return 0;\n}'
    );
    assert.equal(res.exitCode, 0);
    assert.equal(res.stdout, '96.5%');
  });

  it('detects missing semicolon on printf statements', async () => {
    const res = simulateCProgram('#include <stdio.h>\nint main(void) {\n  printf("Hello")\n  return 0;\n}');
    assert.equal(res.exitCode, 1);
    assert.match(res.stderr, /expected ';'/);
  });
});
