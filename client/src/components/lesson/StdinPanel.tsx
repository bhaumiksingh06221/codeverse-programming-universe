import { ChevronDown, ChevronRight, Keyboard } from 'lucide-react';

export function StdinPanel({
  open,
  stdin,
  onToggle,
  onChange,
}: {
  open: boolean;
  stdin: string;
  onToggle: () => void;
  onChange: (val: string) => void;
}) {
  return (
    <div className="border-t border-indigo-400/20 bg-cosmic-900/90">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2 font-pixel text-[10px] text-slate-300 hover:text-cyan-300 transition"
      >
        <span className="inline-flex items-center gap-1.5">
          {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          <Keyboard className="w-3.5 h-3.5 text-cyan-400" />
          CUSTOM INPUT (STDIN)
        </span>
        {stdin.trim() && <span className="text-amber-300">Active</span>}
      </button>

      {open && (
        <div className="px-4 pb-3">
          <textarea
            rows={2}
            value={stdin}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Enter stdin values (one per line or space-separated for scanf / input)..."
            className="w-full rounded-lg border border-indigo-400/30 bg-cosmic-950 p-2.5 font-mono text-xs text-cyan-100 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
