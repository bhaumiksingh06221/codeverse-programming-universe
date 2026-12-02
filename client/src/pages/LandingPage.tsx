import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Award, Code2, Compass, Flame, PlayCircle, Rocket, Sparkles, Star, Trophy, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { Course } from '../lib/types';
import { FloatingUniverseHero } from '../components/illustrations/FloatingUniverseHero';
import { MascotBit } from '../components/illustrations/MascotBit';

export function LandingPage() {
  const [featuredWorlds, setFeaturedWorlds] = useState<Course[]>([]);

  useEffect(() => {
    apiFetch<{ courses: Course[] }>('/courses')
      .then((res) => setFeaturedWorlds(res.courses.slice(0, 6)))
      .catch(() => {});
  }, []);

  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:pt-14">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            <span className="pixel-tag text-amber-300 bg-amber-400/10">
              <Sparkles className="w-3.5 h-3.5" /> 18 INTERACTIVE CODING WORLDS
            </span>

            <h1 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl drop-shadow-[3px_3px_0px_#040611]">
              Enter the World of{' '}
              <span className="text-cyan-300">Programming.</span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg text-slate-300 leading-relaxed">
              Forget boring textbook chapters. Explore 16-bit coding kingdoms, run real code in a split-screen quest IDE, battle boss quizzes, and level up from <strong className="text-white">Beginner</strong> to <strong className="text-amber-300">Legendary Engineer</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link to="/auth?mode=register" className="game-btn-gold">
                <Rocket className="w-4 h-4" />
                Start Your Adventure
              </Link>
              <Link to="/worlds" className="game-btn-secondary">
                <Compass className="w-4 h-4" />
                Explore Worlds
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-3 font-pixel text-[10px] text-slate-300">
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <Zap className="w-3.5 h-3.5" /> XP & 8 RANKS
              </span>
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <Code2 className="w-3.5 h-3.5" /> SPLIT-SCREEN IDE
              </span>
              <span className="inline-flex items-center gap-1.5 text-pink-300">
                <Trophy className="w-3.5 h-3.5" /> BATTLE QUIZZES
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <FloatingUniverseHero />
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="pixel-tag text-cyan-300 mb-2">QUEST GUIDE</span>
          <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">How Your Adventure Works</h2>
          <p className="mt-2 text-slate-300 text-sm sm:text-base">Every programming language is a living RPG world with missions, interactive labs, and boss battles.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              step: 'STAGE 01',
              title: 'Choose a Coding World',
              desc: 'Pick from 18 worlds—start in C World (15 full stages) and unlock portals across web, systems, and data science.',
              icon: Compass,
              accent: 'text-cyan-300 border-cyan-400/50',
            },
            {
              step: 'STAGE 02',
              title: 'Code in Split-Screen LE',
              desc: 'Read beginner-friendly analogies on the left, run real code in the Monaco terminal on the right, and ask Bit AI for hints.',
              icon: PlayCircle,
              accent: 'text-pink-300 border-pink-400/50',
            },
            {
              step: 'STAGE 03',
              title: 'Win Battle Quizzes & XP',
              desc: 'Defeat Predict-the-Output & Find-the-Error cards to earn XP, keep your daily streak, and unlock rare pixel badges.',
              icon: Award,
              accent: 'text-amber-300 border-amber-400/50',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="game-card p-6 relative overflow-hidden hover:-translate-y-1 transition-transform">
                <div className="flex items-center justify-between mb-4">
                  <span className={`pixel-tag ${item.accent}`}>{item.step}</span>
                  <Icon className={`w-6 h-6 ${item.accent.split(' ')[0]}`} />
                </div>
                <h3 className="font-display text-xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Programming Worlds */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="pixel-tag text-pink-300 mb-2">OVERWORLD PORTALS</span>
            <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">Featured Programming Worlds</h2>
          </div>
          <Link to="/worlds" className="inline-flex items-center gap-2 font-pixel text-xs text-cyan-300 hover:text-cyan-200">
            ALL 18 WORLDS <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredWorlds.map((world) => (
            <Link
              key={world.id}
              to={`/worlds/${world.slug}`}
              className="game-card p-6 flex flex-col justify-between group hover:-translate-y-1 hover:border-cyan-300 transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span
                    className="pixel-tag"
                    style={{ color: world.accent_color, backgroundColor: `${world.accent_color}18` }}
                  >
                    {world.difficulty}
                  </span>
                  {world.is_fully_populated ? (
                    <span className="pixel-tag text-emerald-300 bg-emerald-500/15">
                      15 Stages Live
                    </span>
                  ) : (
                    <span className="pixel-tag text-slate-400">
                      Portal Preview
                    </span>
                  )}
                </div>
                <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-300 transition">
                  {world.title}
                </h3>
                <p className="font-pixel text-[10px] text-pink-300 mt-1">{world.world_name}</p>
                <p className="mt-3 text-sm text-slate-300 leading-relaxed">{world.description}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-indigo-400/20 flex items-center justify-between font-pixel text-[11px] text-cyan-300">
                <span>ENTER WORLD</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Gamification Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="pixel-panel p-8 sm:p-10 bg-gradient-to-br from-cosmic-900 via-cosmic-800 to-indigo-950 border-amber-300/40">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 items-center">
            <div className="space-y-4">
              <span className="pixel-tag text-amber-300">
                <Trophy className="w-3.5 h-3.5" /> RPG PROGRESSION ENGINE
              </span>
              <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                Every Line of Code Fuels Your Legend
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Earn server-verified XP for lessons, quizzes, and perfect scores. Climb 8 ranks from{' '}
                <strong className="text-white">Beginner</strong> to <strong className="text-amber-300">Legendary Engineer</strong>,
                protect your daily streak, and battle on global &amp; friends leaderboards.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl bg-cosmic-950/90 border-2 border-orange-400/35 p-4">
                  <Flame className="w-5 h-5 text-orange-400 mb-2" />
                  <div className="font-display font-bold text-white">Daily Streaks</div>
                  <div className="text-xs text-slate-400">Unlock the 7-Day Epic Badge</div>
                </div>
                <div className="rounded-xl bg-cosmic-950/90 border-2 border-purple-400/35 p-4">
                  <Star className="w-5 h-5 text-amber-400 mb-2" />
                  <div className="font-display font-bold text-white">Bit AI Tutor</div>
                  <div className="text-xs text-slate-400">Socratic hints inside lessons</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="flex items-center gap-5">
                <MascotBit avatarId="bit-astro" size={76} />
                <MascotBit avatarId="bit-cyber" size={88} />
                <MascotBit avatarId="bit-wizard" size={76} />
              </div>
              <div className="w-full max-w-md rounded-xl bg-cosmic-950 border-2 border-cyan-400/40 p-5 space-y-3 shadow-[4px_4px_0px_#040611]">
                <div className="flex items-center justify-between font-pixel text-xs">
                  <span className="text-cyan-300">LV.5 PROGRAMMER</span>
                  <span className="text-amber-300">1,850 / 2,200 XP</span>
                </div>
                <div className="h-4 w-full rounded-md bg-cosmic-800 border border-indigo-400/30 p-0.5 overflow-hidden">
                  <div className="h-full w-4/5 rounded-sm bg-gradient-to-r from-cyan-400 via-blue-500 to-pink-500" />
                </div>
                <div className="flex items-center justify-between font-pixel text-[10px] text-slate-400">
                  <span>C WORLD: 12/15 STAGES</span>
                  <span className="text-emerald-400">+150 XP BONUS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-white text-center mb-8">Explorers Love CODEVERSE</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              name: 'Maya R.',
              role: 'CS Freshman',
              quote: 'Pointers in C finally clicked! The split-screen IDE and Predict-the-Output battle cards made it feel like a retro RPG.',
              avatar: 'bit-cyber',
            },
            {
              name: 'Liam K.',
              role: 'Self-Taught Builder',
              quote: 'I kept my 14-day streak alive just to unlock the C Programming Champion crown. Best coding academy vibe I have used.',
              avatar: 'bit-astro',
            },
            {
              name: 'Priya S.',
              role: 'Bootcamp Mentor',
              quote: 'Having line-by-line explanations, common mistakes, and an AI tutor that gives hints instead of spoilers is huge for beginners.',
              avatar: 'bit-nebula',
            },
          ].map((t) => (
            <div key={t.name} className="game-card p-6 flex flex-col justify-between">
              <p className="text-sm text-slate-300 italic leading-relaxed">&quot;{t.quote}&quot;</p>
              <div className="mt-5 flex items-center gap-3">
                <MascotBit avatarId={t.avatar} size={42} />
                <div>
                  <div className="font-display font-bold text-white text-sm">{t.name}</div>
                  <div className="font-pixel text-[10px] text-cyan-300">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
