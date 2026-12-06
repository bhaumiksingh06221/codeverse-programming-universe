import { CheckCircle2, Sparkles, X } from 'lucide-react';
import type { ProjectCardItem } from './ProjectCard';

export function ProjectModal({
  project,
  onClose,
  onLaunch,
}: {
  project: ProjectCardItem | null;
  onClose: () => void;
  onLaunch: () => void;
}) {
  if (!project) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="pixel-panel max-w-lg w-full p-6 bg-cosmic-900 border-cyan-400/60 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="pixel-tag text-cyan-300">
              {project.language.toUpperCase()} • {project.difficulty}
            </span>
            <h2 className="font-display text-2xl font-bold text-white mt-1">{project.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-cosmic-800 text-slate-300" aria-label="Close modal">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-300">{project.description}</p>
        <div className="space-y-2">
          <div className="font-pixel text-[10px] text-amber-300">MISSION CHECKLIST</div>
          {project.steps.map((s, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-slate-200 bg-cosmic-950 p-2.5 rounded-lg border border-indigo-400/20">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{s}</span>
            </div>
          ))}
        </div>
        <button type="button" onClick={onLaunch} className="game-btn-gold w-full !text-xs">
          <Sparkles className="w-4 h-4" /> Launch in Builds IDE
        </button>
      </div>
    </div>
  );
}
