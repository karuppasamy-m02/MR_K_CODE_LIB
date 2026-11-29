// =========================================================================
// MR K CODE LIBRARY 4.0 - WEB DEVELOPMENT RESOURCE PLATFORM
// 1,000+ Web Development Resources across all 16 Category Ecosystems:
// HTML, CSS, JavaScript, Bootstrap 5, Tailwind CSS, React, TypeScript, Next.js,
// UI Components, Animations, Complete Websites, Auth UI, APIs, Utilities, etc.
// =========================================================================

import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useProjectStore } from '../store/useProjectStore';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { ProjectRecord } from '../types';
import {
  Globe,
  Code2,
  FileCode,
  Layout,
  Palette,
  Terminal,
  Cpu,
  Sparkles,
  Lock,
  Layers,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  X,
  Play,
} from 'lucide-react';

const RESOURCE_CATEGORIES = [
  'All 16 Categories',
  'HTML Resources',
  'CSS Resources',
  'JavaScript',
  'Bootstrap',
  'Tailwind CSS',
  'React',
  'TypeScript',
  'Next.js',
  'UI Component Library',
  'Animations and Effects',
  'Complete Website Projects',
  'Authentication and Security UI',
  'API and Web Integration',
  'Frontend Tools and Utilities',
  'Responsive Design',
  'Development Resources',
];

const RESOURCE_TYPES = [
  { id: 'all', label: 'All Types' },
  { id: 'project', label: 'Full Projects' },
  { id: 'component', label: 'UI Components' },
  { id: 'snippet', label: 'Code Snippets' },
];

export const WebDevelopmentLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { projects, favorites, toggleFavorite } = useProjectStore();

  const [activeCategory, setActiveCategory] = useState<string>('All 16 Categories');
  const [activeType, setActiveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'stars' | 'newest' | 'views' | 'title'>('stars');
  const [page, setPage] = useState<number>(1);
  const pageSize = 18;

  const [activeModalProject, setActiveModalProject] = useState<ProjectRecord | null>(null);

  // Filter Web Development resources and projects
  const webResources = useMemo(() => {
    return projects.filter(
      (p) =>
        p.id.startsWith('mrk_res_') ||
        p.id.startsWith('mrk_web_') ||
        p.id.startsWith('mrk_auth_') ||
        p.category === 'Web Development' ||
        (p as any).categoryId === 'web-development' ||
        RESOURCE_CATEGORIES.includes(p.category)
    );
  }, [projects]);

  // Combined Filters: Category + Resource Type + Search Query + Sorting
  const filteredResources = useMemo(() => {
    let list = [...webResources];

    if (activeCategory !== 'All 16 Categories') {
      list = list.filter(
        (p) =>
          p.category.toLowerCase() === activeCategory.toLowerCase() ||
          (p as any).subcategory?.toLowerCase() === activeCategory.toLowerCase()
      );
    }

    if (activeType !== 'all') {
      list = list.filter((p) => (p as any).resourceType === activeType);
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.framework?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'stars') list.sort((a, b) => b.stars - a.stars);
    else if (sortBy === 'newest')
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else if (sortBy === 'views') list.sort((a, b) => b.views - a.views);
    else if (sortBy === 'title') list.sort((a, b) => a.title.localeCompare(b.title));

    return list;
  }, [webResources, activeCategory, activeType, searchQuery, sortBy]);

  const totalPages = Math.ceil(filteredResources.length / pageSize) || 1;
  const paginatedList = filteredResources.slice((page - 1) * pageSize, page * pageSize);

  const previewCount = useMemo(
    () => webResources.filter((r) => (r as any).isPreviewReady).length,
    [webResources]
  );

  return (
    <div className="space-y-6">
      {/* V4 Platform Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-950/40 via-[#111520] to-[#0A0D14] border border-[#232936] rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="relative z-10 max-w-4xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono">
            <Globe className="w-3.5 h-3.5" />
            <span>MR K Web Development 4.0 • 1,000+ Verified Resources</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Web Development Resource & Component Platform
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
            A comprehensive ecosystem of complete website projects, Bootstrap 5 templates, Tailwind components, React hooks, Next.js App Router patterns, TypeScript architectures, animations, and reusable code snippets with live isolated previews.
          </p>

          <div className="flex flex-wrap gap-3 pt-2 text-xs font-mono">
            <span className="px-3 py-1 rounded-lg bg-[#0A0D14] border border-[#232936] text-slate-300">
              Total Resources: <strong className="text-white">{webResources.length}</strong>
            </span>
            <span className="px-3 py-1 rounded-lg bg-[#0A0D14] border border-[#232936] text-emerald-400">
              Live Preview Ready: <strong>{previewCount}</strong>
            </span>
            <span className="px-3 py-1 rounded-lg bg-[#0A0D14] border border-[#232936] text-amber-400">
              16 Comprehensive Categories
            </span>
          </div>
        </div>
      </div>

      {/* 16 Category Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {RESOURCE_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-[#111520] text-slate-400 hover:text-slate-200 border border-[#232936] hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-[#111520] border border-[#232936] rounded-xl p-4 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search Bootstrap, Tailwind, React, HTML5, animations, or utilities..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0A0D14] border border-[#232936] focus:border-indigo-500/60 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Resource Type Switcher (Projects, Components, Snippets) */}
          <div className="flex items-center bg-[#0A0D14] p-1 rounded-lg border border-[#232936] w-full sm:w-auto">
            {RESOURCE_TYPES.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setActiveType(t.id);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                  activeType === t.id ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-[#0A0D14] border border-[#232936] px-3 py-2 rounded-lg w-full sm:w-auto">
            <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs text-slate-200 outline-none cursor-pointer font-mono"
            >
              <option value="stars" className="bg-[#111520]">Most Popular (Stars)</option>
              <option value="newest" className="bg-[#111520]">Newest Additions</option>
              <option value="views" className="bg-[#111520]">Most Viewed</option>
              <option value="title" className="bg-[#111520]">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      {paginatedList.length === 0 ? (
        <div className="p-12 text-center bg-[#111520] border border-[#232936] rounded-xl">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No matching resources found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Try adjusting your search criteria, category selection, or resource type filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedList.map((resource) => (
            <ProjectCard
              key={resource.id}
              project={resource}
              isFavorite={favorites.includes(resource.id)}
              onToggleFavorite={toggleFavorite}
              onOpenDetails={() => navigate(`/projects/${resource.id}`)}
            />
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-6 border-t border-[#232936] text-xs font-mono text-slate-400 select-none">
          <div>
            Showing {(page - 1) * pageSize + 1} -{' '}
            {Math.min(page * pageSize, filteredResources.length)} of {filteredResources.length} resources
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(page - 1, 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-[#232936] bg-[#111520] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>

            <span className="px-3 py-1.5 text-slate-300 font-semibold">
              {page} / {totalPages}
            </span>

            <button
              onClick={() => setPage(Math.min(page + 1, totalPages))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg border border-[#232936] bg-[#111520] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {activeModalProject && (
        <ProjectModal
          isOpen={!!activeModalProject}
          project={activeModalProject}
          isFavorite={favorites.includes(activeModalProject.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setActiveModalProject(null)}
        />
      )}
    </div>
  );
};
