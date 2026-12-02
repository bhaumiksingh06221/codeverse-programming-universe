import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Flag, Lock, Play, Sparkles, Trophy, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { Course } from '../lib/types';
import { MascotBit } from '../components/illustrations/MascotBit';
import { useAuth } from '../contexts/AuthContext';

interface ModuleNode {
  id: string;
  title: string;
  description: string;
  order_index: number;
  xp_reward: number;
  status: 'completed' | 'current' | 'locked';
  lessons: Array<{ id: string; title: string; xp_reward: number; completed: boolean }>;
}

export function CourseMapPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<ModuleNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    apiFetch<{ course: Course; modules: ModuleNode[] }>(`/courses/${slug}`)
      .then((res) => {
        setCourse(res.course);
        setModules(res.modules);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'World not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-cyan-300 font-pixel text-sm animate-pulse">
        LOADING WORLD MAP...
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="game-card p-8">
          <h2 className="font-display text-2xl font-bold text-rose-400">World Not Found</h2>
          <p className="mt-2 text-slate-300">{error}</p>
          <Link to="/worlds" className="game-btn-secondary mt-6">
            Back to Worlds
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <Link to="/worlds" className="inline-flex items-center gap-2 font-pixel text-xs text-cyan-300 hover:underline">
        <ArrowLeft className="w-4 h-4" /> BACK TO OVERWORLD
      </Link>

      {/* Retro World Banner */}
      <div
        className="pixel-panel p-7 sm:p-9 bg-gradient-to-r from-cosmic-900 via-cosmic-800 to-cosmic-900"
        style={{ borderColor: `${course.accent_color}88` }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 font-pixel text-[10px] uppercase text-pink-300">
              <span>{course.category}</span> • <span>{course.difficulty}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">{course.world_name}</h1>
            <p className="mt-2 text-slate-300 max-w-2xl text-sm sm:text-base">{course.description}</p>
          </div>
          {modules[0]?.lessons[0] && (
            <Link to={`/lessons/${modules[0].lessons[0].id}`} className="game-btn-primary shrink-0">
              <Play className="w-4 h-4 fill-slate-950" /> Start Level 1
            </Link>
          )}
        </div>
      </div>

      {/* Winding 15-Stage RPG Trail */}
      {modules.length > 0 ? (
        <div className="relative space-y-5 pl-4 sm:pl-8 before:absolute before:left-8 sm:before:left-12 before:top-6 before:bottom-6 before:w-1.5 before:border-l-4 before:border-dashed before:border-cyan-400/50">
          {modules.map((mod) => {
            const firstLesson = mod.lessons[0];
            const isCompleted = mod.status === 'completed';
            const isCurrent = mod.status === 'current';
            const isLocked = mod.status === 'locked';

            return (
              <div key={mod.id} className="relative flex items-start gap-5 sm:gap-7">
                {/* Pixel Node */}
                <div
                  className={`relative z-10 flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl border-2 font-pixel text-sm shadow-[3px_3px_0px_#040611] ${
                    isCompleted
                      ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                      : isCurrent
                      ? 'bg-amber-300 border-white text-slate-950 ring-4 ring-amber-400/30'
                      : 'bg-cosmic-900 border-slate-600 text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <Flag className="w-5 h-5" />
                  ) : isLocked ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    mod.order_index
                  )}
                </div>

                {/* Stage Card */}
                <div
                  className={`game-card flex-1 p-5 sm:p-6 transition ${
                    isCurrent
                      ? 'border-amber-300 bg-cosmic-800'
                      : isCompleted
                      ? 'border-emerald-400/60'
                      : 'opacity-80 border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 font-pixel text-[10px]">
                        <span className={isCompleted ? 'text-emerald-300' : isCurrent ? 'text-amber-300' : 'text-slate-500'}>
                          STAGE {String(mod.order_index).padStart(2, '0')}
                        </span>
                        <span className="text-amber-300 inline-flex items-center gap-1">
                          <Zap className="w-3 h-3" /> +{mod.xp_reward} XP
                        </span>
                        {isCurrent && (
                          <span className="inline-flex items-center gap-1 text-cyan-300">
                            <MascotBit avatarId={user?.avatar_id || 'bit-astro'} size={18} /> CURRENT QUEST
                          </span>
                        )}
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" /> CLEARED
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-bold text-white">{mod.title}</h2>
                      <p className="text-sm text-slate-300">{mod.description}</p>
                    </div>

                    {firstLesson && (
                      <Link
                        to={`/lessons/${firstLesson.id}`}
                        className={isLocked ? 'game-btn-secondary !py-2 !px-4 !text-[10px]' : 'game-btn-primary !py-2.5 !px-5 !text-xs shrink-0'}
                      >
                        {isCompleted ? 'Replay' : isLocked ? 'Preview' : 'Play Stage'}
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="game-card p-8 text-center space-y-4 border-purple-400/40">
          <Sparkles className="w-10 h-10 text-amber-400 mx-auto" />
          <h2 className="font-display text-2xl font-bold text-white">{course.title} Portal Curriculum Coming Soon</h2>
          <p className="text-slate-300 max-w-lg mx-auto text-sm">
            Our complete 15-stage <strong className="text-cyan-300">C World</strong> flagship campaign is live right now. Admins can also add modules to {course.title} from the Admin Studio!
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/worlds/c-programming" className="game-btn-primary !text-xs">
              <Trophy className="w-4 h-4" /> Play C World (15 Stages)
            </Link>
            <Link to="/worlds" className="game-btn-secondary !text-xs">
              Browse Overworld
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
