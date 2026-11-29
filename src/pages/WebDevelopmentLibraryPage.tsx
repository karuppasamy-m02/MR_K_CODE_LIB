// =========================================================================
// Web Development Library Page (/library/web-development)
// 400+ Web Projects & 120+ Login/Authentication UI Templates with Style Filters
// =========================================================================

import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProjectStore } from '../store/useProjectStore';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { ProjectRecord } from '../types';
import {
  Globe,
  Lock,
  Layers,
  Palette,
  Layout,
  Search,
  Filter,
  ArrowUpDown,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  X,
} from 'lucide-react';

const SUBCATEGORIES = [
  'All Web Projects',
  'Login Pages',
  'Signup Pages',
  'Authentication UI',
  'Landing Pages',
  'Portfolio Websites',
  'Admin Dashboards',
  'E-commerce',
  'Web Applications',
  'UI Components',
  'React Projects',
  'HTML/CSS Projects',
  'JavaScript Projects',
];

const DESIGN_STYLES = [
  'All Styles',
  'Minimal',
  'Modern',
  'Glassmorphism',
  'Neumorphism',
  'Gradient',
  'Dark',
  'Light',
  'Corporate',
  'Creative',
  'Animated',
  'Split-screen',
  'Material-inspired',
];

export const WebDevelopmentLibraryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { projects, favorites, toggleFavorite } = useProjectStore();

  const [activeSubcategory, setActiveSubcategory] = useState<string>('All Web Projects');
  const [selectedStyle, setSelectedStyle] = useState<string>('All Styles');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'stars' | 'newest' | 'views' | 'title'>('stars');
  const [page, setPage] = useState<number>(1);
  const pageSize = 18;

  const [activeProject, setActiveProject] = useState<ProjectRecord | null>(null);

  // Filter Web Development projects only
  const webProjects = useMemo(() => {
    return projects.filter(
      (p) => p.category === 'Web Development' || (p as any).categoryId === 'web-development'
    );
  }, [projects]);

  // Apply Subcategory, Design Style, Search, and Theme filters
  const filteredWebProjects = useMemo(() => {
    let list = [...webProjects];

    if (activeSubcategory !== 'All Web Projects') {
      if (activeSubcategory === 'Login Pages') {
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes('login') ||
            p.description.toLowerCase().includes('login') ||
            (p as any).subcategoryId === 'authentication-ui'
        );
      } else if (activeSubcategory === 'Signup Pages') {
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes('signup') ||
            p.title.toLowerCase().includes('register') ||
            p.description.toLowerCase().includes('signup')
        );
      } else if (activeSubcategory === 'Authentication UI') {
        list = list.filter(
          (p) =>
            (p as any).subcategory === 'Authentication UI' ||
            (p as any).subcategoryId === 'authentication-ui'
        );
      } else if (activeSubcategory === 'React Projects') {
        list = list.filter((p) => p.language.toLowerCase() === 'react');
      } else if (activeSubcategory === 'HTML/CSS Projects') {
        list = list.filter(
          (p) => p.language.toLowerCase() === 'html' || p.language.toLowerCase() === 'css'
        );
      } else if (activeSubcategory === 'JavaScript Projects') {
        list = list.filter((p) => p.language.toLowerCase() === 'javascript');
      } else {
        list = list.filter(
          (p) =>
            (p as any).subcategory?.toLowerCase() === activeSubcategory.toLowerCase() ||
            (p as any).subcategoryId === activeSubcategory.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        );
      }
    }

    if (selectedStyle !== 'All Styles') {
      list = list.filter(
        (p) =>
          (p as any).designStyle?.toLowerCase() === selectedStyle.toLowerCase() ||
          p.tags?.some((t) => t.toLowerCase() === selectedStyle.toLowerCase()) ||
          p.title.toLowerCase().includes(selectedStyle.toLowerCase())
      );
    }

    if (selectedTheme !== 'all') {
      list = list.filter(
        (p) => (p as any).colorTheme?.toLowerCase() === selectedTheme.toLowerCase()
      );
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q)) ||
          p.framework?.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'stars') list.sort((a, b) => b.stars - a.stars);
    else if (sortBy === 'newest')
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else if (sortBy === 'views') list.sort((a, b) => b.views - a.views);
    else if (sortBy === 'title') list.sort((a, b) => a.title.localeCompare(b.title));

    return list;
  }, [webProjects, activeSubcategory, selectedStyle, selectedTheme, searchQuery, sortBy]);

  const totalPages = Math.ceil(filteredWebProjects.length / pageSize) || 1;
  const paginatedProjects = filteredWebProjects.slice((page - 1) * pageSize, page * pageSize);

  const authCount = useMemo(
    () =>
      webProjects.filter(
        (p) =>
          (p as any).subcategory === 'Authentication UI' ||
          (p as any).subcategoryId === 'authentication-ui'
      ).length,
    [webProjects]
  );

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-950/40 via-[#111520] to-[#0A0D14] border border-[#232936] rounded-2xl p-6 sm:p-8">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono">
            <Globe className="w-3.5 h-3.5" />
            <span>Dedicated Web Development Hub • 400+ Verified Projects</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Web Development & Authentication UI Library
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Production-tested UI templates, 120+ visual login and authentication interfaces, responsive SaaS landing pages, admin dashboards, and modular web components with live Monaco editor views and ZIP exports.
          </p>

          <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono text-slate-300">
            <div className="flex items-center gap-1.5 bg-[#0B0F17]/80 px-3 py-1 rounded-lg border border-[#232936]">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              <span>{authCount} Login & Auth Templates</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#0B0F17]/80 px-3 py-1 rounded-lg border border-[#232936]">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>{webProjects.length} Total Web Projects</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#0B0F17]/80 px-3 py-1 rounded-lg border border-[#232936]">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
              <span>HTML5 • CSS3 • React • TypeScript</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subcategory Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {SUBCATEGORIES.map((sub) => {
          const isActive = activeSubcategory === sub;
          return (
            <button
              key={sub}
              onClick={() => {
                setActiveSubcategory(sub);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'bg-[#111520] text-slate-400 hover:text-slate-200 border border-[#232936] hover:bg-slate-800'
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>

      {/* Filter Toolbar (Search + Design Style + Theme + Sort) */}
      <div className="bg-[#111520] border border-[#232936] rounded-xl p-4 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search login styles, landing pages, dashboards, UI components..."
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

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-[#0A0D14] border border-[#232936] px-3 py-2 rounded-lg">
              <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs text-slate-200 outline-none cursor-pointer font-mono"
              >
                <option value="stars" className="bg-[#111520]">Most Popular (Stars)</option>
                <option value="newest" className="bg-[#111520]">Newest Releases</option>
                <option value="views" className="bg-[#111520]">Most Viewed</option>
                <option value="title" className="bg-[#111520]">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Visual Design Style Filter Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#232936]">
          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1 flex items-center gap-1">
              <Palette className="w-3 h-3 text-indigo-400" /> Design Style (Login & UI Templates)
            </label>
            <select
              value={selectedStyle}
              onChange={(e) => {
                setSelectedStyle(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0A0D14] border border-[#232936] text-xs text-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500/60 cursor-pointer font-mono"
            >
              {DESIGN_STYLES.map((style) => (
                <option key={style} value={style} className="bg-[#111520]">
                  {style}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1 flex items-center gap-1">
              <Layout className="w-3 h-3 text-emerald-400" /> Color Theme
            </label>
            <select
              value={selectedTheme}
              onChange={(e) => {
                setSelectedTheme(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0A0D14] border border-[#232936] text-xs text-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500/60 cursor-pointer font-mono"
            >
              <option value="all">All Color Themes</option>
              <option value="dark" className="bg-[#111520]">Dark Theme</option>
              <option value="light" className="bg-[#111520]">Light Theme</option>
              <option value="gradient" className="bg-[#111520]">Gradient Theme</option>
              <option value="modern" className="bg-[#111520]">Modern Contrast</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Projects */}
      {paginatedProjects.length === 0 ? (
        <div className="p-12 text-center bg-[#111520] border border-[#232936] rounded-xl">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No matching Web Development projects found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Try adjusting your subcategory, design style, or search terms.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isFavorite={favorites.includes(project.id)}
              onToggleFavorite={toggleFavorite}
              onOpenDetails={setActiveProject}
            />
          ))}
        </div>
      )}

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-6 border-t border-[#232936] text-xs font-mono text-slate-400 select-none">
          <div>
            Showing {(page - 1) * pageSize + 1} -{' '}
            {Math.min(page * pageSize, filteredWebProjects.length)} of {filteredWebProjects.length} web projects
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

      {/* Details Modal */}
      {activeProject && (
        <ProjectModal
          isOpen={!!activeProject}
          project={activeProject}
          isFavorite={favorites.includes(activeProject.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setActiveProject(null)}
        />
      )}
    </div>
  );
};
