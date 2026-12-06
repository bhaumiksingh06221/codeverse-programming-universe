import { Code2, Zap } from 'lucide-react';

export interface ProjectCardItem {
  id: string;
  slug: string;
  title: string;
  language: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  xp_reward: number;
  steps: string[];
  starter_code: string;
}

export function ProjectCard({
  project,
  onViewSteps,
  onBuildIt,
}: {
  project: ProjectCardItem;
  onViewSteps: () => void;
  onBuildIt: () => void;
}) {
  return (
    <div className="game-card p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="pixel-tag text-cyan-300 bg-cyan-500/15">{project.language.toUpperCase()}</span>
          <span className="pixel-tag text-amber-300 bg-amber-400/10">
            <Zap className="w-3 h-3" /> +{project.xp_reward} XP
          </span>
        </div>
        <h2 className="font-display text-xl font-bold text-white">{project.title}</h2>
        <p className="font-pixel text-[10px] text-pink-300 mt-1">{project.difficulty}</p>
        <p className="mt-3 text-sm text-slate-300 leading-relaxed">{project.description}</p>
      </div>
      <div className="mt-5 flex gap-2">
        <button type="button" onClick={onViewSteps} className="game-btn-secondary flex-1 !py-2 !text-[10px]">
          View Steps
        </button>
        <button type="button" onClick={onBuildIt} className="game-btn-primary flex-1 !py-2 !text-[10px]">
          <Code2 className="w-3.5 h-3.5" /> Build It
        </button>
      </div>
    </div>
  );
}
