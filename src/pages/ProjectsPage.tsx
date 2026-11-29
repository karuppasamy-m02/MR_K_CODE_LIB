// =========================================================================
// Projects Page (Category Showcase)
// Groups 500+ projects into 20 distinct domain categories
// =========================================================================

import React, { useState } from 'react';
import { CATEGORIES } from '../data/categories';
import { useProjectStore } from '../store/useProjectStore';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { ProjectRecord } from '../types';
import { FolderGit2, ArrowRight } from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const { projects, favorites, toggleFavorite, setCategory } = useProjectStore();
  const [selectedCat, setSelectedCat] = useState<string>(CATEGORIES[0].name);
  const [activeModalProject, setActiveModalProject] = useState<ProjectRecord | null>(null);

  const categoryProjects = projects.filter(
    (p) => p.category.toLowerCase() === selectedCat.toLowerCase()
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Project Domain Repositories</h1>
        <p className="text-xs text-slate-400 mt-1">
          Explore specialized engineering codebases cataloged across 20 distinct architectural categories.
        </p>
      </div>

      {/* Horizontal Category Badges */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCat === cat.name;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCat(cat.name)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono whitespace-nowrap transition-all border ${
                isSelected
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                  : 'bg-[#111520] hover:bg-[#141A28] border-[#232936] text-slate-400 hover:text-white'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Category Info Banner */}
      <div className="p-4 bg-[#111520] border border-[#232936] rounded-xl flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-white">{selectedCat}</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {CATEGORIES.find((c) => c.name === selectedCat)?.description}
          </p>
        </div>
        <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
          {categoryProjects.length} Projects
        </span>
      </div>

      {/* Project Cards for Selected Category */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {categoryProjects.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            isFavorite={favorites.includes(p.id)}
            onToggleFavorite={toggleFavorite}
            onOpenDetails={setActiveModalProject}
          />
        ))}
      </div>

      {/* Modal */}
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
