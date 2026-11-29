// =========================================================================
// Project Card Component
// Displays project summary, language badge, difficulty pill, stats, actions
// =========================================================================

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, GitFork, Eye, Download, Code, Bookmark, Check, Play, Sliders } from 'lucide-react';
import { ProjectRecord } from '../../types';
import { downloadProjectAsZip } from '../../utils/zipExporter';

interface ProjectCardProps {
  project: ProjectRecord;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpenDetails: (project: ProjectRecord) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isFavorite,
  onToggleFavorite,
  onOpenDetails,
}) => {
  const navigate = useNavigate();

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Beginner':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'Intermediate':
        return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
      case 'Advanced':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'Expert':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    downloadProjectAsZip(project.title, project.files);
  };

  return (
    <div
      onClick={() => onOpenDetails(project)}
      className="group relative bg-[#111520] hover:bg-[#141A28] border border-[#232936] hover:border-indigo-500/50 rounded-xl p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer shadow-lg hover:shadow-indigo-500/10"
    >
      <div>
        {/* Top Header: Category & Favorite */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-[#171C2B] px-2 py-0.5 rounded border border-[#2D3546]">
              {project.category}
            </span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${getDifficultyColor(project.difficulty)}`}>
              {project.difficulty}
            </span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(project.id);
            }}
            className={`p-1.5 rounded-lg transition-colors ${
              isFavorite
                ? 'text-amber-400 bg-amber-500/10'
                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800'
            }`}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? 'fill-amber-400' : ''}`} />
          </button>
        </div>

        {/* Project Title */}
        <h3 className="text-base font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1 mb-2">
          {project.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
          {project.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-mono bg-[#0B0F17] text-slate-400 px-2 py-0.5 rounded border border-[#1F2636]"
            >
              #{tag}
            </span>
          ))}
          {project.tags.length > 3 && (
            <span className="text-[10px] font-mono text-slate-500 self-center">
              +{project.tags.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Footer Info: Language, Stats, Actions */}
      <div className="pt-3 border-t border-[#1C2333] flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-400" />
          <span className="font-mono text-slate-300 font-medium">{project.language}</span>
          <span className="text-slate-600">•</span>
          <span className="text-[11px] text-slate-500 truncate max-w-[100px]">{project.framework}</span>
        </div>

        <div className="flex items-center gap-2">
          {((project as any).isPreviewReady || (project as any).previewHtml) && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/projects/${project.id}`);
              }}
              className="p-1.5 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 text-indigo-400 hover:text-white rounded-md transition-colors flex items-center gap-1 text-[11px] font-mono"
              title="Open Live Preview & Studio"
            >
              <Play className="w-3 h-3 fill-current" />
              <span className="hidden sm:inline">Preview</span>
            </button>
          )}

          <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
            <Star className="w-3 h-3 text-amber-400/80 fill-amber-400/20" />
            <span>{project.stars}</span>
          </div>

          <button
            onClick={handleDownload}
            className="p-1.5 hover:bg-indigo-600/20 text-slate-400 hover:text-indigo-300 rounded-md transition-colors"
            title="Download ZIP"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
