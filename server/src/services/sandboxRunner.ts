import { runJavaScriptInVm } from './runner/jsRunner.js';
import { simulatePythonProgram } from './runner/pythonRunner.js';
import { simulateCProgram } from './runner/cRunner.js';
import { runInPiston } from './runner/pistonRunner.js';
import { evaluateTestCases, normalizeOutput } from './runner/testEvaluator.js';
import type { SandboxRequest, SandboxResult } from './runner/types.js';

export type { SandboxRequest, SandboxResult };

async function runSingle(language: string, code: string, stdin = ''): Promise<SandboxResult> {
  const pistonUrl = process.env.PISTON_API_URL;
  if (pistonUrl) {
    const remote = await runInPiston(pistonUrl, language, code, stdin);
    if (remote) return remote;
  }

  if (language === 'javascript') {
    return runJavaScriptInVm(code, stdin);
  }
  if (language === 'python') {
    return simulatePythonProgram(code, stdin);
  }
  if (language === 'c' || language === 'cpp') {
    return simulateCProgram(code, stdin);
  }

  return {
    stdout: `[${language.toUpperCase()} Sandbox Preview]\nValidated ${code.split('\n').length} lines.`,
    stderr: '',
    exitCode: 0,
    durationMs: 1,
    executionMode: 'educational-c-simulator',
    notice: 'External sandbox API (PISTON_API_URL) not configured; showing safe preview.',
  };
}

export async function executeInSandbox(
  languageOrReq: string | SandboxRequest,
  codeArg?: string
): Promise<SandboxResult> {
  const req: SandboxRequest =
    typeof languageOrReq === 'string'
      ? { language: languageOrReq, code: codeArg ?? '' }
      : languageOrReq;

  const lang = req.language.toLowerCase();
  const mainResult = await runSingle(lang, req.code, req.stdin ?? '');

  if (req.testCases && req.testCases.length > 0) {
    const evalRes = await evaluateTestCases(lang, req.code, req.testCases, runSingle);
    return {
      ...mainResult,
      testResults: evalRes.testResults,
      allTestsPassed: evalRes.allTestsPassed,
    };
  }

  if (req.expectedOutput !== undefined && req.expectedOutput.trim() !== '') {
    const actual = normalizeOutput(mainResult.stdout);
    const expected = normalizeOutput(req.expectedOutput);
    const passed = mainResult.exitCode === 0 && actual === expected;
    return {
      ...mainResult,
      testResults: [{ name: 'Expected Output Check', passed, expected, actual }],
      allTestsPassed: passed,
    };
  }

  return mainResult;
}
