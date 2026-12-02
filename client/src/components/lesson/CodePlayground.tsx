import { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Check, Copy, Play, RotateCcw, Terminal } from 'lucide-react';
import { apiFetch } from '../../lib/api';

export function CodePlayground({
  initialCode,
  defaultLanguage = 'c',
}: {
  initialCode: string;
  defaultLanguage?: string;
}) {
  const [language, setLanguage] = useState(defaultLanguage);
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState('');
  const [stderr, setStderr] = useState('');
  const [notice, setNotice] = useState('');
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRun = async () => {
    setRunning(true);
    setStderr('');
    setNotice('');
    try {
      const res = await apiFetch<{ stdout: string; stderr: string; notice?: string }>('/tools/sandbox/run', {
        method: 'POST',
        body: JSON.stringify({ language, code }),
      });
      setOutput(res.stdout);
      setStderr(res.stderr);
      if (res.notice) setNotice(res.notice);
    } catch (err) {
      setStderr(err instanceof Error ? err.message : 'Sandbox error');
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
    <div className="game-card overflow-hidden border-indigo-400/30">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-400/20 bg-cosmic-900 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-bold text-cyan-300 flex items-center gap-1.5">
            <Terminal className="w-4 h-4" /> Interactive Sandbox
          </span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select programming language"
            className="rounded-lg bg-cosmic-800 border border-indigo-400/30 px-2.5 py-1 text-xs font-semibold text-white focus:outline-none"
          >
            <option value="c">C</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-xl bg-cosmic-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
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
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-cosmic-800 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" />
            {running ? 'Running...' : 'Run Code'}
          </button>
        </div>
      </div>

      <div className="h-[260px] bg-[#1e1e1e]">
        <Editor
          height="100%"
          language={language === 'c' || language === 'cpp' ? 'cpp' : language}
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val ?? '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: 'JetBrains Mono, monospace',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 12 },
          }}
        />
      </div>

      {/* Output Console */}
      <div className="border-t border-indigo-400/20 bg-cosmic-950 p-4">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Console Output</div>
        {stderr ? (
          <pre className="font-mono text-xs text-rose-400 whitespace-pre-wrap">{stderr}</pre>
        ) : (
          <pre className="font-mono text-xs text-emerald-300 whitespace-pre-wrap">
            {output || 'Click "Run Code" to execute your program in the sandbox.'}
          </pre>
        )}
        {notice && <p className="mt-2 text-[11px] text-amber-300/80">{notice}</p>}
      </div>
    </div>
  );
}
