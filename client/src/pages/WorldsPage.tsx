import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Layers, Map, Search, Sparkles } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { Course } from '../lib/types';

const CATEGORIES = [
  'All Worlds',
  'Beginner Programming',
  'Web Development',
  'Advanced Programming',
  'Database Programming',
  'Data Science and Scientific Computing',
];

export function WorldsPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All Worlds');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'order' | 'title' | 'difficulty'>('order');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ courses: Course[] }>('/courses')
      .then((res) => setCourses(res.courses))
      .finally(() => setLoading(false));
  }, []);

  const difficultyWeight: Record<string, number> = { Beginner: 1, Intermediate: 2, Advanced: 3 };
  const filtered = courses
    .filter((c) => (selectedCategory === 'All Worlds' ? true : c.category === selectedCategory))
    .filter((c) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.world_name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'difficulty') return (difficultyWeight[a.difficulty] || 0) - (difficultyWeight[b.difficulty] || 0);
      return a.order_index - b.order_index;
    });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      {/* Interactive Retro RPG Overworld Banner */}
      <div className="pixel-panel p-6 sm:p-8 bg-gradient-to-br from-[#0F183F] via-[#172154] to-[#23194D] border-cyan-400/50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <span className="pixel-tag text-amber-300 mb-2">
              <Map className="w-3.5 h-3.5" /> RPG OVERWORLD MAP
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
              18 Programming Worlds
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-2xl">
              Every language is an 8-bit island kingdom. Begin your quest in <strong className="text-cyan-300">C World</strong> (15 live modules) or jump through portals across web, systems, and data science.
            </p>
          </div>

          {/* Mini Pixel Overworld Realm Nodes */}
          <div className="flex flex-wrap items-center gap-2 bg-cosmic-950/90 border-2 border-indigo-400/40 rounded-xl p-3">
            {[
              { label: 'C Citadel', slug: 'c-programming', color: '#38BDF8' },
              { label: 'Python Galaxy', slug: 'python', color: '#34D399' },
              { label: 'JS Universe', slug: 'javascript', color: '#FACC15' },
              { label: 'Rust Frontier', slug: 'rust', color: '#F97316' },
            ].map((node, i) => (
              <Link
                key={node.slug}
                to={`/worlds/${node.slug}`}
                className="flex items-center gap-2 rounded-lg border border-indigo-400/30 bg-cosmic-800 px-3 py-2 font-pixel text-[10px] text-white hover:border-cyan-300 transition"
              >
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: node.color }} />
                <span>{node.label}</span>
                {i < 3 && <span className="text-slate-500 ml-1">→</span>}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Search, Sort & Category Filter Pills */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search worlds (e.g. Python, C, Rust, SQL)..."
            aria-label="Search programming worlds"
            className="w-full rounded-xl border-2 border-indigo-400/30 bg-cosmic-900 pl-10 pr-4 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          aria-label="Sort worlds"
          className="rounded-xl border-2 border-indigo-400/30 bg-cosmic-900 px-3.5 py-2 font-pixel text-[10px] text-cyan-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="order">Sort: Recommended</option>
          <option value="difficulty">Sort: Difficulty</option>
          <option value="title">Sort: A to Z</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-lg font-pixel text-[10px] uppercase tracking-wider border-2 transition-all ${
              selectedCategory === cat
                ? 'border-cyan-200 bg-cyan-400 text-slate-950 shadow-[2px_2px_0px_#040611]'
                : 'border-indigo-400/30 bg-cosmic-900 text-slate-300 hover:border-cyan-400/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="game-card h-64 animate-pulse bg-cosmic-800/50" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((world) => (
            <div
              key={world.id}
              className="game-card p-6 flex flex-col justify-between relative overflow-hidden group hover:border-cyan-300 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className="pixel-tag"
                    style={{ color: world.accent_color, backgroundColor: `${world.accent_color}18` }}
                  >
                    {world.difficulty}
                  </span>
                  {world.is_fully_populated ? (
                    <span className="pixel-tag text-emerald-300 bg-emerald-500/15">
                      <Sparkles className="w-3 h-3" /> 15 Levels Live
                    </span>
                  ) : (
                    <span className="pixel-tag text-slate-400 bg-cosmic-900">
                      Portal Preview
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3.5 mb-3">
                  <div
                    className="w-12 h-12 rounded-lg flex items-center justify-center font-pixel font-bold text-sm text-white border-2 border-white/30 shadow-[3px_3px_0px_#040611]"
                    style={{ backgroundColor: world.theme_color }}
                  >
                    {world.title.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">{world.title}</h2>
                    <p className="font-pixel text-[10px] text-pink-300 mt-0.5">{world.world_name}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{world.description}</p>

                <div className="mt-5 flex items-center justify-between font-pixel text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-cyan-400" />
                    {world.total_modules || 0} Modules
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    {world.completion_percent || 0}%
                  </span>
                </div>

                <div className="mt-2 h-3 w-full rounded-md bg-cosmic-950 border border-indigo-400/30 p-0.5 overflow-hidden">
                  <div
                    className="h-full rounded-sm transition-all"
                    style={{ width: `${world.completion_percent || 0}%`, backgroundColor: world.accent_color }}
                  />
                </div>
              </div>

              <div className="mt-6">
                <Link to={`/worlds/${world.slug}`} className="game-btn-primary w-full !py-2.5 !text-xs">
                  <Compass className="w-4 h-4" /> Enter World <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
