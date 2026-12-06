import type { SandboxResult } from './types.js';

function evalCExpr(expr: string, vars: Record<string, string | number>): string | number {
  const t = expr.trim();
  if (vars[t] !== undefined) return vars[t];
  if (/^-?\d+(?:\.\d+)?$/.test(t)) return Number(t);

  const arith = t.match(/^([a-zA-Z_]\w*|\d+(?:\.\d+)?)\s*([+\-*/%])\s*([a-zA-Z_]\w*|\d+(?:\.\d+)?)$/);
  if (arith) {
    const left = vars[arith[1]] !== undefined ? Number(vars[arith[1]]) : Number(arith[1]);
    const right = vars[arith[3]] !== undefined ? Number(vars[arith[3]]) : Number(arith[3]);
    if (!Number.isNaN(left) && !Number.isNaN(right)) {
      switch (arith[2]) {
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return right !== 0 ? Math.trunc(left / right) : 'ERR_DIV_ZERO';
        case '%': return right !== 0 ? left % right : 'ERR_DIV_ZERO';
      }
    }
  }

  const strlenMatch = t.match(/^strlen\(([^)]+)\)$/);
  if (strlenMatch) {
    const arg = strlenMatch[1].trim().replace(/^"|"$/g, '');
    const resolved = vars[arg] !== undefined ? String(vars[arg]) : arg;
    return resolved.length;
  }

  return t.replace(/^"|"$/g, '');
}

function formatPrintf(fmt: string, rawArgs: string[], vars: Record<string, string | number>): string {
  let text = fmt.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/%%/g, '%');
  let argIdx = 0;

  return text.replace(/%(\.\d+)?(?:zu|ld|lu|u|d|i|f|lf|c|s)/g, (_full, prec) => {
    const expr = rawArgs[argIdx++];
    if (!expr) return '?';
    const val = evalCExpr(expr, vars);
    if (prec && typeof val === 'number') {
      const digits = Number(prec.slice(1));
      return val.toFixed(digits);
    }
    return String(val);
  });
}

/**
 * Educational C/C++ simulator for safe, zero-host-execution learning when no external
 * container sandbox (e.g., PISTON_API_URL) is configured.
 */
export function simulateCProgram(code: string, stdin = ''): SandboxResult {
  const start = performance.now();

  if (!code.includes('main')) {
    return {
      stdout: '',
      stderr: 'Compilation error: undefined reference to `main`',
      exitCode: 1,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      executionMode: 'educational-c-simulator',
    };
  }

  // Check balanced curly braces
  const openBraces = (code.match(/\{/g) || []).length;
  const closeBraces = (code.match(/\}/g) || []).length;
  if (openBraces !== closeBraces) {
    return {
      stdout: '',
      stderr: `Compilation error: unmatched '{' or '}' (${openBraces} opening vs ${closeBraces} closing)`,
      exitCode: 1,
      durationMs: Math.max(1, Math.round(performance.now() - start)),
      executionMode: 'educational-c-simulator',
    };
  }

  // Detect common missing semicolon on printf/return lines
  const lines = code.split(/\r?\n/);
  for (let idx = 0; idx < lines.length; idx++) {
    const trimmed = lines[idx].trim();
    if ((trimmed.startsWith('printf(') || trimmed.startsWith('return ')) && !trimmed.endsWith(';') && !trimmed.endsWith('{')) {
      return {
        stdout: '',
        stderr: `Compilation error on line ${idx + 1}: expected ';' before end of statement`,
        exitCode: 1,
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        executionMode: 'educational-c-simulator',
      };
    }
  }

  const vars: Record<string, string | number> = {};
  const stdinTokens = stdin.trim() ? stdin.trim().split(/\s+/) : [];
  let stdinIdx = 0;

  // Extract variable declarations
  for (const m of code.matchAll(/\bint\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+)\s*;/g)) {
    vars[m[1]] = Number(m[2]);
  }
  for (const m of code.matchAll(/\b(?:float|double)\s+([a-zA-Z_]\w*)\s*=\s*(-?\d+(?:\.\d+)?)f?\s*;/g)) {
    vars[m[1]] = Number(m[2]);
  }
  for (const m of code.matchAll(/\bchar\s+([a-zA-Z_]\w*)\s*=\s*'([^'])'\s*;/g)) {
    vars[m[1]] = m[2];
  }
  for (const m of code.matchAll(/\bchar\s+([a-zA-Z_]\w*)\s*\[\s*\d*\s*\]\s*=\s*"([^"]*)"\s*;/g)) {
    vars[m[1]] = m[2];
  }

  // Support simple scanf("%d", &x)
  for (const m of code.matchAll(/scanf\s*\(\s*"[^"]*"\s*,\s*&?([a-zA-Z_]\w*)\s*\)\s*;/g)) {
    const token = stdinTokens[stdinIdx++];
    if (token !== undefined) {
      vars[m[1]] = /^-?\d+(\.\d+)?$/.test(token) ? Number(token) : token;
    }
  }

  const outputLines: string[] = [];

  // Support simple for-loop with single printf inside
  const forLoopRegex =
    /for\s*\(\s*(?:int\s+)?([a-zA-Z_]\w*)\s*=\s*(-?\d+)\s*;\s*\1\s*(<=|<)\s*(-?\d+)\s*;\s*\1(\+\+|\s*\+=\s*\d+)\s*\)\s*\{([^}]*)\}/g;
  let codeWithoutFor = code;
  for (const loop of code.matchAll(forLoopRegex)) {
    const varName = loop[1];
    const startVal = Number(loop[2]);
    const op = loop[3];
    const endVal = Number(loop[4]);
    const step = loop[5].includes('+=') ? Number(loop[5].replace('+=', '').trim()) : 1;
    const body = loop[6];

    const maxBound = op === '<=' ? endVal : endVal - 1;
    for (let k = startVal; k <= maxBound && k <= startVal + 50; k += step) {
      vars[varName] = k;
      for (const pm of body.matchAll(/printf\s*\(\s*"((?:[^"\\]|\\.)*)"(?:\s*,\s*([^)]+))?\s*\)\s*;/g)) {
        const rawArgs = pm[2] ? pm[2].split(',').map((s) => s.trim()) : [];
        outputLines.push(formatPrintf(pm[1], rawArgs, vars));
      }
    }
    codeWithoutFor = codeWithoutFor.replace(loop[0], '');
  }

  // Process remaining top-level printf statements
  const printfRegex = /printf\s*\(\s*"((?:[^"\\]|\\.)*)"(?:\s*,\s*([^)]+))?\s*\)\s*;/g;
  for (const match of codeWithoutFor.matchAll(printfRegex)) {
    const rawArgs = match[2] ? match[2].split(',').map((s) => s.trim()) : [];
    outputLines.push(formatPrintf(match[1], rawArgs, vars));
  }

  const combined = outputLines.join('').replace(/\n$/, '');
  const durationMs = Math.max(1, Math.round(performance.now() - start));

  return {
    stdout: combined || '(Program compiled & exited with status 0)',
    stderr: '',
    exitCode: 0,
    durationMs,
    executionMode: 'educational-c-simulator',
    notice:
      'Running in safe browser-server C educational simulator. Configure PISTON_API_URL in server/.env for full remote GCC container execution.',
  };
}
