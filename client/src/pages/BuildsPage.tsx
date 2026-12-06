import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { Code2, Play, Save } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { deleteBuild, fetchBuilds, saveBuild, type CommunityBuildItem } from '../lib/communityApi';
import { useAuth } from '../contexts/AuthContext';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { BuildCard } from '../components/builds/BuildCard';

export function BuildsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const incoming = (location.state as { title?: string; language?: string; code?: string } | null) || null;

  const [title, setTitle] = useState(incoming?.title || 'My Retro Build');
  const [language, setLanguage] = useState<'c' | 'cpp' | 'javascript' | 'python' | 'html'>(
    (incoming?.language as 'c' | 'cpp' | 'javascript' | 'python' | 'html') || 'html'
  );
  const [code, setCode] = useState(
    incoming?.code ||
      '<style>\n  body { background: #090D1F; color: #38BDF8; font-family: sans-serif; display: grid; place-items: center; height: 90vh; }\n</style>\n<h1>Hello CODEVERSE Builds!</h1>'
  );
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);

  const [output, setOutput] = useState('');
  const [stderr, setStderr] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [myBuilds, setMyBuilds] = useState<CommunityBuildItem[]>([]);

  const loadBuilds = () => {
    fetchBuilds()
      .then((res) => setMyBuilds(res.builds))
      .catch(() => {});
  };

  useEffect(() => {
    loadBuilds();
  }, []);

  const handleRun = async () => {
    if (language === 'html') return;
    setStderr('');
    try {
      const res = await apiFetch<{ stdout: string; stderr: string }>('/tools/sandbox/run', {
        method: 'POST',
        body: JSON.stringify({ language, code }),
      });
      setOutput(res.stdout);
      setStderr(res.stderr);
    } catch (err) {
      setStderr(err instanceof Error ? err.message : 'Run failed');
    }
  };

  const handleSaveBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      await saveBuild({ title, language, code, description, is_public: isPublic });
      setStatusMsg('Build saved! Published to Community Showcase.');
      loadBuilds();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save build');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deleteBuild(id);
    loadBuilds();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="pixel-tag text-cyan-300 mb-1">CODEVERSE BUILDS</span>
          <h1 className="font-display text-3xl font-bold text-white flex items-center gap-2">
            <Code2 className="w-7 h-7 text-amber-300" /> Interactive Builds Studio
          </h1>
        </div>
        <Link to="/community" className="game-btn-secondary !py-2 !px-4 !text-xs">
          View Community Builds
        </Link>
      </div>

      <ErrorAlert message={errorMsg} />
      {statusMsg && (
        <div className="rounded-xl border-2 border-emerald-400/50 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
          {statusMsg}
        </div>
      )}

      <form onSubmit={handleSaveBuild} className="game-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Build Title"
          className="md:col-span-3 rounded-lg border border-indigo-400/30 bg-cosmic-900 px-3 py-2 text-xs text-white"
        />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as typeof language)}
          aria-label="Build language"
          className="md:col-span-2 rounded-lg border border-indigo-400/30 bg-cosmic-900 px-3 py-2 font-pixel text-[10px] text-cyan-200"
        >
          <option value="html">HTML / CSS / JS</option>
          <option value="c">C</option>
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="cpp">C++</option>
        </select>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description..."
          className="md:col-span-3 rounded-lg border border-indigo-400/30 bg-cosmic-900 px-3 py-2 text-xs text-white"
        />
        <label className="md:col-span-2 flex items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          Public Build
        </label>
        <div className="md:col-span-2 flex justify-end">
          {user ? (
            <button type="submit" disabled={saving} className="game-btn-gold w-full !py-2 !text-[10px]">
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Build'}
            </button>
          ) : (
            <Link to="/auth?mode=login&redirect=/builds" className="game-btn-secondary w-full !py-2 !text-[10px]">
              Log In to Save
            </Link>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="game-card overflow-hidden">
          <div className="flex items-center justify-between bg-cosmic-900 px-4 py-2.5 border-b border-indigo-400/20">
            <span className="font-pixel text-[10px] text-cyan-300">CODE EDITOR ({language.toUpperCase()})</span>
            {language !== 'html' && (
              <button type="button" onClick={handleRun} className="game-btn-primary !py-1.5 !px-3 !text-[10px]">
                <Play className="w-3 h-3 fill-slate-950" /> Run
              </button>
            )}
          </div>
          <div className="h-[360px]">
            <Editor
              height="100%"
              language={language === 'c' || language === 'cpp' ? 'cpp' : language}
              theme="vs-dark"
              value={code}
              onChange={(v) => setCode(v ?? '')}
              options={{ minimap: { enabled: false }, fontSize: 14, fontFamily: 'JetBrains Mono, monospace', automaticLayout: true }}
            />
          </div>
        </div>

        <div className="game-card overflow-hidden flex flex-col">
          <div className="bg-cosmic-900 px-4 py-2.5 border-b border-indigo-400/20 font-pixel text-[10px] text-amber-300">
            {language === 'html' ? 'LIVE WEB PREVIEW (SANDBOXED)' : 'TERMINAL OUTPUT'}
          </div>
          {language === 'html' ? (
            <iframe title="Builds Live Preview" sandbox="allow-scripts" srcDoc={code} className="w-full h-[360px] bg-white" />
          ) : (
            <pre className="p-4 font-mono text-xs text-emerald-300 flex-1 bg-cosmic-950 overflow-auto whitespace-pre-wrap">
              {stderr || output || 'Click "Run" to execute your build in the sandbox.'}
            </pre>
          )}
        </div>
      </div>

      <div className="game-card p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-white">Recent Builds</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {myBuilds.slice(0, 6).map((b) => (
            <BuildCard
              key={b.id}
              build={b}
              canDelete={Boolean(user && (user.id === b.user_id || user.role === 'admin'))}
              onLoad={() => {
                setTitle(b.title);
                setLanguage(b.language);
                setCode(b.code);
                setDescription(b.description);
              }}
              onDelete={() => handleDelete(b.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
