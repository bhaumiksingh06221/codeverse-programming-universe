export function CodeverseLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={`${iconSize} drop-shadow-[2px_2px_0px_#040611]`} aria-hidden="true">
        {/* 16x16 Pixel Portal Coin */}
        <rect x="4" y="1" width="8" height="1" fill="#22D3EE" />
        <rect x="2" y="2" width="12" height="1" fill="#22D3EE" />
        <rect x="2" y="3" width="12" height="10" fill="#1E3A8A" />
        <rect x="1" y="4" width="1" height="8" fill="#38BDF8" />
        <rect x="14" y="4" width="1" height="8" fill="#EC4899" />
        <rect x="2" y="13" width="12" height="1" fill="#A855F7" />
        <rect x="4" y="14" width="8" height="1" fill="#A855F7" />
        {/* Pixel < > */}
        <rect x="5" y="5" width="1" height="1" fill="#F8FAFC" />
        <rect x="4" y="6" width="1" height="1" fill="#F8FAFC" />
        <rect x="3" y="7" width="1" height="2" fill="#F8FAFC" />
        <rect x="4" y="9" width="1" height="1" fill="#F8FAFC" />
        <rect x="5" y="10" width="1" height="1" fill="#F8FAFC" />

        <rect x="10" y="5" width="1" height="1" fill="#F8FAFC" />
        <rect x="11" y="6" width="1" height="1" fill="#F8FAFC" />
        <rect x="12" y="7" width="1" height="2" fill="#F8FAFC" />
        <rect x="11" y="9" width="1" height="1" fill="#F8FAFC" />
        <rect x="10" y="10" width="1" height="1" fill="#F8FAFC" />
        {/* Center Star */}
        <rect x="7" y="7" width="2" height="2" fill="#FBBF24" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-wide text-amber-300 drop-shadow-[2px_2px_0px_#040611] ${textSize}`}>
          CODEVERSE
        </span>
        {size !== 'sm' && (
          <span className="font-pixel text-[8px] tracking-[0.16em] text-cyan-300 uppercase mt-0.5">
            8-BIT CODING RPG
          </span>
        )}
      </div>
    </div>
  );
}
