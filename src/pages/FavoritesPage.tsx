// =========================================================================
// Favorites Page
// Displays bookmarked projects with instant download and Monaco code inspect
// =========================================================================

import React, { useState } from 'react';
import { Bookmark, FolderGit2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProjectStore } from '../store/useProjectStore';
import { ProjectCard } from '../components/projects/ProjectCard';
import { ProjectModal } from '../components/projects/ProjectModal';
import { ProjectRecord } from '../types';

export const FavoritesPage: React.FC = () => {
  const { projects, favorites, toggleFavorite } = useProjectStore();
  const [activeModalProject, setActiveModalProject] = useState<ProjectRecord | null>(null);

  const favoriteProjects = projects.filter((p) => favorites.includes(p.id));

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex items-center justify-between pb-3 border-b border-[#232936]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Bookmark className="w-6 h-6 text-amber-400 fill-amber-400" />
            <span>Saved Favorite Projects</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Quickly access your bookmarked repositories, inspect source files, and download offline ZIP archives.
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full">
          {favoriteProjects.length} Bookmarked
        </span>
      </div>

      {favoriteProjects.length === 0 ? (
        <div className="p-16 text-center bg-[#111520] border border-[#232936] rounded-2xl space-y-4">
          <Bookmark className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-lg font-bold text-white">No Favorite Projects Yet</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Browse through the 500+ projects in the Code Library and click the bookmark star to save projects for quick reference.
          </p>
          <Link
            to="/library"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            <span>Browse Code Library</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favoriteProjects.map((p) => (
            <ProjectCard
              key={p.id}
              project={p}
              isFavorite={true}
              onToggleFavorite={toggleFavorite}
              onOpenDetails={setActiveModalProject}
            />
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <ProjectModal
        project={activeModalProject}
        isOpen={!!activeModalProject}
        onClose={() => setActiveModalProject(null)}
        isFavorite={true}
        onToggleFavorite={toggleFavorite}
      />
    </div>
  );
};
