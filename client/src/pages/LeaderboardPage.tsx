import { useEffect, useState } from 'react';
import { Flame, Trophy, UserPlus, Users, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { PlayerLevel } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { MascotBit } from '../components/illustrations/MascotBit';
import { LoadingState } from '../components/ui/LoadingState';

interface LeaderboardRow {
  rank: number;
  id: string;
  username: string;
  avatar_id: string;
  xp: number;
  streak_days: number;
  level: PlayerLevel;
  is_current_user: boolean;
}

export function LeaderboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'global' | 'weekly' | 'course' | 'friends'>('global');
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [friendUsername, setFriendUsername] = useState('');
  const [friendMsg, setFriendMsg] = useState('');

  const loadLeaderboard = (activeTab: typeof tab) => {
    setLoading(true);
    apiFetch<{ leaderboard: LeaderboardRow[] }>(`/gamification/leaderboard?type=${activeTab}&courseId=course-c`)
      .then((res) => setRows(res.leaderboard))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLeaderboard(tab);
  }, [tab]);

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setFriendMsg('');
    try {
      const res = await apiFetch<{ message: string }>('/gamification/friends', {
        method: 'POST',
        body: JSON.stringify({ username: friendUsername }),
      });
      setFriendMsg(res.message);
      setFriendUsername('');
      if (tab === 'friends') loadLeaderboard('friends');
    } catch (err) {
      setFriendMsg(err instanceof Error ? err.message : 'Unable to add friend');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
            <Trophy className="w-4 h-4" /> Hall of Legends
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1">CODEVERSE Leaderboards</h1>
          <p className="text-sm text-slate-300 mt-1">
            Only explorers with public profiles appear on shared leaderboards. You can toggle visibility in your Profile.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'global', label: 'Global' },
          { id: 'weekly', label: 'Weekly' },
          { id: 'course', label: 'C World' },
          ...(user ? [{ id: 'friends', label: 'Friends' }] : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition ${
              tab === t.id
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-lg'
                : 'bg-cosmic-800 text-slate-300 border border-indigo-400/20 hover:border-amber-400/40'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Add Friend Box */}
      {user && (
        <form onSubmit={handleAddFriend} className="game-card p-4 flex flex-wrap items-center gap-3">
          <Users className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            value={friendUsername}
            onChange={(e) => setFriendUsername(e.target.value)}
            placeholder="Add friend by username (e.g. AdaLovelace)"
            className="flex-1 min-w-[200px] rounded-xl border border-indigo-400/30 bg-cosmic-900 px-3.5 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
          />
          <button type="submit" className="game-btn-secondary !py-2 !px-4 text-xs">
            <UserPlus className="w-3.5 h-3.5" /> Add Friend
          </button>
          {friendMsg && <span className="text-xs text-cyan-300 w-full sm:w-auto">{friendMsg}</span>}
        </form>
      )}

      {/* Table */}
      <div className="game-card overflow-hidden">
        {loading ? (
          <LoadingState label="LOADING RANKINGS..." />
        ) : rows.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-sm">No rankings available for this board yet.</div>
        ) : (
          <div className="divide-y divide-indigo-400/15">
            {rows.map((r) => (
              <div
                key={r.id}
                className={`flex items-center justify-between gap-4 px-5 py-4 ${
                  r.is_current_user ? 'bg-cyan-500/15' : 'hover:bg-cosmic-900/50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-sm ${
                      r.rank === 1
                        ? 'bg-amber-400 text-slate-950'
                        : r.rank === 2
                        ? 'bg-slate-300 text-slate-950'
                        : r.rank === 3
                        ? 'bg-orange-400 text-slate-950'
                        : 'bg-cosmic-900 text-slate-400'
                    }`}
                  >
                    #{r.rank}
                  </div>
                  <MascotBit avatarId={r.avatar_id} size={40} />
                  <div>
                    <div className="font-display font-bold text-white text-sm flex items-center gap-2">
                      {r.username}
                      {r.is_current_user && (
                        <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-[10px]">You</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">
                      Lv.{r.level.level} {r.level.title}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-bold">
                  <span className="hidden sm:inline-flex items-center gap-1 text-orange-300">
                    <Flame className="w-3.5 h-3.5" /> {r.streak_days}d
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300 bg-cosmic-900 px-3 py-1.5 rounded-xl border border-amber-400/25">
                    <Zap className="w-3.5 h-3.5" /> {r.xp} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
