import { useState } from 'react';
import { Code2, Sparkles } from 'lucide-react';
import { SANDBOX_TEMPLATES, type SandboxTemplate } from '../data/sandboxTemplates';
import { CodePlayground } from '../components/lesson/CodePlayground';

export function PlaygroundPage() {
  const [active, setActive] = useState<SandboxTemplate>(SANDBOX_TEMPLATES[0]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <span className="pixel-tag text-cyan-300 mb-2">
          <Sparkles className="w-3.5 h-3.5" /> FREE SANDBOX ARENA
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white flex items-center gap-3">
          <Code2 className="w-8 h-8 text-amber-300" /> CODEVERSE Playground
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Experiment freely with C, JavaScript, Python, and C++ using custom stdin and instant execution timing.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SANDBOX_TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => setActive(tpl)}
            className={`px-3.5 py-2 rounded-lg border-2 font-pixel text-[10px] uppercase transition ${
              active.id === tpl.id
                ? 'border-amber-200 bg-amber-300 text-slate-950 shadow-[2px_2px_0px_#040611]'
                : 'border-indigo-400/30 bg-cosmic-900 text-slate-300 hover:border-cyan-300'
            }`}
          >
            {tpl.title}
          </button>
        ))}
      </div>

      <CodePlayground key={active.id} initialCode={active.code} defaultLanguage={active.language} />
    </div>
  );
}
