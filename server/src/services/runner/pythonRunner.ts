import type { SandboxResult } from './types.js';

function evalSimpleExpr(expr: string, vars: Record<string, string | number>): string | number {
  const trimmed = expr.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1);
  }
  if (trimmed.startsWith('f"') || trimmed.startsWith("f'")) {
    const inner = trimmed.slice(2, -1);
    return inner.replace(/\{([^}]+)\}/g, (_, key) => String(evalSimpleExpr(key, vars)));
  }
  if (vars[trimmed] !== undefined) return vars[trimmed];
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);

  const lenMatch = trimmed.match(/^len\(([^)]+)\)$/);
  if (lenMatch) {
    const val = String(evalSimpleExpr(lenMatch[1], vars));
    return val.length;
  }

  const arith = trimmed.match(/^([a-zA-Z_]\w*|\d+(?:\.\d+)?)\s*([+\-*/%])\s*([a-zA-Z_]\w*|\d+(?:\.\d+)?)$/);
  if (arith) {
    const left = vars[arith[1]] !== undefined ? Number(vars[arith[1]]) : Number(arith[1]);
    const right = vars[arith[3]] !== undefined ? Number(vars[arith[3]]) : Number(arith[3]);
    if (!Number.isNaN(left) && !Number.isNaN(right)) {
      switch (arith[2]) {
        case '+': return left + right;
        case '-': return left - right;
        case '*': return left * right;
        case '/': return right !== 0 ? Number((left / right).toFixed(4)) : 'ZeroDivisionError';
        case '%': return right !== 0 ? left % right : 'ZeroDivisionError';
      }
    }
  }
  return trimmed;
}

/**
 * Safe educational Python simulator when PISTON_API_URL is not configured.
 * Supports variables, f-strings, print(), input(), and simple range() for-loops.
 */
export function simulatePythonProgram(code: string, stdin = ''): SandboxResult {
  const start = performance.now();
  const vars: Record<string, string | number> = {};
  const output: string[] = [];
  const stdinLines = stdin.split(/\r?\n/);
  let stdinIdx = 0;

  const lines = code.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;

    // Simple for-loop: for i in range(start, end):
    const forMatch = line.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\(([^)]+)\)\s*:$/);
    if (forMatch) {
      const loopVar = forMatch[1];
      const args = forMatch[2].split(',').map((a) => Number(evalSimpleExpr(a, vars)));
      const rangeStart = args.length >= 2 ? args[0] : 0;
      const rangeEnd = args.length >= 2 ? args[1] : args[0];
      const bodyLines: string[] = [];
      let j = i + 1;
      while (j < lines.length && (/^\s+/.test(lines[j]) || lines[j].trim() === '')) {
        if (lines[j].trim()) bodyLines.push(lines[j].trim());
        j++;
      }
      i = j - 1;
      const limit = Math.min(rangeEnd, rangeStart + 50);
      for (let k = rangeStart; k < limit; k++) {
        vars[loopVar] = k;
        for (const b of bodyLines) {
          const p = b.match(/^print\((.*)\)$/);
          if (p) {
            const parts = p[1].split(',').map((x) => String(evalSimpleExpr(x, vars)));
            output.push(parts.join(' '));
          }
        }
      }
      continue;
    }

    // input() assignment
    const inputAssign = line.match(/^([a-zA-Z_]\w*)\s*=\s*input\(.*\)$/);
    if (inputAssign) {
      vars[inputAssign[1]] = stdinLines[stdinIdx++] ?? '';
      continue;
    }

    // Variable assignment
    const assign = line.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)$/);
    if (assign && !line.startsWith('print(')) {
      vars[assign[1]] = evalSimpleExpr(assign[2], vars);
      continue;
    }

    // print(...)
    const printMatch = line.match(/^print\((.*)\)$/);
    if (printMatch) {
      const args = printMatch[1].trim()
        ? printMatch[1].split(',').map((a) => String(evalSimpleExpr(a, vars)))
        : [''];
      output.push(args.join(' '));
    }
  }

  const durationMs = Math.max(1, Math.round(performance.now() - start));
  return {
    stdout: output.join('\n') || '(Python script finished with exit code 0)',
    stderr: '',
    exitCode: 0,
    durationMs,
    executionMode: 'educational-python-simulator',
    notice: 'Running in safe educational Python simulator. Set PISTON_API_URL for full CPython container execution.',
  };
}
