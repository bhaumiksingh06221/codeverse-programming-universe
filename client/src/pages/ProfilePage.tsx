import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Eye, EyeOff, Flame, Trophy, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { Achievement, PlayerLevel } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { AVATAR_OPTIONS, MascotBit } from '../components/illustrations/MascotBit';

interface ProfileResponse {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    avatar_id: string;
    total_xp: number;
    streak_days: number;
    is_public_profile: boolean;
    created_at: string;
    level: PlayerLevel;
  };
  stats: {
    completed_lessons: number;
    quizzes_taken: number;
    badges_earned: number;
  };
  achievements: Achievement[];
  quizHistory: Array<{
    id: string;
    quiz_title: string;
    score: number;
    accuracy: number;
    correct_answers: number;
    total_questions: number;
    xp_earned: number;
    passed: number;
    created_at: string;
  }>;
}

export function ProfilePage() {
  const { refreshUser } = useAuth();
  const [data, setData] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = () => {
    apiFetch<ProfileResponse>('/gamification/profile')
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const updateSettings = async (patch: { avatar_id?: string; is_public_profile?: boolean }) => {
    setSaving(true);
    try {
      await apiFetch('/auth/profile', { method: 'PATCH', body: JSON.stringify(patch) });
      loadProfile();
      await refreshUser();
    } finally {
      setSaving(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 text-center font-display text-cyan-300 animate-pulse">
        Loading Explorer Profile...
      </div>
    );
  }

  const { user, stats, achievements, quizHistory } = data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header Card */}
      <div className="game-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <MascotBit avatarId={user.avatar_id} size={86} />
          <div>
            <span className="px-3 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold">
              Lv.{user.level.level} • {user.level.title}
            </span>
            <h1 className="font-display text-3xl font-bold text-white mt-1">{user.username}</h1>
            <p className="text-xs text-slate-400">{user.email} • Role: {user.role}</p>
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => updateSettings({ is_public_profile: !user.is_public_profile })}
          className="game-btn-secondary text-xs"
        >
          {user.is_public_profile ? <Eye className="w-4 h-4 text-emerald-400" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
          {user.is_public_profile ? 'Public Leaderboard: ON' : 'Public Leaderboard: OFF'}
        </button>
      </div>

      {/* Avatar Picker */}
      <div className="game-card p-6">
        <h2 className="font-display text-lg font-bold text-white mb-3">Customize Mascot Avatar</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {AVATAR_OPTIONS.map((av) => (
            <button
              key={av.id}
              type="button"
              disabled={saving}
              onClick={() => updateSettings({ avatar_id: av.id })}
              className={`rounded-2xl border p-3 flex items-center gap-3 transition ${
                user.avatar_id === av.id
                  ? 'border-cyan-400 bg-cyan-500/15'
                  : 'border-indigo-400/20 bg-cosmic-900/70 hover:border-indigo-400/50'
              }`}
            >
              <MascotBit avatarId={av.id} size={42} />
              <span className="text-xs font-semibold text-white">{av.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Learning Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="game-card p-5">
          <div className="text-xs text-amber-300 font-bold flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> Total XP</div>
          <div className="font-display text-2xl font-bold text-white mt-1">{user.total_xp}</div>
        </div>
        <div className="game-card p-5">
          <div className="text-xs text-orange-300 font-bold flex items-center gap-1"><Flame className="w-3.5 h-3.5" /> Streak</div>
          <div className="font-display text-2xl font-bold text-white mt-1">{user.streak_days} Days</div>
        </div>
        <div className="game-card p-5">
          <div className="text-xs text-emerald-300 font-bold flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Lessons</div>
          <div className="font-display text-2xl font-bold text-white mt-1">{stats.completed_lessons}</div>
        </div>
        <div className="game-card p-5">
          <div className="text-xs text-pink-300 font-bold flex items-center gap-1"><Trophy className="w-3.5 h-3.5" /> Badges</div>
          <div className="font-display text-2xl font-bold text-white mt-1">{stats.badges_earned} / {achievements.length}</div>
        </div>
      </div>

      {/* Achievements */}
      <div className="game-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" /> Achievement Badges
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((a) => (
            <div
              key={a.id}
              className={`rounded-2xl border p-4 transition ${
                a.earned
                  ? 'border-amber-400/50 bg-gradient-to-br from-amber-500/15 to-cosmic-900'
                  : 'border-indigo-400/15 bg-cosmic-900/50 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span className={a.earned ? 'text-amber-300' : 'text-slate-400'}>{a.rarity}</span>
                <span className="text-cyan-300">+{a.xp_bonus} XP</span>
              </div>
              <div className="font-display font-bold text-white">{a.title}</div>
              <p className="text-xs text-slate-300 mt-1">{a.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quiz History */}
      <div className="game-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Recent Quiz History</h2>
        {quizHistory.length === 0 ? (
          <p className="text-sm text-slate-400">No quizzes attempted yet. Enter a world and take your first quest!</p>
        ) : (
          <div className="divide-y divide-indigo-400/15">
            {quizHistory.map((q) => (
              <div key={q.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <div className="font-semibold text-white">{q.quiz_title}</div>
                  <div className="text-xs text-slate-400">
                    {q.correct_answers}/{q.total_questions} correct • {new Date(q.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className={q.passed ? 'text-emerald-400' : 'text-rose-400'}>{q.accuracy}%</span>
                  <span className="text-amber-300">+{q.xp_earned} XP</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
