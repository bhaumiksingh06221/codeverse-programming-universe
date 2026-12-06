import { Flame } from 'lucide-react';
import { MascotBit } from '../illustrations/MascotBit';

export function StreakBanner({
  avatarId,
  streakDays,
  isLoggedIn,
}: {
  avatarId: string;
  streakDays: number;
  isLoggedIn: boolean;
}) {
  const streakPct = Math.min(100, Math.round((streakDays / 30) * 100));

  return (
    <div className="pixel-panel p-6 bg-gradient-to-r from-cosmic-900 via-cosmic-800 to-indigo-950 border-orange-400/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <MascotBit avatarId={avatarId} size={64} />
          <div>
            <span className="pixel-tag text-orange-300 bg-orange-500/15">
              <Flame className="w-3 h-3" /> #30NITESOFCODE CHALLENGE
            </span>
            <h2 className="font-display text-2xl font-bold text-white mt-1">
              {isLoggedIn ? `Current Streak: ${streakDays} / 30 Days` : 'Join the 30-Day Coding Streak'}
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Complete at least one lesson, quiz, or build every day to evolve Bit and unlock the 7-Day Streak Epic Badge!
            </p>
          </div>
        </div>
        <div className="w-full md:w-64 space-y-1.5">
          <div className="flex justify-between font-pixel text-[10px] text-orange-300">
            <span>PROGRESS</span>
            <span>{streakPct}%</span>
          </div>
          <div className="h-3.5 w-full rounded bg-cosmic-950 border border-orange-400/40 p-0.5 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-orange-400 to-amber-300" style={{ width: `${streakPct}%` }} />
          </div>
        </div>
      </div>
    </div>
  );
}
