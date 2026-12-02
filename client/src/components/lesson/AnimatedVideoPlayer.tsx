import { useEffect, useState } from 'react';
import { Captions, Cpu, FileText, Pause, Play, RotateCcw } from 'lucide-react';
import type { VideoData } from '../../lib/types';

export function AnimatedVideoPlayer({ video }: { video: VideoData }) {
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<number>(1);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.5 * speed;
        if (next >= video.duration_seconds) {
          setPlaying(false);
          return video.duration_seconds;
        }
        return next;
      });
    }, 500);
    return () => clearInterval(interval);
  }, [playing, speed, video.duration_seconds]);

  const activeStep =
    [...video.animation_steps].reverse().find((s) => currentTime >= s.time) || video.animation_steps[0];

  const activeSubtitle = video.subtitles.find((s) => currentTime >= s.start && currentTime <= s.end);
  const progressPct = Math.min(100, Math.round((currentTime / Math.max(1, video.duration_seconds)) * 100));

  return (
    <div className="game-card overflow-hidden border-cyan-400/30">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-400/20 bg-cosmic-900/90 px-5 py-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            {video.is_placeholder ? 'Interactive Animated Walkthrough (Visual Simulation)' : 'Lesson Video'}
          </span>
          <h3 className="font-display text-base font-bold text-white">{video.title}</h3>
        </div>
        {video.is_placeholder && (
          <span className="rounded-full bg-amber-400/15 border border-amber-400/30 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
            Animated Concept Visualizer
          </span>
        )}
      </div>

      {/* Stage */}
      <div className="relative bg-gradient-to-br from-cosmic-950 via-cosmic-900 to-indigo-950 p-6 sm:p-8 min-h-[230px] flex flex-col justify-between">
        {activeStep && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/20 border border-cyan-400/40 px-3 py-1 text-xs font-bold text-cyan-200">
                Line {activeStep.codeLine} • {activeStep.title}
              </div>
              <p className="text-base sm:text-lg font-medium text-white leading-relaxed">{activeStep.visualNote}</p>
            </div>

            {activeStep.memoryBox && (
              <div className="rounded-2xl border-2 border-purple-400/40 bg-cosmic-800/90 p-5 shadow-[0_0_25px_rgba(168,85,247,0.2)]">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300 mb-2">
                  <Cpu className="w-4 h-4" /> Memory / Execution State
                </div>
                <div className="font-mono text-sm sm:text-base font-bold text-amber-300 bg-cosmic-950/90 rounded-xl px-4 py-3 border border-indigo-400/20">
                  {activeStep.memoryBox}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Subtitles Overlay */}
        {showSubtitles && activeSubtitle && (
          <div className="mt-6 mx-auto max-w-2xl rounded-xl bg-black/75 px-4 py-2 text-center text-sm text-slate-100 border border-white/10">
            {activeSubtitle.text}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-cosmic-900/95 px-5 py-3 border-t border-indigo-400/20 space-y-2.5">
        {/* Timeline Scrub Bar */}
        <input
          type="range"
          min={0}
          max={video.duration_seconds}
          step={0.5}
          value={currentTime}
          onChange={(e) => setCurrentTime(Number(e.target.value))}
          aria-label="Seek video timeline"
          className="w-full accent-cyan-400 cursor-pointer"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (currentTime >= video.duration_seconds) setCurrentTime(0);
                setPlaying(!playing);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setCurrentTime(0);
              }}
              className="p-1.5 rounded-lg bg-cosmic-800 text-slate-300 hover:text-white"
              aria-label="Restart animation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <span className="text-xs font-mono text-slate-400 ml-1">
              {Math.floor(currentTime)}s / {video.duration_seconds}s ({progressPct}%)
            </span>
          </div>

          <div className="flex items-center gap-2">
            {[0.75, 1, 1.5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 rounded-lg text-xs font-bold ${
                  speed === s ? 'bg-indigo-500 text-white' : 'bg-cosmic-800 text-slate-400 hover:text-white'
                }`}
              >
                {s}x
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowSubtitles(!showSubtitles)}
              className={`p-1.5 rounded-lg text-xs flex items-center gap-1 ${
                showSubtitles ? 'bg-cyan-500/20 text-cyan-300' : 'bg-cosmic-800 text-slate-400'
              }`}
              aria-label="Toggle Subtitles"
            >
              <Captions className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setShowTranscript(!showTranscript)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                showTranscript ? 'bg-purple-500/25 text-purple-200' : 'bg-cosmic-800 text-slate-300'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Transcript
            </button>
          </div>
        </div>

        {showTranscript && (
          <div className="mt-2 rounded-xl bg-cosmic-950/90 border border-indigo-400/20 p-3 text-xs text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">Transcript: </strong>
            {video.transcript}
          </div>
        )}
      </div>
    </div>
  );
}
