import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Columns2,
  Compass,
  HelpCircle,
  LayoutList,
  Lightbulb,
  PlayCircle,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { LessonData, VideoData } from '../lib/types';
import { useAuth } from '../contexts/AuthContext';
import { AnimatedVideoPlayer } from '../components/lesson/AnimatedVideoPlayer';
import { CodePlayground } from '../components/lesson/CodePlayground';
import { AiTutorDrawer } from '../components/lesson/AiTutorDrawer';

interface LessonResponse {
  lesson: LessonData;
  course: { id: string; slug: string; title: string; world_name: string; accent_color: string };
  module: { id: string; title: string; order_index: number };
  video: VideoData | null;
  quiz: { id: string; title: string; difficulty: string; passing_score: number; xp_reward: number } | null;
  nextLesson: { id: string; title: string } | null;
}

type LeftTab = 'mission' | 'video' | 'deepdive' | 'tutor';

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState<LessonResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [completedBanner, setCompletedBanner] = useState<string>('');
  const [splitMode, setSplitMode] = useState(true);
  const [leftTab, setLeftTab] = useState<LeftTab>('mission');

  useEffect(() => {
    if (!lessonId) return;
    setLoading(true);
    setCompletedBanner('');
    setLeftTab('mission');
    apiFetch<LessonResponse>(`/courses/lessons/${lessonId}`)
      .then(setData)
      .finally(() => setLoading(false));
  }, [lessonId]);

  const handleMarkComplete = async () => {
    if (!lessonId || !user) return;
    setCompleting(true);
    try {
      const res = await apiFetch<{ xpAwarded: number; newAchievements: Array<{ title: string }> }>(
        `/courses/lessons/${lessonId}/complete`,
        { method: 'POST' }
      );
      setData((prev) => (prev ? { ...prev, lesson: { ...prev.lesson, completed: true } } : prev));
      await refreshUser();
      const achText = res.newAchievements.length
        ? ` Unlocked badge: ${res.newAchievements.map((a) => a.title).join(', ')}!`
        : '';
      setCompletedBanner(
        res.xpAwarded > 0 ? `Quest Complete! +${res.xpAwarded} XP earned!${achText}` : 'Quest Complete!'
      );
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 text-center font-pixel text-sm text-cyan-300 animate-pulse">
        LOADING LEARNING ENVIRONMENT...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center game-card p-8 mt-10">
        <h2 className="font-display text-2xl font-bold text-rose-400">Lesson Not Found</h2>
        <Link to="/worlds" className="game-btn-secondary mt-4">
          Back to Worlds
        </Link>
      </div>
    );
  }

  const { lesson, course, module, video, quiz, nextLesson } = data;
  const stageProgress = Math.min(100, Math.round((module.order_index / 15) * 100));

  const CompletionFooter = (
    <div className="game-card p-5 bg-gradient-to-r from-cosmic-900 to-cosmic-800 border-emerald-400/40 space-y-4">
      <div>
        <span className="pixel-tag text-emerald-300 mb-1">QUEST SUMMARY</span>
        <p className="text-sm text-slate-200 leading-relaxed">{lesson.lesson_summary}</p>
      </div>

      {completedBanner && (
        <div className="rounded-lg bg-emerald-500/20 border-2 border-emerald-400/50 px-4 py-2.5 font-pixel text-xs text-emerald-200">
          {completedBanner}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {user ? (
          <button
            type="button"
            onClick={handleMarkComplete}
            disabled={completing || lesson.completed}
            className="game-btn-secondary !py-2.5 !px-4 !text-xs"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {lesson.completed ? 'Completed' : completing ? 'Saving...' : 'Complete Stage'}
          </button>
        ) : (
          <Link to={`/auth?mode=login&redirect=/lessons/${lesson.id}`} className="game-btn-secondary !py-2.5 !px-4 !text-xs">
            Log In to Save XP
          </Link>
        )}

        {quiz && (
          <Link to={`/quiz/${lesson.id}`} className="game-btn-gold !py-2.5 !px-5 !text-xs">
            <Trophy className="w-4 h-4" /> Battle Quiz ({quiz.difficulty})
          </Link>
        )}

        {nextLesson && (
          <Link to={`/lessons/${nextLesson.id}`} className="ml-auto inline-flex items-center gap-1.5 font-pixel text-[11px] text-cyan-300 hover:underline">
            NEXT STAGE <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 space-y-5">
      {/* Persistent Top Quest Progress Bar */}
      <div className="pixel-panel px-4 py-3 flex flex-wrap items-center justify-between gap-4 border-cyan-400/40">
        <div className="flex items-center gap-3">
          <Link
            to={`/worlds/${course.slug}`}
            className="inline-flex items-center gap-1.5 font-pixel text-[11px] text-cyan-300 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> MAP
          </Link>
          <span className="text-slate-600">|</span>
          <div>
            <div className="font-pixel text-[10px] text-pink-300">
              STAGE {String(module.order_index).padStart(2, '0')} / 15 • {module.title}
            </div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">{lesson.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 w-40">
            <div className="h-2.5 flex-1 rounded-sm bg-cosmic-950 border border-indigo-400/30 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400" style={{ width: `${stageProgress}%` }} />
            </div>
            <span className="font-pixel text-[10px] text-slate-300">{stageProgress}%</span>
          </div>

          <span className="pixel-tag text-amber-300 bg-amber-400/10">
            <Zap className="w-3 h-3" /> +{lesson.xp_reward} XP
          </span>

          <button
            type="button"
            onClick={() => setSplitMode(!splitMode)}
            className="hidden lg:inline-flex items-center gap-1.5 rounded-lg border-2 border-indigo-400/40 bg-cosmic-800 px-3 py-1.5 font-pixel text-[10px] text-cyan-200 hover:border-cyan-300"
          >
            {splitMode ? <LayoutList className="w-3.5 h-3.5" /> : <Columns2 className="w-3.5 h-3.5" />}
            {splitMode ? 'Full Study View' : 'Split-Screen IDE'}
          </button>
        </div>
      </div>

      {/* SPLIT-SCREEN LEARNING ENVIRONMENT (Default on Desktop) */}
      {splitMode ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Pane: Tabbed RPG Instructions */}
          <div className="lg:col-span-6 space-y-4">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'mission', label: 'Mission Brief', icon: BookOpen },
                { id: 'video', label: 'Walkthrough', icon: PlayCircle },
                { id: 'deepdive', label: 'Deep Dive & Traps', icon: Lightbulb },
                { id: 'tutor', label: 'Bit AI', icon: Bot },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLeftTab(t.id as LeftTab)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-2 font-pixel text-[10px] uppercase transition ${
                      leftTab === t.id
                        ? 'border-cyan-200 bg-cyan-400 text-slate-950 shadow-[2px_2px_0px_#040611]'
                        : 'border-indigo-400/30 bg-cosmic-900 text-slate-300 hover:border-cyan-400/50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {t.label}
                  </button>
                );
              })}
            </div>

            {leftTab === 'mission' && (
              <div className="space-y-4">
                <div className="game-card p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold text-cyan-300 flex items-center gap-2">
                    <Target className="w-4 h-4" /> Learning Objectives
                  </h2>
                  <ul className="space-y-2 text-sm text-slate-200">
                    {lesson.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="game-card p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400" /> Concept Introduction
                  </h2>
                  <p className="text-sm text-slate-200 leading-relaxed">{lesson.concept_intro}</p>
                </div>

                <div className="game-card p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <Compass className="w-4 h-4 text-pink-400" /> Step-by-Step Guide
                  </h2>
                  <div className="space-y-2.5">
                    {lesson.step_by_step.map((step, i) => (
                      <div key={i} className="rounded-lg bg-cosmic-900 border border-indigo-400/25 p-3">
                        <div className="font-display font-bold text-sm text-cyan-300">
                          {i + 1}. {step.title}
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5">{step.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="game-card p-4 space-y-2">
                    <div className="font-pixel text-[10px] text-amber-300 flex items-center gap-1.5">
                      <Code2 className="w-3.5 h-3.5" /> IMPORTANT SYNTAX
                    </div>
                    <pre className="rounded-lg bg-cosmic-950 p-3 font-mono text-xs text-cyan-200 overflow-x-auto">
                      {lesson.important_syntax}
                    </pre>
                  </div>
                  <div className="game-card p-4 space-y-2">
                    <div className="font-pixel text-[10px] text-emerald-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> EXPECTED OUTPUT
                    </div>
                    <pre className="rounded-lg bg-cosmic-950 p-3 font-mono text-xs text-emerald-300 overflow-x-auto">
                      {lesson.expected_output}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {leftTab === 'video' && video && <AnimatedVideoPlayer video={video} />}

            {leftTab === 'deepdive' && (
              <div className="space-y-4">
                <div className="game-card p-5 space-y-3">
                  <h2 className="font-display text-lg font-bold text-white">Line-by-Line Explanation</h2>
                  <div className="space-y-2">
                    {lesson.line_by_line.map((item, idx) => (
                      <div key={idx} className="rounded-lg bg-cosmic-900 border border-indigo-400/20 p-3 space-y-1">
                        <code className="font-mono text-xs text-cyan-300 break-all">{item.line}</code>
                        <p className="text-xs text-slate-300">{item.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="game-card p-5 border-purple-400/35 space-y-2">
                  <h2 className="font-display text-lg font-bold text-purple-300 flex items-center gap-2">
                    <Lightbulb className="w-4 h-4" /> Deep Dive &amp; Real-World Uses
                  </h2>
                  <p className="text-sm text-slate-200 leading-relaxed">{lesson.deep_dive}</p>
                  <ul className="pt-2 space-y-1 text-xs text-slate-300">
                    {lesson.real_world_apps.map((app, i) => (
                      <li key={i}>• {app}</li>
                    ))}
                  </ul>
                </div>

                <div className="game-card p-5 border-rose-400/35 space-y-2.5">
                  <h2 className="font-display text-lg font-bold text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" /> Common Traps &amp; Practice
                  </h2>
                  {lesson.common_mistakes.map((m, i) => (
                    <div key={i} className="rounded-lg bg-cosmic-900 p-3 text-xs space-y-1">
                      <div className="font-bold text-rose-300">Trap: {m.mistake}</div>
                      <div className="text-emerald-300">Fix: {m.fix}</div>
                    </div>
                  ))}
                  {lesson.practice_questions.map((pq, i) => (
                    <div key={i} className="rounded-lg bg-cosmic-900 p-3 text-xs space-y-1 border border-amber-400/25">
                      <div className="font-semibold text-amber-200 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5" /> {pq.question}
                      </div>
                      <div className="text-cyan-300">Hint: {pq.hint}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {leftTab === 'tutor' && (
              <AiTutorDrawer
                courseTitle={course.title}
                lessonTitle={lesson.title}
                lessonSummary={lesson.lesson_summary}
                codeSnippet={lesson.code_example}
              />
            )}

            {CompletionFooter}
          </div>

          {/* Right Pane: Sticky Interactive Monaco Editor + Terminal */}
          <div className="lg:col-span-6 lg:sticky lg:top-20 space-y-4">
            <CodePlayground initialCode={lesson.code_example} defaultLanguage="c" expectedOutput={lesson.expected_output} />
          </div>
        </div>
      ) : (
        /* FULL STUDY VIEW (All 15 Sections Vertically) */
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="game-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-cyan-300 flex items-center gap-2">
              <Target className="w-5 h-5" /> Learning Objectives
            </h2>
            <ul className="space-y-2 text-sm text-slate-200">
              {lesson.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
          {video && <AnimatedVideoPlayer video={video} />}
          <div className="game-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-white">Concept Introduction</h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{lesson.concept_intro}</p>
          </div>
          <div className="game-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-white">Step-by-Step Breakdown</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {lesson.step_by_step.map((step, i) => (
                <div key={i} className="rounded-lg bg-cosmic-900 border border-indigo-400/25 p-3.5">
                  <div className="font-display font-bold text-sm text-cyan-300">
                    {i + 1}. {step.title}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="game-card p-5 space-y-2">
              <h2 className="font-display text-lg font-bold text-amber-300">Important Syntax</h2>
              <pre className="rounded-lg bg-cosmic-950 p-3 font-mono text-xs text-cyan-200 overflow-x-auto">
                {lesson.important_syntax}
              </pre>
            </div>
            <div className="game-card p-5 space-y-2">
              <h2 className="font-display text-lg font-bold text-emerald-300">Expected Output</h2>
              <pre className="rounded-lg bg-cosmic-950 p-3 font-mono text-xs text-emerald-300 overflow-x-auto">
                {lesson.expected_output}
              </pre>
            </div>
          </div>
          <CodePlayground initialCode={lesson.code_example} defaultLanguage="c" expectedOutput={lesson.expected_output} />
          <div className="game-card p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-white">Line-by-Line Code Explanation</h2>
            {lesson.line_by_line.map((item, idx) => (
              <div key={idx} className="rounded-lg bg-cosmic-900 border border-indigo-400/20 p-3 space-y-1">
                <code className="font-mono text-xs text-cyan-300 break-all">{item.line}</code>
                <p className="text-xs text-slate-300">{item.explanation}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="game-card p-5 space-y-2">
              <h2 className="font-display text-lg font-bold text-purple-300">Deep Dive &amp; Real-World Uses</h2>
              <p className="text-sm text-slate-200 leading-relaxed">{lesson.deep_dive}</p>
              <ul className="pt-1 space-y-1 text-xs text-slate-300">
                {lesson.real_world_apps.map((app, i) => (
                  <li key={i}>• {app}</li>
                ))}
              </ul>
            </div>
            <div className="game-card p-5 space-y-2">
              <h2 className="font-display text-lg font-bold text-rose-300">Common Mistakes &amp; Practice</h2>
              {lesson.common_mistakes.map((m, i) => (
                <div key={i} className="rounded-lg bg-cosmic-900 p-3 text-xs space-y-1">
                  <div className="font-bold text-rose-300">Mistake: {m.mistake}</div>
                  <div className="text-emerald-300">Fix: {m.fix}</div>
                </div>
              ))}
              {lesson.practice_questions.map((pq, i) => (
                <div key={i} className="rounded-lg bg-cosmic-900 p-3 text-xs space-y-1 border border-amber-400/25">
                  <div className="font-semibold text-amber-200">{pq.question}</div>
                  <div className="text-cyan-300">Hint: {pq.hint}</div>
                </div>
              ))}
            </div>
          </div>
          <AiTutorDrawer
            courseTitle={course.title}
            lessonTitle={lesson.title}
            lessonSummary={lesson.lesson_summary}
            codeSnippet={lesson.code_example}
          />
          {CompletionFooter}
        </div>
      )}
    </div>
  );
}
