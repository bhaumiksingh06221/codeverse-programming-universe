import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export function ProtectedRoute({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: Array<'student' | 'instructor' | 'admin'>;
}) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-pulse font-display text-lg text-cyan-300">Loading your universe...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/auth?mode=login&redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="game-card p-8">
          <h2 className="font-display text-2xl font-bold text-rose-400">Access Restricted</h2>
          <p className="mt-2 text-slate-300">This portal requires instructor or administrator clearance.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
