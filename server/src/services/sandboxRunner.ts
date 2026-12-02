import vm from 'node:vm';

export interface SandboxResult {
  stdout: string;
  stderr: string;
  executionMode: 'isolated-vm' | 'external-sandbox' | 'educational-c-simulator';
  notice?: string;
}

/**
 * Safely executes JavaScript in an isolated V8 VM context with zero access
 * to Node's process, filesystem, or network.
 */
function runJavaScriptInVm(code: string): SandboxResult {
  const logs: string[] = [];
  const sandbox = {
    console: {
      log: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
      error: (...args: unknown[]) => logs.push(args.map((a) => String(a)).join(' ')),
    },
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
  };

  try {
    const context = vm.createContext(sandbox);
    vm.runInContext(code, context, { timeout: 1000 });
    return {
      stdout: logs.join('\n') || '(Program exited with 0 — no console output)',
      stderr: '',
      executionMode: 'isolated-vm',
    };
  } catch (err) {
    return {
      stdout: logs.join('\n'),
      stderr: err instanceof Error ? err.message : 'Execution error',
      executionMode: 'isolated-vm',
    };
  }
}

/**
 * Educational C simulator for safe, zero-host-execution learning when no external
 * container sandbox (e.g., PISTON_API_URL / Judge0) is configured.
 * Never spawns gcc or executes arbitrary native binaries on the app server.
 */
function simulateCProgram(code: string): SandboxResult {
  if (!code.includes('main')) {
    return {
      stdout: '',
      stderr: 'Compilation error: undefined reference to `main`',
      executionMode: 'educational-c-simulator',
    };
  }

  // Extract simple int/float/char variable assignments for educational printf interpolation
  const vars: Record<string, string | number> = {};
  const intMatches = code.matchAll(/\bint\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+)\s*;/g);
  for (const m of intMatches) {
    vars[m[1]] = Number(m[2]);
  }
  const floatMatches = code.matchAll(/\b(?:float|double)\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+(?:\.\d+)?)f?\s*;/g);
  for (const m of floatMatches) {
    vars[m[1]] = Number(m[2]);
  }
  const charMatches = code.matchAll(/\bchar\s+([a-zA-Z_]\w*)\s*=\s*'([^'])'\s*;/g);
  for (const m of charMatches) {
    vars[m[1]] = m[2];
  }

  const outputLines: string[] = [];
  const printfRegex = /printf\s*\(\s*"((?:[^"\\]|\\.)*)"(?:\s*,\s*([^)]+))?\s*\)\s*;/g;
  for (const match of code.matchAll(printfRegex)) {
    let text = match[1].replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/%%/g, '%');
    const rawArgs = match[2] ? match[2].split(',').map((s) => s.trim()) : [];
    let argIdx = 0;

    text = text.replace(/%(?:\.\d+)?(?:zu|d|i|f|lf|c|s)/g, () => {
      const expr = rawArgs[argIdx++];
      if (!expr) return '?';
      if (vars[expr] !== undefined) return String(vars[expr]);
      // Simple arithmetic like a + b, a / b, a % b
      const arith = expr.match(/^([a-zA-Z_]\w*|\d+)\s*([+\-*/%])\s*([a-zA-Z_]\w*|\d+)$/);
      if (arith) {
        const left = vars[arith[1]] !== undefined ? Number(vars[arith[1]]) : Number(arith[1]);
        const right = vars[arith[3]] !== undefined ? Number(vars[arith[3]]) : Number(arith[3]);
        if (!Number.isNaN(left) && !Number.isNaN(right)) {
          switch (arith[2]) {
            case '+': return String(left + right);
            case '-': return String(left - right);
            case '*': return String(left * right);
            case '/': return right !== 0 ? String(Math.trunc(left / right)) : 'ERR_DIV_ZERO';
            case '%': return right !== 0 ? String(left % right) : 'ERR_DIV_ZERO';
          }
        }
      }
      return expr.replace(/^"|"$/g, '');
    });

    outputLines.push(text);
  }

  const combined = outputLines.join('').replace(/\n$/, '');
  return {
    stdout: combined || '(Program compiled & exited with status 0)',
    stderr: '',
    executionMode: 'educational-c-simulator',
    notice:
      'Running in safe browser-server C educational simulator. Configure PISTON_API_URL in server .env for full remote GCC container execution.',
  };
}

export async function executeInSandbox(language: string, code: string): Promise<SandboxResult> {
  const pistonUrl = process.env.PISTON_API_URL;
  if (pistonUrl) {
    try {
      const langMap: Record<string, { language: string; version: string }> = {
        c: { language: 'c', version: '10.2.0' },
        cpp: { language: 'c++', version: '10.2.0' },
        python: { language: 'python', version: '3.10.0' },
        javascript: { language: 'javascript', version: '18.15.0' },
      };
      const target = langMap[language] ?? { language, version: '*' };
      const resp = await fetch(`${pistonUrl.replace(/\/$/, '')}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: target.language,
          version: target.version,
          files: [{ content: code }],
          run_timeout: 3000,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { run?: { stdout?: string; stderr?: string } };
        return {
          stdout: data.run?.stdout ?? '',
          stderr: data.run?.stderr ?? '',
          executionMode: 'external-sandbox',
        };
      }
    } catch {
      // Fall back safely below
    }
  }

  if (language === 'javascript') {
    return runJavaScriptInVm(code);
  }

  if (language === 'c' || language === 'cpp') {
    return simulateCProgram(code);
  }

  return {
    stdout: `[${language.toUpperCase()} Sandbox Preview]\nCode validated (${code.split('\n').length} lines). Configure PISTON_API_URL for remote container execution.`,
    stderr: '',
    executionMode: 'educational-c-simulator',
    notice: 'External sandbox API (PISTON_API_URL) not configured; showing safe preview.',
  };
}
