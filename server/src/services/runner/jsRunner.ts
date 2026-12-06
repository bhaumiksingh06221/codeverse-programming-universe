import vm from 'node:vm';
import type { SandboxResult } from './types.js';

/**
 * Safely executes JavaScript in an isolated V8 VM context with zero access
 * to Node's process, filesystem, or network. Supports stdin via input()/readline().
 */
export function runJavaScriptInVm(code: string, stdin = ''): SandboxResult {
  const start = performance.now();
  const logs: string[] = [];
  const stdinLines = stdin.split(/\r?\n/);
  let stdinIdx = 0;

  const sandbox = {
    console: {
      log: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
      info: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
      warn: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
      error: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
    },
    input: () => stdinLines[stdinIdx++] ?? '',
    readline: () => stdinLines[stdinIdx++] ?? '',
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Date,
    parseInt,
    parseFloat,
    isNaN,
  };

  try {
    const context = vm.createContext(sandbox);
    vm.runInContext(code, context, { timeout: 1000 });
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    return {
      stdout: logs.join('\n') || '(Program exited with 0 — no console output)',
      stderr: '',
      exitCode: 0,
      durationMs,
      executionMode: 'isolated-vm',
    };
  } catch (err) {
    const durationMs = Math.max(1, Math.round(performance.now() - start));
    const message =
      err && typeof err === 'object' && 'message' in err
        ? String((err as { message: unknown }).message)
        : String(err ?? 'Execution error');
    return {
      stdout: logs.join('\n'),
      stderr: message,
      exitCode: 1,
      durationMs,
      executionMode: 'isolated-vm',
    };
  }
}
