import type { SandboxResult, TestCaseInput, TestCaseResult } from './types.js';

export function normalizeOutput(text: string): string {
  return text.replace(/\r\n/g, '\n').trim();
}

export async function evaluateTestCases(
  language: string,
  code: string,
  testCases: TestCaseInput[],
  runner: (lang: string, src: string, stdin?: string) => Promise<SandboxResult>
): Promise<{ testResults: TestCaseResult[]; allTestsPassed: boolean }> {
  const testResults: TestCaseResult[] = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const res = await runner(language, code, tc.stdin ?? '');
    const actual = normalizeOutput(res.stdout);
    const expected = normalizeOutput(tc.expectedOutput);
    const passed = res.exitCode === 0 && actual === expected;

    testResults.push({
      name: tc.name || `Test Case #${i + 1}`,
      passed,
      expected,
      actual,
    });
  }

  return {
    testResults,
    allTestsPassed: testResults.length > 0 && testResults.every((t) => t.passed),
  };
}
