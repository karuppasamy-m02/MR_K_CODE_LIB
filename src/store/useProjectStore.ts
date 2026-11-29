// =========================================================================
// Projects Store (Zustand)
// Manages 500+ project browsing, filters, search, sorting, and favorites
// =========================================================================

import { create } from 'zustand';
import { ProjectRecord } from '../types';
import { repository } from '../db/repository';
import { initializeProjectLibrary } from '../data/projectSeeder';

interface ProjectState {
  projects: ProjectRecord[];
  filteredProjects: ProjectRecord[];
  isLoading: boolean;
  selectedCategory: string;
  selectedLanguage: string;
  selectedDifficulty: string;
  searchQuery: string;
  sortBy: 'stars' | 'newest' | 'views' | 'title';
  page: number;
  pageSize: number;
  favorites: string[];
  activeProject: ProjectRecord | null;

  initLibrary: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setCategory: (cat: string) => void;
  setLanguage: (lang: string) => void;
  setDifficulty: (diff: string) => void;
  setSortBy: (sort: 'stars' | 'newest' | 'views' | 'title') => void;
  setPage: (page: number) => void;
  toggleFavorite: (projectId: string) => Promise<void>;
  setActiveProject: (proj: ProjectRecord | null) => void;
  applyFilters: () => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  filteredProjects: [],
  isLoading: true,
  selectedCategory: 'all',
  selectedLanguage: 'all',
  selectedDifficulty: 'all',
  searchQuery: '',
  sortBy: 'stars',
  page: 1,
  pageSize: 18,
  favorites: [],
  activeProject: null,

  initLibrary: async () => {
    set({ isLoading: true });
    try {
      const projects = await initializeProjectLibrary();
      const favorites = await repository.getFavoriteIds();
      set({ projects, favorites, isLoading: false });
      get().applyFilters();
    } catch (err) {
      console.error('Failed to init project library:', err);
      set({ isLoading: false });
    }
  },

  setSearchQuery: (searchQuery) => {
    set({ searchQuery, page: 1 });
    get().applyFilters();
  },

  setCategory: (selectedCategory) => {
    set({ selectedCategory, page: 1 });
    get().applyFilters();
  },

  setLanguage: (selectedLanguage) => {
    set({ selectedLanguage, page: 1 });
    get().applyFilters();
  },

  setDifficulty: (selectedDifficulty) => {
    set({ selectedDifficulty, page: 1 });
    get().applyFilters();
  },

  setSortBy: (sortBy) => {
    set({ sortBy, page: 1 });
    get().applyFilters();
  },

  setPage: (page) => {
    set({ page });
  },

  toggleFavorite: async (projectId: string) => {
    await repository.toggleFavorite(projectId);
    const favorites = await repository.getFavoriteIds();
    set({ favorites });
  },

  setActiveProject: (activeProject) => {
    set({ activeProject });
  },

  applyFilters: () => {
    const { projects, selectedCategory, selectedLanguage, selectedDifficulty, searchQuery, sortBy } = get();

    let result = [...projects];

    if (selectedCategory !== 'all') {
      result = result.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase() || (p as any).categoryId === selectedCategory
      );
    }

    if (selectedLanguage !== 'all') {
      result = result.filter(
        (p) => p.language.toLowerCase() === selectedLanguage.toLowerCase() || (p as any).languageId === selectedLanguage
      );
    }

    if (selectedDifficulty !== 'all') {
      result = result.filter((p) => p.difficulty.toLowerCase() === selectedDifficulty.toLowerCase());
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.language.toLowerCase().includes(q) ||
          p.framework.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }

    if (sortBy === 'stars') {
      result.sort((a, b) => b.stars - a.stars);
    } else if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sortBy === 'views') {
      result.sort((a, b) => b.views - a.views);
    } else if (sortBy === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    }

    set({ filteredProjects: result });
  },
}));
