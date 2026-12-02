import { useState } from 'react';
import { Bot, Send, Sparkles } from 'lucide-react';
import { apiFetch } from '../../lib/api';

export function AiTutorDrawer({
  courseTitle,
  lessonTitle,
  lessonSummary,
  codeSnippet,
}: {
  courseTitle: string;
  lessonTitle: string;
  lessonSummary: string;
  codeSnippet: string;
}) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'bit'; text: string }>>([
    {
      role: 'bit',
      text: `Hi Explorer! I'm Bit, your AI tutor for **${lessonTitle}**. Ask me for a simpler explanation, a debugging hint, or a quick practice challenge!`,
    },
  ]);
  const [loading, setLoading] = useState(false);

  const sendQuestion = async (promptText: string) => {
    if (!promptText.trim() || loading) return;
    setMessages((prev) => [...prev, { role: 'user', text: promptText }]);
    setQuestion('');
    setLoading(true);
    try {
      const res = await apiFetch<{ reply: string }>('/tools/ai/tutor', {
        method: 'POST',
        body: JSON.stringify({
          question: promptText,
          courseTitle,
          lessonTitle,
          lessonSummary,
          codeSnippet,
        }),
      });
      setMessages((prev) => [...prev, { role: 'bit', text: res.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'bit', text: err instanceof Error ? err.message : 'Unable to reach AI tutor right now.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="game-card p-5 border-purple-400/35 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-display font-bold text-white">
          <Bot className="w-5 h-5 text-pink-400" />
          Bit AI Learning Assistant
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-300">
          <Sparkles className="w-3.5 h-3.5" /> Lesson Context Active
        </span>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex flex-wrap gap-2">
        {['Explain this simpler', 'Give me a hint on common mistakes', 'Give me a practice question'].map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => sendQuestion(chip)}
            className="rounded-xl bg-cosmic-900 border border-purple-400/30 px-3 py-1 text-xs font-semibold text-purple-200 hover:border-pink-400/60 transition"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Chat Log */}
      <div className="max-h-60 overflow-y-auto space-y-2.5 pr-1">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
              m.role === 'user'
                ? 'bg-cyan-500/20 border border-cyan-400/30 text-cyan-100 ml-8'
                : 'bg-cosmic-900/90 border border-indigo-400/20 text-slate-200 mr-8'
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && <div className="text-xs text-pink-300 animate-pulse">Bit is thinking...</div>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(question);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask Bit anything about this lesson..."
          className="flex-1 rounded-xl border border-indigo-400/30 bg-cosmic-900 px-3.5 py-2 text-xs text-white focus:border-pink-400 focus:outline-none"
        />
        <button type="submit" disabled={loading} className="game-btn-primary !py-2 !px-4 text-xs">
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
