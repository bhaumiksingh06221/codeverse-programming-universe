import { CheckCircle2, Clock, Cpu, XCircle } from 'lucide-react';

export interface TestResultItem {
  name: string;
  passed: boolean;
  expected: string;
  actual: string;
}

export function OutputTerminal({
  output,
  stderr,
  notice,
  durationMs,
  exitCode,
  executionMode,
  testResults,
  allTestsPassed,
}: {
  output: string;
  stderr: string;
  notice: string;
  durationMs: number | null;
  exitCode: number | null;
  executionMode: string;
  testResults?: TestResultItem[];
  allTestsPassed?: boolean;
}) {
  return (
    <div className="border-t-2 border-indigo-400/25 bg-cosmic-950 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-pixel text-[10px] uppercase tracking-wider text-slate-400">
          Console Output
        </span>

        <div className="flex flex-wrap items-center gap-2 font-pixel text-[10px]">
          {executionMode && (
            <span className="inline-flex items-center gap-1 rounded bg-cosmic-800 px-2 py-0.5 text-cyan-300 border border-indigo-400/30">
              <Cpu className="w-3 h-3" /> {executionMode}
            </span>
          )}
          {durationMs !== null && (
            <span className="inline-flex items-center gap-1 rounded bg-cosmic-800 px-2 py-0.5 text-slate-300 border border-indigo-400/20">
              <Clock className="w-3 h-3 text-amber-300" /> {durationMs}ms
            </span>
          )}
          {exitCode !== null && (
            <span
              className={`rounded px-2 py-0.5 border ${
                exitCode === 0
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                  : 'bg-rose-500/15 text-rose-300 border-rose-400/30'
              }`}
            >
              EXIT {exitCode}
            </span>
          )}
        </div>
      </div>

      {stderr ? (
        <pre className="font-mono text-xs text-rose-400 whitespace-pre-wrap rounded-lg bg-rose-950/30 border border-rose-500/30 p-3">
          {stderr}
        </pre>
      ) : (
        <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap rounded-lg bg-cosmic-900/70 border border-indigo-400/15 p-3">
          {output || 'Press "Run Code" (or Ctrl+Enter) to execute your code in the sandbox.'}
        </pre>
      )}

      {testResults && testResults.length > 0 && (
        <div
          className={`rounded-xl border-2 p-3 space-y-2 ${
            allTestsPassed
              ? 'border-emerald-400/60 bg-emerald-500/10'
              : 'border-amber-400/50 bg-amber-500/10'
          }`}
        >
          <div className="flex items-center gap-2 font-pixel text-[11px]">
            {allTestsPassed ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">OUTPUT VERIFIED! MATCHES EXPECTED RESULT</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-amber-300" />
                <span className="text-amber-300">OUTPUT MISMATCH — CHECK EXPECTED RESULT</span>
              </>
            )}
          </div>
          {!allTestsPassed && testResults[0] && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="rounded bg-cosmic-950 p-2 border border-indigo-400/20">
                <div className="text-slate-400 mb-0.5">Expected:</div>
                <div className="text-cyan-300 whitespace-pre-wrap">{testResults[0].expected}</div>
              </div>
              <div className="rounded bg-cosmic-950 p-2 border border-indigo-400/20">
                <div className="text-slate-400 mb-0.5">Actual:</div>
                <div className="text-rose-300 whitespace-pre-wrap">{testResults[0].actual || '(empty)'}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {notice && <p className="text-[11px] text-amber-300/80">{notice}</p>}
    </div>
  );
}
