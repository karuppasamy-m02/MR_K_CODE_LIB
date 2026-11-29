// =========================================================================
// Code Library Page
// 1,000+ Projects searchable repository with pagination, filters, Monaco view
// =========================================================================

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProjectFilters } from '../components/projects/ProjectFilters';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { useProjectStore } from '../store/useProjectStore';
import { ProjectRecord } from '../types';
import { ChevronLeft, ChevronRight, Layers, Sparkles, AlertCircle } from 'lucide-react';

export const CodeLibraryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    filteredProjects,
    projects,
    isLoading,
    page,
    pageSize,
    setPage,
    setLanguage,
    setCategory,
    setSearchQuery,
    favorites,
    toggleFavorite,
  } = useProjectStore();

  const [activeProject, setActiveProject] = useState<ProjectRecord | null>(null);

  // Sync URL search params with store on mount
  useEffect(() => {
    const langParam = searchParams.get('language');
    const catParam = searchParams.get('category');
    const qParam = searchParams.get('q');

    if (langParam) setLanguage(langParam);
    if (catParam) setCategory(catParam);
    if (qParam) setSearchQuery(qParam);
  }, []);

  const totalPages = Math.ceil(filteredProjects.length / pageSize) || 1;
  const paginatedProjects = filteredProjects.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#232936]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>1,000+ Production Code Library</span>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {filteredProjects.length} Verified
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete, runnable software projects across 15 programming languages with multi-file architectures.
          </p>
        </div>
      </div>

      {/* Filter Component */}
      <ProjectFilters />

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 bg-[#111520] border border-[#232936] rounded-xl p-5 animate-pulse space-y-4"
            >
              <div className="h-4 bg-slate-800 rounded w-1/3" />
              <div className="h-6 bg-slate-800 rounded w-3/4" />
              <div className="h-16 bg-slate-800 rounded w-full" />
              <div className="h-4 bg-slate-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : paginatedProjects.length === 0 ? (
        /* Empty State */
        <div className="p-12 text-center bg-[#111520] border border-[#232936] rounded-xl">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white">No matching projects found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Try adjusting your search query, difficulty, or programming language filters.
          </p>
        </div>
      ) : (
        /* Project Grid */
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
            {Math.min(page * pageSize, filteredProjects.length)} of {filteredProjects.length} projects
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

      {/* Project Details Modal */}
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
