import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Award, CheckCircle2, RotateCcw, Sparkles, Swords, Trophy, XCircle, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import type { Achievement } from '../lib/types';
import { MascotBit } from '../components/illustrations/MascotBit';

interface QuizQuestion {
  id: string;
  question_type: string;
  difficulty: string;
  prompt: string;
  code_snippet: string | null;
  order_index: number;
  options: Array<{ id: string; option_text: string; order_index: number }>;
}

interface QuizLoadResponse {
  quiz: { id: string; title: string; difficulty: string; passing_score: number; xp_reward: number };
  lesson: { id: string; title: string; course_id: string };
  questions: QuizQuestion[];
}

interface QuizResultResponse {
  quiz_title: string;
  score: number;
  accuracy: number;
  total_questions: number;
  correct_answers: number;
  incorrect_answers: number;
  passed: boolean;
  xp_earned: number;
  newAchievements: Achievement[];
  breakdown: Array<{
    question_id: string;
    question_type: string;
    prompt: string;
    is_correct: boolean;
    correct_option_text: string;
    explanation: string;
  }>;
}

const TYPE_LABELS: Record<string, string> = {
  mcq: 'Knowledge Card',
  predict_output: 'Predict Output Card',
  find_error: 'Bug Hunter Card',
  complete_code: 'Code Forge Card',
  syntax: 'Syntax Spell Card',
  logic: 'Logic Boss Card',
};

