import type { SandboxResult } from './types.js';

export async function runInPiston(
  pistonUrl: string,
  language: string,
  code: string,
  stdin = ''
): Promise<SandboxResult | null> {
  try {
    const langMap: Record<string, { language: string; version: string }> = {
      c: { language: 'c', version: '10.2.0' },
      cpp: { language: 'c++', version: '10.2.0' },
      python: { language: 'python', version: '3.10.0' },
      javascript: { language: 'javascript', version: '18.15.0' },
    };
    const target = langMap[language] ?? { language, version: '*' };
    const start = performance.now();

    const resp = await fetch(`${pistonUrl.replace(/\/$/, '')}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: target.language,
        version: target.version,
        files: [{ content: code }],
        stdin,
        run_timeout: 3000,
      }),
    });

    if (!resp.ok) return null;
    const data = (await resp.json()) as { run?: { stdout?: string; stderr?: string; code?: number } };
    const durationMs = Math.max(1, Math.round(performance.now() - start));

    return {
      stdout: data.run?.stdout ?? '',
      stderr: data.run?.stderr ?? '',
      exitCode: data.run?.code ?? 0,
      durationMs,
      executionMode: 'external-sandbox',
    };
  } catch {
    return null;
  }
}
