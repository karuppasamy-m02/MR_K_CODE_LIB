// =========================================================================
// Project Filters Bar
// Filter 500+ projects by language, category, difficulty, search query, sorting
// =========================================================================

import React from 'react';
import { Search, Filter, ArrowUpDown } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { LANGUAGES } from '../../data/languages';
import { useProjectStore } from '../../store/useProjectStore';

export const ProjectFilters: React.FC = () => {
  const {
    selectedCategory,
    setCategory,
    selectedLanguage,
    setLanguage,
    selectedDifficulty,
    setDifficulty,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
  } = useProjectStore();

  return (
    <div className="bg-[#111520] border border-[#232936] rounded-xl p-4 mb-6 shadow-md space-y-4">
      {/* Top Search & Sort Row */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by project title, description, tags, keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0A0D14] border border-[#232936] focus:border-indigo-500/60 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-[#0A0D14] border border-[#232936] px-3 py-2 rounded-lg">
            <ArrowUpDown className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs text-slate-200 outline-none cursor-pointer"
            >
              <option value="stars" className="bg-[#111520]">Most Popular (Stars)</option>
              <option value="newest" className="bg-[#111520]">Newest Releases</option>
              <option value="views" className="bg-[#111520]">Most Viewed</option>
              <option value="title" className="bg-[#111520]">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filter Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Category Selector */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Category</label>
          <select
            value={selectedCategory}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-[#0A0D14] border border-[#232936] text-xs text-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-indigo-500/60 cursor-pointer"
          >
            <option value="all">All 20 Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.name} className="bg-[#111520]">
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Language Selector */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Programming Language</label>
          <select
            value={selectedLanguage}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full bg-[#0A0D14] border border-[#232936] text-xs text-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-indigo-500/60 cursor-pointer"
          >
            <option value="all">All 20 Languages</option>
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.name} className="bg-[#111520]">
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Selector */}
        <div>
          <label className="block text-[11px] font-mono text-slate-400 mb-1">Difficulty Level</label>
          <select
            value={selectedDifficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full bg-[#0A0D14] border border-[#232936] text-xs text-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-indigo-500/60 cursor-pointer"
          >
            <option value="all">All Difficulty Levels</option>
            <option value="Beginner" className="bg-[#111520]">Beginner</option>
            <option value="Intermediate" className="bg-[#111520]">Intermediate</option>
            <option value="Advanced" className="bg-[#111520]">Advanced</option>
            <option value="Expert" className="bg-[#111520]">Expert</option>
          </select>
        </div>
      </div>
    </div>
  );
};
