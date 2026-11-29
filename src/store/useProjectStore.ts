// =========================================================================
// Projects Store (Zustand)
// Manages 1,000+ project browsing, multi-filtering, search, sorting, and favorites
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
  selectedFramework: string;
  selectedTag: string;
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
  setFramework: (framework: string) => void;
  setTag: (tag: string) => void;
  setSortBy: (sort: 'stars' | 'newest' | 'views' | 'title') => void;
  setPage: (page: number) => void;
  clearAllFilters: () => void;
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
  selectedFramework: 'all',
  selectedTag: 'all',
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

  setFramework: (selectedFramework) => {
    set({ selectedFramework, page: 1 });
    get().applyFilters();
  },

  setTag: (selectedTag) => {
    set({ selectedTag, page: 1 });
    get().applyFilters();
  },

  setSortBy: (sortBy) => {
    set({ sortBy, page: 1 });
    get().applyFilters();
  },

  setPage: (page) => {
    set({ page });
  },

  clearAllFilters: () => {
    set({
      selectedCategory: 'all',
      selectedLanguage: 'all',
      selectedDifficulty: 'all',
      selectedFramework: 'all',
      selectedTag: 'all',
      searchQuery: '',
      page: 1,
    });
    get().applyFilters();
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
    const {
      projects,
      selectedCategory,
      selectedLanguage,
      selectedDifficulty,
      selectedFramework,
      selectedTag,
      searchQuery,
      sortBy,
    } = get();

    let result = [...projects];

    if (selectedCategory !== 'all') {
      const catLower = selectedCategory.toLowerCase();
      result = result.filter(
        (p) =>
          p.category.toLowerCase() === catLower ||
          (p as any).categoryId?.toLowerCase() === catLower
      );
    }

    if (selectedLanguage !== 'all') {
      const langLower = selectedLanguage.toLowerCase();
      result = result.filter(
        (p) =>
          p.language.toLowerCase() === langLower ||
          (p as any).languageId?.toLowerCase() === langLower
      );
    }

    if (selectedDifficulty !== 'all') {
      const diffLower = selectedDifficulty.toLowerCase();
      result = result.filter((p) => p.difficulty.toLowerCase() === diffLower);
    }

    if (selectedFramework !== 'all') {
      const fwLower = selectedFramework.toLowerCase();
      result = result.filter((p) => p.framework?.toLowerCase().includes(fwLower));
    }

    if (selectedTag !== 'all') {
      const tagLower = selectedTag.toLowerCase();
      result = result.filter((p) => p.tags?.some((t) => t.toLowerCase() === tagLower));
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.language.toLowerCase().includes(q) ||
          p.framework?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q)) ||
          p.keywords?.some((k) => k.toLowerCase().includes(q))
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
