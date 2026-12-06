import { CheckCircle2, Crown, Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PricingPage() {
  const plans = [
    {
      name: 'Explorer (Free)',
      price: '$0',
      period: 'forever',
      tag: 'START HERE',
      accent: 'border-cyan-400/50',
      features: [
        'Full 15-Stage C Programming World',
        'Interactive Split-Screen Quest IDE',
        'Guided Projects & Community Builds',
        'XP, 8 Player Ranks & Leaderboards',
      ],
      cta: 'Start Free Quest',
      to: '/auth?mode=register',
    },
    {
      name: 'CODEVERSE Club',
      price: '$9.99',
      period: '/ month (Optional)',
      tag: 'UPCOMING TIER',
      accent: 'border-amber-300/70',
      features: [
        'All 18 Programming Worlds Roadmap',
        'Unlimited Cloud Container Sandbox Runs',
        'Live Gemini AI Mentor Access',
        'Verified Completion Certificates',
      ],
      cta: 'Explore Worlds Now',
      to: '/worlds',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="pixel-tag text-amber-300">
          <Crown className="w-3.5 h-3.5" /> ADVENTURE PASSES
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">Choose Your Explorer Tier</h1>
        <p className="text-sm text-slate-300">
          Start free with the complete C World quest, sandbox IDE, and community builds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {plans.map((p) => (
          <div key={p.name} className={`pixel-panel p-7 flex flex-col justify-between space-y-6 ${p.accent}`}>
            <div className="space-y-4">
              <span className="pixel-tag text-cyan-300">{p.tag}</span>
              <h2 className="font-display text-2xl font-bold text-white">{p.name}</h2>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold text-amber-300">{p.price}</span>
                <span className="text-xs text-slate-400">{p.period}</span>
              </div>
              <ul className="space-y-2.5 pt-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link to={p.to} className="game-btn-primary w-full !text-xs">
              <Rocket className="w-4 h-4" /> {p.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