export function QuizPage() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const { user, refreshUser } = useAuth();
  const [data, setData] = useState<QuizLoadResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResultResponse | null>(null);
  const [showCutscene, setShowCutscene] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!lessonId) return;
    setLoading(true);
    apiFetch<QuizLoadResponse>(`/quizzes/lesson/${lessonId}`)
      .then(setData)
      .finally(() => setLoading(false));
  }, [lessonId]);

  const handleSubmit = async () => {
    if (!data) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<QuizResultResponse>(`/quizzes/${data.quiz.id}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setResult(res);
      if (res.passed) setShowCutscene(true);
      await refreshUser();
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setShowCutscene(false);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center font-pixel text-sm text-cyan-300 animate-pulse">
        PREPARING BATTLE ARENA...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center game-card p-8 mt-10">
        <h2 className="font-display text-2xl font-bold text-rose-400">Quiz Unavailable</h2>
        <Link to="/worlds" className="game-btn-secondary mt-4">
          Back to Worlds
        </Link>
      </div>
    );
  }

  if (result) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
        {/* Retro RPG Chapter Cutscene Modal */}
        {showCutscene && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="pixel-panel max-w-md w-full p-7 text-center bg-gradient-to-b from-cosmic-800 to-cosmic-950 border-amber-300 space-y-5"
            >
              <span className="pixel-tag text-amber-300 bg-amber-400/15">STAGE CLEARED CUTSCENE</span>
              <div className="flex justify-center">
                <MascotBit avatarId={user?.avatar_id || 'bit-astro'} size={96} />
              </div>
              <h2 className="font-display text-3xl font-bold text-amber-300">VICTORY!</h2>
              <p className="font-pixel text-xs leading-relaxed text-slate-200">
                BIT: &quot;Awesome coding, {user?.username || 'Explorer'}! You defeated {result.quiz_title} with {result.accuracy}% accuracy and earned +{result.xp_earned} XP!&quot;
              </p>
              <button type="button" onClick={() => setShowCutscene(false)} className="game-btn-gold w-full">
                View Full Battle Report
              </button>
            </motion.div>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`pixel-panel p-8 text-center border-2 ${
            result.passed ? 'border-emerald-400' : 'border-amber-400'
          }`}
        >
          <div className="inline-flex p-4 rounded-xl bg-gradient-to-b from-amber-300 to-orange-500 text-slate-950 mb-4 border-2 border-amber-100 shadow-[3px_3px_0px_#040611]">
            <Trophy className="w-9 h-9" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            {result.passed ? 'Quest Conquered!' : 'Keep Training, Explorer!'}
          </h1>
          <p className="font-pixel text-xs text-slate-300 mt-1">{result.quiz_title}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="rounded-xl bg-cosmic-950 p-4 border-2 border-indigo-400/30">
              <div className="font-pixel text-[10px] text-slate-400">ACCURACY</div>
              <div className="font-display text-2xl font-bold text-cyan-300 mt-1">{result.accuracy}%</div>
            </div>
            <div className="rounded-xl bg-cosmic-950 p-4 border-2 border-indigo-400/30">
              <div className="font-pixel text-[10px] text-slate-400">HITS</div>
              <div className="font-display text-2xl font-bold text-emerald-400 mt-1">{result.correct_answers}</div>
            </div>
            <div className="rounded-xl bg-cosmic-950 p-4 border-2 border-indigo-400/30">
              <div className="font-pixel text-[10px] text-slate-400">MISSES</div>
              <div className="font-display text-2xl font-bold text-rose-400 mt-1">{result.incorrect_answers}</div>
            </div>
            <div className="rounded-xl bg-cosmic-950 p-4 border-2 border-amber-400/50">
              <div className="font-pixel text-[10px] text-amber-300">XP GAINED</div>
              <div className="font-display text-2xl font-bold text-amber-300 mt-1">+{result.xp_earned}</div>
            </div>
          </div>

          {result.newAchievements.length > 0 && (
            <div className="mt-6 rounded-xl bg-purple-500/15 border-2 border-pink-400/50 p-4">
              <div className="font-pixel text-xs text-pink-200 flex items-center justify-center gap-2 mb-2">
                <Award className="w-4 h-4 text-amber-300" /> NEW BADGES UNLOCKED!
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {result.newAchievements.map((a) => (
                  <span key={a.id} className="pixel-tag text-amber-300 bg-cosmic-950">
                    {a.title} (+{a.xp_bonus} XP)
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <button type="button" onClick={handleRetry} className="game-btn-secondary !text-xs">
              <RotateCcw className="w-4 h-4" /> Retry Battle
            </button>
            <Link to="/worlds/c-programming" className="game-btn-primary !text-xs">
              Continue Map <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>

        {/* Detailed Breakdown */}
        <div className="game-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">Battle Log</h2>
          {result.breakdown.map((b, i) => (
            <div
              key={b.question_id}
              className={`rounded-xl p-4 border-2 ${
                b.is_correct ? 'border-emerald-500/40 bg-emerald-500/10' : 'border-rose-500/40 bg-rose-500/10'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {b.is_correct ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-sm">
                  <div className="font-semibold text-white">
                    Q{i + 1}: {b.prompt}
                  </div>
                  <div className="text-xs text-emerald-300">Answer: {b.correct_option_text}</div>
                  <div className="text-xs text-slate-300">{b.explanation}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const question = data.questions[currentIndex];
  const selectedId = answers[question.id];
  const answeredCount = Object.keys(answers).length;
  const bossHpPct = Math.max(10, Math.round(((data.questions.length - currentIndex) / data.questions.length) * 100));

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between">
        <Link to={`/lessons/${data.lesson.id}`} className="inline-flex items-center gap-1.5 font-pixel text-xs text-cyan-300 hover:underline">
          <ArrowLeft className="w-4 h-4" /> BACK TO LESSON
        </Link>
        <span className="pixel-tag text-amber-300 bg-amber-400/10">
          <Zap className="w-3.5 h-3.5" /> +{data.quiz.xp_reward} XP
        </span>
      </div>

      {/* Battle Arena Card */}
      <div className="pixel-panel p-6 sm:p-8 border-amber-300/50 space-y-6">
        {/* Boss HP Header */}
        <div className="rounded-xl bg-cosmic-950 border-2 border-rose-400/40 p-4 space-y-2">
          <div className="flex items-center justify-between font-pixel text-[11px]">
            <span className="text-rose-300 flex items-center gap-1.5">
              <Swords className="w-4 h-4" /> {data.quiz.title}
            </span>
            <span className="text-slate-300">
              CARD {currentIndex + 1} / {data.questions.length}
            </span>
          </div>
          <div className="h-3 w-full rounded-sm bg-cosmic-800 border border-rose-400/30 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
              style={{ width: `${bossHpPct}%` }}
            />
          </div>
        </div>

        {/* Collectible Challenge Card */}
        <div className="rounded-xl border-2 border-cyan-400/50 bg-cosmic-900 p-5 space-y-4 shadow-[4px_4px_0px_#040611]">
          <div className="flex items-center justify-between">
            <span className="pixel-tag text-pink-300 bg-pink-500/15">
              {TYPE_LABELS[question.question_type] || 'Battle Card'}
            </span>
            <span className="font-pixel text-[10px] text-amber-300">{question.difficulty}</span>
          </div>
          <p className="text-base sm:text-lg font-semibold text-white">{question.prompt}</p>
          {question.code_snippet && (
            <pre className="rounded-lg bg-cosmic-950 border-2 border-indigo-400/30 p-4 font-mono text-xs sm:text-sm text-cyan-200 overflow-x-auto">
              {question.code_snippet}
            </pre>
          )}
        </div>

        {/* Options */}
        <div className="space-y-3">
          {question.options.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: opt.id }))}
                className={`w-full text-left rounded-xl border-2 px-4 py-3.5 text-sm font-medium transition-all flex items-center gap-3 ${
                  isSelected
                    ? 'border-cyan-300 bg-cyan-500/20 text-white shadow-[3px_3px_0px_#040611]'
                    : 'border-indigo-400/25 bg-cosmic-900 text-slate-200 hover:border-indigo-400/60'
                }`}
              >
                <span className="w-7 h-7 rounded-lg bg-cosmic-950 border border-cyan-400/40 flex items-center justify-center font-pixel text-xs text-cyan-300 shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt.option_text}</span>
              </button>
            );
          })}
        </div>

        {/* Navigation */}
        <div className="pt-4 border-t-2 border-indigo-400/20 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => i - 1)}
            className="game-btn-secondary !py-2.5 !px-4 !text-xs disabled:opacity-40"
          >
            Prev
          </button>

          {currentIndex < data.questions.length - 1 ? (
            <button
              type="button"
              disabled={!selectedId}
              onClick={() => setCurrentIndex((i) => i + 1)}
              className="game-btn-primary !py-2.5 !px-5 !text-xs"
            >
              Next Card <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={answeredCount < data.questions.length || submitting}
              onClick={handleSubmit}
              className="game-btn-gold !py-2.5 !px-6 !text-xs"
            >
              <Sparkles className="w-4 h-4" />
              {submitting ? 'Grading...' : 'Finish Battle'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
