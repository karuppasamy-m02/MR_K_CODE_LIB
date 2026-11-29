// =========================================================================
// MR K CODE LIBRARY - DASHBOARD PAGE
// =========================================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Library,
  Terminal,
  Globe,
  Database,
  ArrowRight,
  Bookmark,
  Layers,
  Key,
  Clock,
  Copy,
  Check,
} from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { useIntegrationStore } from '../store/useIntegrationStore';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { LANGUAGES } from '../data/languages';
import { ProjectRecord } from '../types';
import { copyToClipboard } from '../utils/zipExporter';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, favorites, toggleFavorite, setLanguage, setSearchQuery } = useProjectStore();
  const { workspaceProjects } = useWorkspaceStore();
  const { integrations, logs, stats } = useIntegrationStore();

  const [activeModalProject, setActiveModalProject] = useState<ProjectRecord | null>(null);
  const [quickSearch, setQuickSearch] = useState('');
  const [copiedCurl, setCopiedCurl] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      setSearchQuery(quickSearch.trim());
      navigate('/library');
    }
  };

  const sampleCurl = `curl -X POST "http://localhost:3001/api/v1/projects/search" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: mrk_live_demo_ai_agent_key_2026" \\
  -d '{"action":"search_projects","language":"react","keywords":["auth","dashboard"]}'`;

  const topProjects = projects.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Top Banner & Fast Search */}
      <div className="bg-gradient-to-r from-[#111520] via-[#141A28] to-[#111520] border border-[#232936] rounded-2xl p-6 lg:p-8 relative overflow-hidden shadow-xl">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
              MR K CODE LIBRARY COMMAND CENTER
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              SQLite Active
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-mono">
            Centralized Code Repository for External AI Agents
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Search 520+ stored production projects or query the library programmatically using REST APIs.
          </p>

          <form onSubmit={handleSearchSubmit} className="mt-5 flex items-center gap-2">
            <div className="relative flex-1">
              <Terminal className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400" />
              <input
                type="text"
                placeholder="Search projects by language, category, framework, or algorithm keywords..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                className="w-full bg-[#0A0D14] border border-[#232936] focus:border-indigo-500/60 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold font-mono transition-colors flex items-center gap-1.5 shrink-0 shadow-lg shadow-indigo-600/30"
            >
              <span>Search</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-[#111520] border border-[#232936] rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
            <Library className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white font-mono">{projects.length || 520}</div>
            <div className="text-[11px] text-slate-400 font-mono">Stored Projects</div>
          </div>
        </div>

        <div className="p-4 bg-[#111520] border border-[#232936] rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white font-mono">16+</div>
            <div className="text-[11px] text-slate-400 font-mono">Languages Indexed</div>
          </div>
        </div>

        <div className="p-4 bg-[#111520] border border-[#232936] rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-600/20 text-cyan-400 flex items-center justify-center">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white font-mono">{integrations.length || 1}</div>
            <div className="text-[11px] text-slate-400 font-mono">Connected Agents</div>
          </div>
        </div>

        <div className="p-4 bg-[#111520] border border-[#232936] rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600/20 text-amber-400 flex items-center justify-center">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-white font-mono">{favorites.length}</div>
            <div className="text-[11px] text-slate-400 font-mono">Bookmarked Projects</div>
          </div>
        </div>
      </div>

      {/* Quick Agent API Curl Generator */}
      <div className="p-5 bg-[#111520] border border-[#232936] rounded-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
              Quick External Agent Integration Example (cURL / Python)
            </h3>
          </div>
          <button
            onClick={async () => {
              const ok = await copyToClipboard(sampleCurl);
              if (ok) {
                setCopiedCurl(true);
                setTimeout(() => setCopiedCurl(false), 2000);
              }
            }}
            className="flex items-center gap-1 text-xs font-mono text-slate-400 hover:text-white"
          >
            {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCurl ? 'Copied' : 'Copy cURL'}</span>
          </button>
        </div>

        <div className="bg-[#0A0D14] border border-[#232936] rounded-xl p-3 font-mono text-xs text-indigo-300 overflow-x-auto">
          <pre>{sampleCurl}</pre>
        </div>
      </div>

      {/* Language Quick Jumps */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase font-mono tracking-wider text-slate-400">
            Browse by Language
          </h2>
          <button
            onClick={() => navigate('/library')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-mono"
          >
            All Languages →
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {LANGUAGES.slice(0, 10).map((l) => (
            <button
              key={l.id}
              onClick={() => {
                setLanguage(l.name);
                navigate('/library');
              }}
              className="px-3.5 py-2 rounded-xl bg-[#111520] hover:bg-[#141A28] border border-[#232936] hover:border-indigo-500/40 text-xs font-mono text-slate-300 flex items-center gap-2 transition-colors shrink-0"
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
              <span>{l.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Popular Projects Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Popular Stored Repositories</h2>
            <p className="text-xs text-slate-400 font-mono">Production codebases with full implementation files and test suites</p>
          </div>
          <button
            onClick={() => navigate('/library')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-mono"
          >
            Explore All 500+ →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {topProjects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              isFavorite={favorites.includes(p.id)}
              onToggleFavorite={toggleFavorite}
              onOpenDetails={setActiveModalProject}
            />
          ))}
        </div>
      </div>

      {/* Detail Modal */}
      <ProjectModal
        project={activeModalProject}
        isOpen={!!activeModalProject}
        onClose={() => setActiveModalProject(null)}
        isFavorite={activeModalProject ? favorites.includes(activeModalProject.id) : false}
        onToggleFavorite={toggleFavorite}
      />
    </div>
  );
};
