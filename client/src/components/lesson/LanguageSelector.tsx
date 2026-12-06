import { Terminal } from 'lucide-react';

export function LanguageSelector({
  language,
  fontSize,
  onLanguageChange,
  onFontSizeChange,
}: {
  language: string;
  fontSize: number;
  onLanguageChange: (lang: string) => void;
  onFontSizeChange: (size: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="font-display text-sm font-bold text-cyan-300 flex items-center gap-1.5">
        <Terminal className="w-4 h-4" /> Quest IDE
      </span>
      <select
        value={language}
        onChange={(e) => onLanguageChange(e.target.value)}
        aria-label="Select programming language"
        className="rounded-lg bg-cosmic-800 border-2 border-indigo-400/40 px-2.5 py-1 font-pixel text-[10px] text-white focus:border-cyan-300 focus:outline-none"
      >
        <option value="c">C</option>
        <option value="html">HTML / CSS / JS (Live)</option>
        <option value="javascript">JavaScript</option>
        <option value="python">Python 3</option>
        <option value="cpp">C++</option>
      </select>
      <select
        value={fontSize}
        onChange={(e) => onFontSizeChange(Number(e.target.value))}
        aria-label="Editor font size"
        className="rounded-lg bg-cosmic-800 border border-indigo-400/30 px-2 py-1 font-mono text-[11px] text-slate-300 focus:outline-none"
      >
        <option value={13}>13px</option>
        <option value={14}>14px</option>
        <option value={16}>16px</option>
      </select>
    </div>
  );
}
