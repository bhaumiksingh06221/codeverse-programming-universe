export type SupportedLanguage = 'c' | 'cpp' | 'javascript' | 'python';

export interface TestCaseInput {
  name?: string;
  stdin?: string;
  expectedOutput: string;
}

export interface TestCaseResult {
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
}

export interface SandboxRequest {
  language: string;
  code: string;
  stdin?: string;
  expectedOutput?: string;
  testCases?: TestCaseInput[];
}

export interface SandboxResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  executionMode: 'isolated-vm' | 'external-sandbox' | 'educational-c-simulator' | 'educational-python-simulator';
  notice?: string;
  testResults?: TestCaseResult[];
  allTestsPassed?: boolean;
}
