import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { MascotBit } from '../components/illustrations/MascotBit';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="pixel-panel p-8 space-y-5 border-amber-300/60">
        <div className="flex justify-center">
          <MascotBit avatarId="bit-wizard" size={84} />
        </div>
        <span className="pixel-tag text-amber-300">ERROR 404 • UNCHARTED SECTOR</span>
        <h1 className="font-display text-3xl font-bold text-white">Portal Not Found</h1>
        <p className="text-sm text-slate-300">
          This coordinates sector doesn&apos;t exist in CODEVERSE. Jump back to the Overworld Map to continue your quest!
        </p>
        <div className="pt-2">
          <Link to="/worlds" className="game-btn-primary !text-xs">
            <Compass className="w-4 h-4" /> Return to Overworld
          </Link>
        </div>
      </div>
    </div>
  );
}
