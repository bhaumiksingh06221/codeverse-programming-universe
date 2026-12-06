import { Trash2 } from 'lucide-react';

export interface BuildCardItem {
  id: string;
  user_id: string;
  title: string;
  language: 'c' | 'cpp' | 'javascript' | 'python' | 'html';
  code: string;
  description: string;
  username: string;
}

export function BuildCard({
  build,
  canDelete,
  onLoad,
  onDelete,
}: {
  build: BuildCardItem;
  canDelete: boolean;
  onLoad: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded-xl bg-cosmic-900 border border-indigo-400/25 p-4 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between text-[10px] font-pixel text-cyan-300">
          <span>{build.language.toUpperCase()}</span>
          <span>by {build.username}</span>
        </div>
        <div className="font-display font-bold text-white mt-1">{build.title}</div>
        {build.description && <p className="text-xs text-slate-400 mt-1">{build.description}</p>}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <button type="button" onClick={onLoad} className="game-btn-secondary flex-1 !py-1.5 !text-[10px]">
          Load in Editor
        </button>
        {canDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="p-2 rounded-lg bg-cosmic-800 text-rose-400 hover:bg-rose-500/20"
            aria-label="Delete build"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
