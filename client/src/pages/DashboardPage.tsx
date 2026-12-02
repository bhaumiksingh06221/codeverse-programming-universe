import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Flame, Play, Sparkles, Trophy, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { Achievement, Course, PlayerLevel } from '../lib/types';
import { MascotBit } from '../components/illustrations/MascotBit';

interface DashboardResponse {
  user: {
    id: string;
    username: string;
    avatar_id: string;
    total_xp: number;
    streak_days: number;
    level: PlayerLevel;
  };
  stats: {
    completed_lessons: number;
    active_courses: number;
    overall_progress_percent: number;
    c_completed: number;
    c_total: number;
  };
  dailyMission: {
    title: string;
    xpReward: number;
    lessonId: string;
  };
  continueLesson: {
    id: string;
    title: string;
    module_title: string;
    order_index: number;
  };
  recentAchievements: Achievement[];
  recommendedCourses: Course[];
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<DashboardResponse>('/gamification/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="game-card p-10 text-center text-cyan-300 animate-pulse font-display text-lg">
          Loading your Command Center...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="game-card p-8 text-center text-rose-300">{error || 'Unable to load dashboard'}</div>
      </div>
    );
  }

  const { user, stats, dailyMission, continueLesson, recentAchievements, recommendedCourses } = data;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Welcome Banner */}
      <div className="game-card p-6 sm:p-8 bg-gradient-to-r from-cosmic-800 via-cosmic-700/70 to-cosmic-800 border-cyan-400/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <MascotBit avatarId={user.avatar_id} size={78} />
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 border border-cyan-400/30 px-3 py-0.5 text-xs font-bold text-cyan-300 mb-1.5">
                Lv.{user.level.level} • {user.level.title}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Welcome back, {user.username}!
              </h1>
              <p className="text-sm text-slate-300 mt-1">
                {user.level.nextXp
                  ? `${user.level.nextXp - user.total_xp} XP to reach the next rank`
                  : 'You have reached the highest rank in CODEVERSE!'}
              </p>
            </div>
          </div>

          <Link to={`/lessons/${continueLesson.id}`} className="game-btn-primary shrink-0">
            <Play className="w-5 h-5 fill-white" />
            Continue Learning
          </Link>
        </div>

        {/* XP Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1.5">
            <span>Rank Progress</span>
            <span className="text-amber-300">
              {user.total_xp} {user.level.nextXp ? `/ ${user.level.nextXp}` : ''} XP
            </span>
          </div>
          <div className="h-3.5 w-full rounded-full bg-cosmic-950/90 p-0.5 overflow-hidden border border-indigo-400/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-pink-500 transition-all duration-500"
              style={{ width: `${user.level.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="game-card p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-amber-300">
            <Zap className="w-4 h-4" /> Total XP
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{user.total_xp}</div>
        </div>
        <div className="game-card p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-orange-300">
            <Flame className="w-4 h-4" /> Streak
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{user.streak_days} Days</div>
        </div>
        <div className="game-card p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-300">
            <CheckCircle2 className="w-4 h-4" /> Completed Lessons
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{stats.completed_lessons}</div>
        </div>
        <div className="game-card p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-cyan-300">
            <BookOpen className="w-4 h-4" /> C World Progress
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">{stats.overall_progress_percent}%</div>
        </div>
      </div>

      {/* Daily Mission + Continue Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="game-card p-6 border-amber-400/30 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="w-4 h-4" /> Daily Learning Mission
            </div>
            <h2 className="font-display text-xl font-bold text-white mt-2">{dailyMission.title}</h2>
            <p className="text-sm text-slate-300 mt-1">
              Complete today&apos;s mission to protect your streak and earn +{dailyMission.xpReward} XP!
            </p>
          </div>
          <div className="mt-5">
            <Link to={`/lessons/${dailyMission.lessonId}`} className="game-btn-gold text-sm">
              Launch Mission <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="game-card p-6 border-purple-400/30 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pink-300">
              <Trophy className="w-4 h-4" /> Recent Achievements
            </div>
            {recentAchievements.length > 0 ? (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {recentAchievements.map((ach) => (
                  <div key={ach.id} className="rounded-2xl bg-cosmic-900/80 border border-purple-400/25 p-3">
                    <div className="font-display font-bold text-sm text-amber-300">{ach.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{ach.rarity} • +{ach.xp_bonus} XP</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400 mt-3">
                Complete your first lesson or pass a quiz to unlock your first achievement badge!
              </p>
            )}
          </div>
          <div className="mt-4">
            <Link to="/profile" className="text-xs font-semibold text-cyan-300 hover:underline">
              View All Badges →
            </Link>
          </div>
        </div>
      </div>

      {/* Recommended Worlds */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-bold text-white">Recommended Worlds</h2>
          <Link to="/worlds" className="text-sm font-semibold text-cyan-300 hover:underline flex items-center gap-1">
            <Compass className="w-4 h-4" /> Explore All 18 Worlds
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommendedCourses.map((c) => (
            <Link
              key={c.id}
              to={`/worlds/${c.slug}`}
              className="game-card p-5 hover:border-cyan-400/50 hover:-translate-y-1 transition-all"
            >
              <span
                className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                style={{ backgroundColor: `${c.accent_color}22`, color: c.accent_color }}
              >
                {c.difficulty}
              </span>
              <h3 className="font-display text-lg font-bold text-white mt-3">{c.title}</h3>
              <p className="text-xs text-pink-300 mt-0.5">{c.world_name}</p>
              <div className="mt-4 text-xs font-semibold text-cyan-300 flex items-center justify-between">
                <span>{c.is_fully_populated ? 'Full Course Live' : 'Preview World'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
