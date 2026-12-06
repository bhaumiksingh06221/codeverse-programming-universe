import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderGit2, Search } from 'lucide-react';
import { LoadingState } from '../components/ui/LoadingState';
import { ProjectCard, type ProjectCardItem } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { fetchProjects } from '../lib/communityApi';

export function ProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('all');
  const [difficulty, setDifficulty] = useState('All');
  const [selected, setSelected] = useState<ProjectCardItem | null>(null);

  useEffect(() => {
    fetchProjects()
      .then((res) => setProjects(res.projects))
      .finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter((p) => {
    if (language !== 'all' && p.language !== language) return false;
    if (difficulty !== 'All' && p.difficulty !== difficulty) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    }
    return true;
  });

  if (loading) return <LoadingState label="LOADING GUIDED PROJECTS..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <span className="pixel-tag text-pink-300 mb-2">
          <FolderGit2 className="w-3.5 h-3.5" /> PORTFOLIO QUESTS
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">Guided Coding Projects</h1>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl">
          Build real mini-apps step-by-step and launch them straight into the CODEVERSE Builds IDE.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border-2 border-indigo-400/30 bg-cosmic-900 pl-10 pr-4 py-2 text-xs sm:text-sm text-white focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Filter by language"
          className="rounded-xl border-2 border-indigo-400/30 bg-cosmic-900 px-3 py-2 font-pixel text-[10px] text-cyan-200"
        >
          <option value="all">All Languages</option>
          <option value="c">C</option>
          <option value="html">HTML / CSS / JS</option>
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          aria-label="Filter by difficulty"
          className="rounded-xl border-2 border-indigo-400/30 bg-cosmic-900 px-3 py-2 font-pixel text-[10px] text-amber-200"
        >
          <option value="All">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((proj) => (
          <ProjectCard
            key={proj.id}
            project={proj}
            onViewSteps={() => setSelected(proj)}
            onBuildIt={() =>
              navigate('/builds', { state: { title: proj.title, language: proj.language, code: proj.starter_code } })
            }
          />
        ))}
      </div>

      <ProjectModal
        project={selected}
        onClose={() => setSelected(null)}
        onLaunch={() =>
          selected &&
          navigate('/builds', { state: { title: selected.title, language: selected.language, code: selected.starter_code } })
        }
      />
    </div>
  );
}
