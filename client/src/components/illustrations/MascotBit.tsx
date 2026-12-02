export const AVATAR_OPTIONS = [
  { id: 'bit-astro', label: 'Astro Bit', primary: '#38BDF8', dark: '#1D4ED8', visor: '#090D1F', accent: '#22D3EE' },
  { id: 'bit-cyber', label: 'Cyber Bit', primary: '#F472B6', dark: '#9D174D', visor: '#1E1B4B', accent: '#EC4899' },
  { id: 'bit-wizard', label: 'Wizard Bit', primary: '#C084FC', dark: '#5B21B6', visor: '#0F172A', accent: '#A855F7' },
  { id: 'bit-nebula', label: 'Emerald Bit', primary: '#34D399', dark: '#065F46', visor: '#052E16', accent: '#6EE7B7' },
];

export function MascotBit({
  avatarId = 'bit-astro',
  size = 64,
  className = '',
}: {
  avatarId?: string;
  size?: number;
  className?: string;
}) {
  const t = AVATAR_OPTIONS.find((a) => a.id === avatarId) ?? AVATAR_OPTIONS[0];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`drop-shadow-[2px_3px_0px_#040611] ${className}`}
      aria-label={`Mascot ${t.label}`}
    >
      {/* Antenna */}
      <rect x="7" y="0" width="2" height="1" fill="#FBBF24" />
      <rect x="7" y="1" width="2" height="1" fill={t.accent} />
      {/* Head Outline & Body */}
      <rect x="3" y="2" width="10" height="1" fill="#040611" />
      <rect x="2" y="3" width="12" height="9" fill={t.primary} />
      <rect x="2" y="3" width="1" height="9" fill="#040611" />
      <rect x="13" y="3" width="1" height="9" fill="#040611" />
      <rect x="3" y="12" width="10" height="1" fill="#040611" />
      {/* Side Ear Pods */}
      <rect x="1" y="5" width="1" height="4" fill={t.dark} />
      <rect x="14" y="5" width="1" height="4" fill={t.dark} />
      {/* Shading */}
      <rect x="3" y="10" width="10" height="2" fill={t.dark} />
      <rect x="4" y="3" width="3" height="1" fill="#FFFFFF" opacity="0.45" />
      {/* Visor */}
      <rect x="4" y="5" width="8" height="4" fill={t.visor} />
      {/* Pixel Eyes */}
      <rect x="5" y="6" width="2" height="2" fill="#22D3EE" />
      <rect x="9" y="6" width="2" height="2" fill="#22D3EE" />
      <rect x="5" y="6" width="1" height="1" fill="#FFFFFF" />
      <rect x="9" y="6" width="1" height="1" fill="#FFFFFF" />
      {/* Pixel Smile */}
      <rect x="6" y="10" width="4" height="1" fill="#F8FAFC" />
      {/* Little Feet */}
      <rect x="4" y="13" width="3" height="2" fill={t.dark} />
      <rect x="9" y="13" width="3" height="2" fill={t.dark} />
    </svg>
  );
}
