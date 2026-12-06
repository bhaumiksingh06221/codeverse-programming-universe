import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { executeInSandbox } from '../services/sandboxRunner.js';

describe('CODEVERSE Sandboxed Code Runner', () => {
  it('executes JavaScript in isolated VM with stdin', async () => {
    const res = await executeInSandbox({
      language: 'javascript',
      code: 'const name = input();\nconsole.log("Hello " + name);',
      stdin: 'Bit',
    });
    assert.equal(res.exitCode, 0);
    assert.equal(res.executionMode, 'isolated-vm');
    assert.equal(res.stdout, 'Hello Bit');
  });

  it('catches JavaScript runtime errors safely', async () => {
    const res = await executeInSandbox({
      language: 'javascript',
      code: 'throw new Error("boom");',
    });
    assert.equal(res.exitCode, 1);
    assert.match(res.stderr, /boom/);
  });

  it('simulates C printf, variables, and for-loops safely', async () => {
    const res = await executeInSandbox({
      language: 'c',
      code: '#include <stdio.h>\nint main(void) {\n  for (int i = 1; i <= 3; i++) {\n    printf("Step %d\\n", i);\n  }\n  return 0;\n}',
    });
    assert.equal(res.exitCode, 0);
    assert.equal(res.stdout, 'Step 1\nStep 2\nStep 3');
  });

  it('detects missing main() or unmatched braces in C', async () => {
    const noMain = await executeInSandbox('c', 'printf("hi");');
    assert.equal(noMain.exitCode, 1);
    assert.match(noMain.stderr, /main/);

    const badBraces = await executeInSandbox('c', 'int main(void) { printf("hi");');
    assert.equal(badBraces.exitCode, 1);
    assert.match(badBraces.stderr, /unmatched/);
  });

  it('simulates Python f-strings and range loops', async () => {
    const res = await executeInSandbox({
      language: 'python',
      code: 'hero = "Bit"\nprint(f"Hi {hero}")\nfor i in range(1, 3):\n    print(i)',
    });
    assert.equal(res.exitCode, 0);
    assert.equal(res.stdout, 'Hi Bit\n1\n2');
  });

  it('verifies expectedOutput and returns testResults', async () => {
    const res = await executeInSandbox({
      language: 'c',
      code: '#include <stdio.h>\nint main(void) { printf("Hello, CODEVERSE!\\n"); return 0; }',
      expectedOutput: 'Hello, CODEVERSE!',
    });
    assert.equal(res.allTestsPassed, true);
    assert.equal(res.testResults?.[0]?.passed, true);
  });
});
