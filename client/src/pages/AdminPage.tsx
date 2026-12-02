import { useEffect, useState } from 'react';
import { BarChart3, BookPlus, Check, Layers, Shield, Users } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface AdminAnalytics {
  metrics: {
    totalStudents: number;
    totalCourses: number;
    totalLessons: number;
    totalQuizAttempts: number;
    avgAccuracy: number;
  };
  courses: Array<{
    id: string;
    slug: string;
    title: string;
    world_name: string;
    category: string;
    difficulty: string;
    is_published: number;
    is_fully_populated: number;
  }>;
  recentStudents: Array<{
    id: string;
    username: string;
    email: string;
    total_xp: number;
    streak_days: number;
  }>;
}

export function AdminPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');

  // Quick Add Module Form
  const [modCourseId, setModCourseId] = useState('course-python');
  const [modTitle, setModTitle] = useState('');
  const [modDesc, setModDesc] = useState('');

  const loadAnalytics = () => {
    apiFetch<AdminAnalytics>('/admin/analytics')
      .then(setData)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const togglePublish = async (courseId: string, current: number) => {
    await apiFetch(`/admin/courses/${courseId}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ is_published: !current }),
    });
    setStatusMsg('Updated course publish status.');
    loadAnalytics();
  };

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg('');
    await apiFetch('/admin/modules', {
      method: 'POST',
      body: JSON.stringify({
        course_id: modCourseId,
        title: modTitle,
        description: modDesc,
        xp_reward: 100,
      }),
    });
    setModTitle('');
    setModDesc('');
    setStatusMsg('New programming module added!');
    loadAnalytics();
  };

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 text-center font-display text-cyan-300 animate-pulse">
        Loading Admin Studio...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-pink-300">
          <Shield className="w-4 h-4" /> Administrator & Instructor Studio
        </div>
        <h1 className="font-display text-3xl font-bold text-white mt-1">Content & Analytics Dashboard</h1>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4" /> {statusMsg}
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {[
          { label: 'Students', val: data.metrics.totalStudents, icon: Users },
          { label: 'Worlds', val: data.metrics.totalCourses, icon: Layers },
          { label: 'Lessons', val: data.metrics.totalLessons, icon: BookPlus },
          { label: 'Quiz Runs', val: data.metrics.totalQuizAttempts, icon: BarChart3 },
          { label: 'Avg Accuracy', val: `${data.metrics.avgAccuracy}%`, icon: Check },
        ].map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="game-card p-4">
              <div className="text-xs text-cyan-300 font-bold flex items-center gap-1.5">
                <Icon className="w-3.5 h-3.5" /> {m.label}
              </div>
              <div className="font-display text-2xl font-bold text-white mt-1">{m.val}</div>
            </div>
          );
        })}
      </div>

      {/* Add Module Form */}
      <form onSubmit={handleCreateModule} className="game-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Add Module to Any World</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select
            value={modCourseId}
            onChange={(e) => setModCourseId(e.target.value)}
            className="rounded-xl border border-indigo-400/30 bg-cosmic-900 px-3.5 py-2.5 text-sm text-white"
          >
            {data.courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={modTitle}
            onChange={(e) => setModTitle(e.target.value)}
            placeholder="Module Title (e.g. Python Lists)"
            className="rounded-xl border border-indigo-400/30 bg-cosmic-900 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="text"
            required
            value={modDesc}
            onChange={(e) => setModDesc(e.target.value)}
            placeholder="Short module description"
            className="rounded-xl border border-indigo-400/30 bg-cosmic-900 px-3.5 py-2.5 text-sm text-white"
          />
        </div>
        <button type="submit" className="game-btn-primary text-xs">
          <BookPlus className="w-4 h-4" /> Create Module
        </button>
      </form>

      {/* Course Publish Controls */}
      <div className="game-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Manage 18 Programming Worlds</h2>
        <div className="divide-y divide-indigo-400/15 max-h-96 overflow-y-auto">
          {data.courses.map((c) => (
            <div key={c.id} className="py-3 flex items-center justify-between gap-4 text-sm">
              <div>
                <span className="font-bold text-white">{c.title}</span>{' '}
                <span className="text-xs text-slate-400">({c.category})</span>
              </div>
              <button
                type="button"
                onClick={() => togglePublish(c.id, c.is_published)}
                className={`px-3 py-1 rounded-xl text-xs font-bold ${
                  c.is_published
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                }`}
              >
                {c.is_published ? 'Published' : 'Unpublished'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Student Progress Monitor */}
      <div className="game-card p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">Top Student Progress</h2>
        <div className="divide-y divide-indigo-400/15">
          {data.recentStudents.map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between text-sm">
              <div>
                <div className="font-semibold text-white">{s.username}</div>
                <div className="text-xs text-slate-400">{s.email}</div>
              </div>
              <div className="text-xs font-bold text-amber-300">
                {s.total_xp} XP • {s.streak_days}d streak
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
