import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound, Lock, Mail, Rocket, Sparkles, User as UserIcon } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { User } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { AVATAR_OPTIONS, MascotBit } from '../components/illustrations/MascotBit';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  const initialMode = (searchParams.get('mode') as AuthMode) || 'login';
  const redirectPath = searchParams.get('redirect') || '/dashboard';

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarId, setAvatarId] = useState('bit-astro');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [googleEnabled, setGoogleEnabled] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const paramMode = searchParams.get('mode') as AuthMode | null;
    if (paramMode) setMode(paramMode);
  }, [searchParams]);

  useEffect(() => {
    apiFetch<{ enabled: boolean }>('/auth/google-config')
      .then((d) => setGoogleEnabled(d.enabled))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (mode === 'register') {
        const res = await apiFetch<{ token: string; user: User }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username, email, password, avatar_id: avatarId }),
        });
        loginWithToken(res.token, res.user);
        navigate(redirectPath);
      } else if (mode === 'login') {
        const res = await apiFetch<{ token: string; user: User }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        loginWithToken(res.token, res.user);
        navigate(redirectPath);
      } else if (mode === 'forgot') {
        const res = await apiFetch<{ message: string; devResetToken?: string }>('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        setMessage(res.message);
        if (res.devResetToken) {
          setResetToken(res.devResetToken);
          setMode('reset');
        }
      } else if (mode === 'reset') {
        const res = await apiFetch<{ message: string }>('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ token: resetToken, newPassword }),
        });
        setMessage(res.message);
        setMode('login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="game-card p-8 border-cyan-400/30">
        <div className="flex flex-col items-center text-center mb-6">
          <MascotBit avatarId={avatarId} size={74} />
          <h1 className="font-display text-2xl font-bold text-white mt-3">
            {mode === 'register' && 'Join the CODEVERSE'}
            {mode === 'login' && 'Welcome Back, Explorer'}
            {mode === 'forgot' && 'Recover Your Portal Key'}
            {mode === 'reset' && 'Set New Password'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {mode === 'register' && 'Create your explorer profile to save XP, badges, and streaks.'}
            {mode === 'login' && 'Continue your programming adventure right where you left off.'}
            {mode === 'forgot' && 'Enter your email to generate a password reset token.'}
            {mode === 'reset' && 'Enter your reset token and choose a strong new password.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Choose Your Mascot Avatar</label>
                <div className="grid grid-cols-4 gap-2">
                  {AVATAR_OPTIONS.map((av) => (
                    <button
                      type="button"
                      key={av.id}
                      onClick={() => setAvatarId(av.id)}
                      className={`p-2 rounded-2xl border flex flex-col items-center transition ${
                        avatarId === av.id
                          ? 'border-cyan-400 bg-cyan-500/20'
                          : 'border-indigo-400/20 bg-cosmic-900/70 hover:border-indigo-400/50'
                      }`}
                    >
                      <MascotBit avatarId={av.id} size={40} />
                      <span className="text-[10px] mt-1 text-slate-300">{av.label.split(' ')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. CosmicCoder"
                    className="w-full rounded-xl border border-indigo-400/30 bg-cosmic-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="explorer@codeverse.dev"
                  className="w-full rounded-xl border border-indigo-400/30 bg-cosmic-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-indigo-400/30 bg-cosmic-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Reset Token</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full rounded-xl border border-indigo-400/30 bg-cosmic-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded-xl border border-indigo-400/30 bg-cosmic-900 pl-10 pr-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <button type="submit" disabled={loading} className="game-btn-primary w-full">
            <Rocket className="w-4 h-4" />
            {loading
              ? 'Connecting...'
              : mode === 'register'
              ? 'Create Explorer Account'
              : mode === 'login'
              ? 'Enter CODEVERSE'
              : mode === 'forgot'
              ? 'Send Reset Token'
              : 'Update Password'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-4">
            <button
              type="button"
              disabled={!googleEnabled}
              onClick={() => setError('Configure SUPABASE_URL & SUPABASE_ANON_KEY to enable Google OAuth.')}
              className="w-full rounded-xl border border-indigo-400/25 bg-cosmic-900/70 py-2.5 text-xs font-semibold text-slate-300 hover:bg-cosmic-800 disabled:opacity-50"
            >
              {googleEnabled ? 'Continue with Google' : 'Google Login (Configure Supabase OAuth to enable)'}
            </button>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-indigo-400/15 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          {mode !== 'login' ? (
            <button type="button" onClick={() => setMode('login')} className="text-cyan-300 hover:underline">
              Already have an account? Log In
            </button>
          ) : (
            <button type="button" onClick={() => setMode('register')} className="text-cyan-300 hover:underline">
              New here? Create Account
            </button>
          )}
          {mode === 'login' && (
            <button type="button" onClick={() => setMode('forgot')} className="text-pink-300 hover:underline">
              Forgot Password?
            </button>
          )}
        </div>

        {/* Helpful Demo Credentials for quick evaluation */}
        <div className="mt-5 rounded-xl bg-cosmic-950/70 border border-indigo-400/20 p-3 text-[11px] text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <Sparkles className="w-3.5 h-3.5" /> Quick Demo Accounts
          </div>
          <div>Student: <code className="text-cyan-300">explorer@codeverse.dev</code> / <code className="text-cyan-300">Explorer123!</code></div>
          <div>Admin: <code className="text-pink-300">admin@codeverse.dev</code> / <code className="text-pink-300">Admin123!</code></div>
        </div>
      </div>
    </div>
  );
}
