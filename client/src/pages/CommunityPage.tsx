import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Code2, Heart, Trophy, Users } from 'lucide-react';
import { fetchBuilds, likeBuild, type CommunityBuildItem } from '../lib/communityApi';
import { useAuth } from '../contexts/AuthContext';
import { MascotBit } from '../components/illustrations/MascotBit';
import { LoadingState } from '../components/ui/LoadingState';
import { StreakBanner } from '../components/community/StreakBanner';

export function CommunityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [builds, setBuilds] = useState<CommunityBuildItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBuilds = () => {
    fetchBuilds()
      .then((res) => setBuilds(res.builds))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBuilds();
  }, []);

  const handleLike = async (id: string) => {
    if (!user) {
      navigate('/auth?mode=login&redirect=/community');
      return;
    }
    await likeBuild(id);
    loadBuilds();
  };

  if (loading) return <LoadingState label="LOADING COMMUNITY HUB..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="pixel-tag text-amber-300 mb-2">
            <Users className="w-3.5 h-3.5" /> EXPLORER GUILD
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">CODEVERSE Community</h1>
          <p className="text-sm text-slate-300 mt-1">
            Fork community builds, join the #30NitesOfCode streak quest, and climb the global leaderboard.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/builds" className="game-btn-primary !text-xs">
            <Code2 className="w-4 h-4" /> Create a Build
          </Link>
          <Link to="/leaderboard" className="game-btn-secondary !text-xs">
            <Trophy className="w-4 h-4" /> Leaderboards
          </Link>
        </div>
      </div>

      <StreakBanner
        avatarId={user?.avatar_id || 'bit-astro'}
        streakDays={user?.streak_days || 0}
        isLoggedIn={Boolean(user)}
      />

      <div>
        <h2 className="font-display text-2xl font-bold text-white mb-4">Community Builds Showcase</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {builds.map((b) => (
            <div key={b.id} className="game-card p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="pixel-tag text-cyan-300 bg-cyan-500/15">{b.language.toUpperCase()}</span>
                  <button
                    type="button"
                    onClick={() => handleLike(b.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-cosmic-900 border border-pink-400/30 px-2.5 py-1 font-pixel text-[10px] text-pink-300 hover:bg-pink-500/20"
                  >
                    <Heart className="w-3 h-3 fill-pink-400 text-pink-400" /> {b.likes_count}
                  </button>
                </div>
                <h3 className="font-display text-xl font-bold text-white">{b.title}</h3>
                <p className="text-xs text-slate-300 mt-1">{b.description || 'Built in CODEVERSE Builds Studio.'}</p>
                <pre className="mt-3 rounded-lg bg-cosmic-950 p-3 font-mono text-[11px] text-cyan-200 max-h-28 overflow-hidden">
                  {b.code.slice(0, 180)}
                </pre>
              </div>

              <div className="pt-3 border-t border-indigo-400/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MascotBit avatarId={b.avatar_id} size={26} />
                  <span className="font-pixel text-[10px] text-slate-300">{b.username}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/builds', { state: { title: `${b.title} (Fork)`, language: b.language, code: b.code } })}
                  className="game-btn-secondary !py-1.5 !px-3 !text-[10px]"
                >
                  Fork Build
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
