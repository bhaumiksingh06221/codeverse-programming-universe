import { motion } from 'framer-motion';
import { MascotBit } from './MascotBit';

export function FloatingUniverseHero() {
  return (
    <div className="relative w-full max-w-[540px] mx-auto select-none">
      {/* Retro RPG Screen Frame */}
      <div className="pixel-panel p-3 bg-cosmic-950 border-indigo-400/50">
        <div className="relative rounded-lg overflow-hidden bg-gradient-to-b from-[#0C1438] via-[#131D4E] to-[#1D184D] border-2 border-indigo-500/30 p-4">
          {/* Top Mini HUD Bar */}
          <div className="flex items-center justify-between font-pixel text-[10px] text-cyan-300 mb-3">
            <span>WORLD: 01-C</span>
            <span className="text-amber-300">★ XP: 1,450</span>
            <span className="text-emerald-300">HP [■■■■■]</span>
          </div>

          {/* 16-bit Pixel Overworld SVG */}
          <svg viewBox="0 0 320 210" shapeRendering="crispEdges" className="w-full h-auto">
            {/* Pixel Stars */}
            <rect x="24" y="18" width="3" height="3" fill="#FBBF24" />
            <rect x="96" y="12" width="2" height="2" fill="#38BDF8" />
            <rect x="210" y="20" width="3" height="3" fill="#F472B6" />
            <rect x="284" y="34" width="2" height="2" fill="#A855F7" />
            <rect x="52" y="64" width="2" height="2" fill="#F8FAFC" />

            {/* Pixel Clouds */}
            <g fill="#1E295E">
              <rect x="30" y="32" width="32" height="8" />
              <rect x="36" y="26" width="20" height="6" />
              <rect x="230" y="28" width="36" height="8" />
              <rect x="238" y="22" width="20" height="6" />
            </g>

            {/* Quest Dotted Path */}
            <path
              d="M62 96 L158 140 L256 92"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="3"
              strokeDasharray="6 6"
            />

            {/* Left Floating Island: Python */}
            <g transform="translate(22, 68)">
              <rect x="8" y="28" width="64" height="10" fill="#065F46" />
              <rect x="14" y="38" width="52" height="12" fill="#475569" />
              <rect x="24" y="50" width="32" height="8" fill="#334155" />
              <rect x="12" y="24" width="56" height="4" fill="#34D399" />
              {/* Pixel Flag */}
              <rect x="36" y="6" width="3" height="18" fill="#CBD5E1" />
              <rect x="39" y="6" width="14" height="9" fill="#FBBF24" />
              <text x="40" y="35" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontFamily="Silkscreen">
                PY
              </text>
            </g>

            {/* Right Floating Island: JS */}
            <g transform="translate(216, 62)">
              <rect x="8" y="28" width="64" height="10" fill="#854D0E" />
              <rect x="14" y="38" width="52" height="12" fill="#475569" />
              <rect x="24" y="50" width="32" height="8" fill="#334155" />
              <rect x="12" y="24" width="56" height="4" fill="#FACC15" />
              <rect x="36" y="8" width="3" height="16" fill="#CBD5E1" />
              <rect x="39" y="8" width="14" height="9" fill="#EC4899" />
              <text x="40" y="35" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontFamily="Silkscreen">
                JS
              </text>
            </g>

            {/* Center Hero Island: C World Citadel */}
            <g transform="translate(92, 108)">
              <rect x="8" y="38" width="120" height="14" fill="#1D4ED8" />
              <rect x="16" y="52" width="104" height="16" fill="#334155" />
              <rect x="32" y="68" width="72" height="12" fill="#1E293B" />
              <rect x="12" y="34" width="112" height="4" fill="#38BDF8" />
              {/* Pixel Castle Portal */}
              <rect x="44" y="8" width="48" height="26" fill="#1E1B4B" />
              <rect x="44" y="4" width="10" height="6" fill="#6366F1" />
              <rect x="63" y="4" width="10" height="6" fill="#6366F1" />
              <rect x="82" y="4" width="10" height="6" fill="#6366F1" />
              <rect x="56" y="14" width="24" height="20" fill="#090D1F" />
              <rect x="54" y="12" width="28" height="2" fill="#22D3EE" />
              <text x="68" y="28" textAnchor="middle" fill="#38BDF8" fontSize="12" fontFamily="Silkscreen">
                C
              </text>
              {/* Pixel Coins */}
              <rect x="22" y="22" width="6" height="8" fill="#FBBF24" />
              <rect x="108" y="22" width="6" height="8" fill="#F472B6" />
            </g>
          </svg>

          {/* Animated Pixel Bit Sprite */}
          <motion.div
            className="absolute top-12 left-1/2 -translate-x-1/2"
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <MascotBit size={68} avatarId="bit-astro" />
          </motion.div>

          {/* Retro RPG Dialogue Box */}
          <div className="mt-2 rounded-lg border-2 border-slate-100/80 bg-cosmic-950/95 px-4 py-3 font-pixel text-[11px] leading-relaxed text-slate-100 shadow-[3px_3px_0px_#000]">
            <span className="text-amber-300">BIT:</span> &quot;Welcome, Adventurer! Choose a programming world and earn your first XP badge!&quot;
            <span className="inline-block ml-1 animate-pulse text-cyan-300">▼</span>
          </div>
        </div>
      </div>
    </div>
  );
}
