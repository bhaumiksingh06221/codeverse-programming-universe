import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Check, CheckCheck, Copy, Play, RotateCcw } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { LanguageSelector } from './LanguageSelector';
import { StdinPanel } from './StdinPanel';
import { OutputTerminal, type TestResultItem } from './OutputTerminal';

interface SandboxApiResponse {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  executionMode: string;
  notice?: string;
  testResults?: TestResultItem[];
  allTestsPassed?: boolean;
}

export function CodePlayground({
  initialCode,
  defaultLanguage = 'c',
  expectedOutput,
}: {
  initialCode: string;
  defaultLanguage?: string;
  expectedOutput?: string;
}) {
  const [language, setLanguage] = useState(defaultLanguage);
  const [fontSize, setFontSize] = useState(14);
  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState('');
  const [stdinOpen, setStdinOpen] = useState(false);

  const [output, setOutput] = useState('');
  const [stderr, setStderr] = useState('');
  const [notice, setNotice] = useState('');
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [exitCode, setExitCode] = useState<number | null>(null);
  const [executionMode, setExecutionMode] = useState('');
  const [testResults, setTestResults] = useState<TestResultItem[] | undefined>(undefined);
  const [allTestsPassed, setAllTestsPassed] = useState<boolean | undefined>(undefined);

  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCode(initialCode);
    setOutput('');
    setStderr('');
    setTestResults(undefined);
    setAllTestsPassed(undefined);
  }, [initialCode]);

  const executeCode = async (verifyExpected = false) => {
    setRunning(true);
    setStderr('');
    setNotice('');
    setTestResults(undefined);
    setAllTestsPassed(undefined);
    try {
      const res = await apiFetch<SandboxApiResponse>('/tools/sandbox/run', {
        method: 'POST',
        body: JSON.stringify({
          language,
          code,
          stdin: stdin || undefined,
          expectedOutput: verifyExpected ? expectedOutput : undefined,
        }),
      });
      setOutput(res.stdout);
      setStderr(res.stderr);
      setDurationMs(res.durationMs);
      setExitCode(res.exitCode);
      setExecutionMode(res.executionMode);
      setTestResults(res.testResults);
      setAllTestsPassed(res.allTestsPassed);
      if (res.notice) setNotice(res.notice);
    } catch (err) {
      setStderr(err instanceof Error ? err.message : 'Sandbox error');
      setExitCode(1);
    } finally {
      setRunning(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="game-card overflow-hidden border-indigo-400/40"
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          executeCode(false);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-indigo-400/25 bg-cosmic-900 px-4 py-3">
        <LanguageSelector
          language={language}
          fontSize={fontSize}
          onLanguageChange={setLanguage}
          onFontSizeChange={setFontSize}
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg bg-cosmic-800 border border-indigo-400/30 px-2.5 py-1.5 font-pixel text-[10px] text-slate-300 hover:text-white"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(initialCode);
              setOutput('');
              setStderr('');
              setDurationMs(null);
              setExitCode(null);
              setTestResults(undefined);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-cosmic-800 border border-indigo-400/30 px-2.5 py-1.5 font-pixel text-[10px] text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          {expectedOutput && (
            <button
              type="button"
              onClick={() => executeCode(true)}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-cyan-200 bg-cyan-400 px-3 py-1.5 font-pixel text-[10px] font-bold text-slate-950 hover:brightness-110 disabled:opacity-50"
            >
              <CheckCheck className="w-3.5 h-3.5" /> Check Output
            </button>
          )}
          <button
            type="button"
            onClick={() => executeCode(false)}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-emerald-200 bg-emerald-400 px-3.5 py-1.5 font-pixel text-[10px] font-bold text-slate-950 hover:brightness-110 disabled:opacity-50 shadow-[0_3px_0_#065f46]"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" />
            {running ? 'Running...' : 'Run'}
          </button>
        </div>
      </div>

      <div className="h-[280px] bg-[#1e1e1e]">
        <Editor
          height="100%"
          language={language === 'c' || language === 'cpp' ? 'cpp' : language}
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val ?? '')}
          options={{
            minimap: { enabled: false },
            fontSize,
            fontFamily: 'JetBrains Mono, monospace',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12 },
          }}
        />
      </div>

      {language === 'html' ? (
        <div className="border-t-2 border-cyan-400/30 bg-cosmic-950 p-4 space-y-2">
          <div className="font-pixel text-[10px] uppercase tracking-wider text-cyan-300">
            Live Browser Preview (Sandboxed)
          </div>
          <iframe
            title="Live HTML Preview"
            sandbox="allow-scripts"
            srcDoc={code}
            className="w-full h-56 rounded-lg border-2 border-indigo-400/30 bg-white"
          />
        </div>
      ) : (
        <>
          <StdinPanel
            open={stdinOpen}
            stdin={stdin}
            onToggle={() => setStdinOpen(!stdinOpen)}
            onChange={setStdin}
          />

          <OutputTerminal
            output={output}
            stderr={stderr}
            notice={notice}
            durationMs={durationMs}
            exitCode={exitCode}
            executionMode={executionMode}
            testResults={testResults}
            allTestsPassed={allTestsPassed}
          />
        </>
      )}
    </div>
  );
}
