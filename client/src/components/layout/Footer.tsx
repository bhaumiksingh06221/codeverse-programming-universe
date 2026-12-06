import { Link } from 'react-router-dom';
import { CodeverseLogo } from '../illustrations/CodeverseLogo';

export function Footer() {
  return (
    <footer className="border-t border-indigo-400/20 bg-cosmic-950/90 mt-20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <CodeverseLogo size="md" />
            <p className="text-sm text-slate-400 leading-relaxed">
              ENTER THE WORLD. MASTER THE CODE. A gamified programming universe built for curious beginners and future engineers.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300 mb-3">Explore</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/worlds" className="hover:text-white transition">18 Programming Worlds</Link></li>
              <li><Link to="/projects" className="hover:text-white transition">Guided Projects</Link></li>
              <li><Link to="/builds" className="hover:text-white transition">Builds Studio</Link></li>
              <li><Link to="/community" className="hover:text-white transition">Community Hub</Link></li>
              <li><Link to="/pricing" className="hover:text-white transition">Adventure Passes</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300 mb-3">Academy</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/dashboard" className="hover:text-white transition">Student Dashboard</Link></li>
              <li><Link to="/profile" className="hover:text-white transition">Badges & Stats</Link></li>
              <li><Link to="/admin" className="hover:text-white transition">Admin Studio</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300 mb-3">Account</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/auth?mode=register" className="hover:text-white transition">Create Free Account</Link></li>
              <li><Link to="/auth?mode=login" className="hover:text-white transition">Explorer Login</Link></li>
              <li><Link to="/auth?mode=forgot" className="hover:text-white transition">Reset Password</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-indigo-400/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CODEVERSE – The World of Programming. All rights reserved.</p>
          <p>Built with React, TypeScript, Express & Sandboxed Code Execution.</p>
        </div>
      </div>
    </footer>
  );
}
