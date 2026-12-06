export function LoadingState({ label = 'LOADING...' }: { label?: string }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 text-center">
      <div className="pixel-panel inline-block px-6 py-4 font-pixel text-xs text-cyan-300 animate-pulse">
        {label}
      </div>
    </div>
  );
}
