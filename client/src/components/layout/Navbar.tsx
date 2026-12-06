import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Code2,
  Compass,
  Flame,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Trophy,
  User as UserIcon,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { CodeverseLogo } from '../illustrations/CodeverseLogo';
import { MascotBit } from '../illustrations/MascotBit';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const menus = [
    {
      id: 'learn',
      label: 'Learn',
      items: [
        { to: '/worlds', label: 'All 18 Coding Worlds', desc: 'Explore interactive kingdoms', icon: Compass },
        { to: '/worlds/c-programming', label: 'C World (15 Stages)', desc: 'Flagship systems quest', icon: Code2 },
        ...(user ? [{ to: '/dashboard', label: 'Student Dashboard', desc: 'Track XP & daily mission', icon: LayoutDashboard }] : []),
      ],
    },
    {
      id: 'practice',
      label: 'Practice',
      items: [
        { to: '/projects', label: 'Guided Projects', desc: 'Step-by-step portfolio builds', icon: FolderGit2 },
        { to: '/builds', label: 'Builds & Live IDE', desc: 'Create & save C/HTML/JS/Py', icon: Code2 },
        { to: '/playground', label: 'Free Sandbox', desc: 'Quick experiment arena', icon: Zap },
      ],
    },
    {
      id: 'community',
      label: 'Community',
      items: [
        { to: '/community', label: 'Community Hub', desc: 'Builds showcase & #30Nites', icon: Users },
        { to: '/leaderboard', label: 'Leaderboards', desc: 'Global, Weekly & Friends', icon: Trophy },
      ],
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-indigo-400/35 bg-cosmic-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg">
          <CodeverseLogo size="md" />
        </Link>

        {/* Desktop Grouped Dropdown Navigation */}
        <nav className="hidden md:flex items-center gap-1.5" aria-label="Primary Navigation">
          {menus.map((menu) => {
            const isOpen = openDropdown === menu.id;
            return (
              <div
                key={menu.id}
                className="relative"
                onMouseEnter={() => setOpenDropdown(menu.id)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : menu.id)}
                  aria-expanded={isOpen}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-pixel text-[11px] uppercase tracking-wider transition-all border-2 ${
                    isOpen
                      ? 'bg-cosmic-800 text-cyan-200 border-cyan-400/50'
                      : 'border-transparent text-slate-300 hover:bg-cosmic-800 hover:text-white'
                  }`}
                >
                  {menu.label}
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-1.5 w-64 z-50">
                    <div className="pixel-panel p-2 bg-cosmic-900 border-cyan-400/40 space-y-1">
                      {menu.items.map((item) => {
                        const Icon = item.icon;
                        const active = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setOpenDropdown(null)}
                            className={`flex items-start gap-3 rounded-lg p-2.5 transition ${
                              active ? 'bg-cyan-500/20 text-cyan-200' : 'hover:bg-cosmic-800 text-slate-200'
                            }`}
                          >
                            <Icon className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-pixel text-[10px] text-white">{item.label}</div>
                              <div className="text-[11px] text-slate-400">{item.desc}</div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {user && (user.role === 'admin' || user.role === 'instructor') && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-pixel text-[11px] uppercase text-pink-300 hover:bg-cosmic-800"
            >
              <Shield className="w-3.5 h-3.5" /> Admin
            </Link>
          )}
        </nav>

        {/* User Stats / Auth Buttons */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <div className="flex items-center gap-1.5 rounded-lg bg-cosmic-900 border-2 border-amber-400/50 px-2.5 py-1.5 font-pixel text-[11px] text-amber-300 shadow-[2px_2px_0px_#040611]">
                <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>{user.total_xp} XP</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-cosmic-900 border-2 border-orange-400/50 px-2.5 py-1.5 font-pixel text-[11px] text-orange-300 shadow-[2px_2px_0px_#040611]">
                <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
                <span>{user.streak_days}D</span>
              </div>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-lg border-2 border-indigo-400/50 bg-cosmic-800 px-3 py-1 hover:border-cyan-300 transition shadow-[2px_2px_0px_#040611]"
              >
                <MascotBit avatarId={user.avatar_id} size={24} />
                <span className="font-pixel text-[11px] text-white">{user.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg border-2 border-transparent text-slate-400 hover:text-rose-400 hover:border-rose-400/40 hover:bg-cosmic-800 transition"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/auth?mode=login" className="px-3.5 py-2 font-pixel text-[11px] uppercase text-slate-200 hover:text-cyan-300 transition">
                Log In
              </Link>
              <Link to="/auth?mode=register" className="game-btn-primary !py-2 !px-4 !text-[11px]">
                Start Quest
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg bg-cosmic-800 text-slate-200 border-2 border-indigo-400/40"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t-2 border-indigo-400/30 bg-cosmic-900 px-4 py-4 space-y-3">
          {menus.map((m) => (
            <div key={m.id} className="space-y-1">
              <div className="font-pixel text-[10px] text-amber-300 px-2">{m.label}</div>
              {m.items.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 font-pixel text-xs text-slate-200 hover:bg-cosmic-800"
                  >
                    <Icon className="w-4 h-4 text-cyan-400" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
          {user ? (
            <>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-2 font-pixel text-xs text-slate-200 hover:bg-cosmic-800"
              >
                <UserIcon className="w-4 h-4 text-pink-400" />
                Profile ({user.total_xp} XP)
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2 font-pixel text-xs text-rose-400 hover:bg-cosmic-800"
              >
                <LogOut className="w-4 h-4" />
                Log Out
              </button>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link to="/auth?mode=login" onClick={() => setMobileOpen(false)} className="game-btn-secondary w-full">
                Log In
              </Link>
              <Link to="/auth?mode=register" onClick={() => setMobileOpen(false)} className="game-btn-primary w-full">
                Start Quest
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
