import { AlertTriangle } from 'lucide-react';

export function ErrorAlert({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="rounded-xl border-2 border-rose-500/50 bg-rose-500/15 px-4 py-3 text-xs sm:text-sm text-rose-200 flex items-center gap-2.5">
      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
