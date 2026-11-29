// =========================================================================
// Repository Pattern Abstraction
// Bridges UI to Local IndexedDB/SQLite persistence with clean future backend swap
// =========================================================================

import { idbStorage } from './indexedDBStorage';
import { ProjectRecord, WorkspaceProject } from '../types';

export interface ProjectFilterOptions {
  category?: string;
  language?: string;
  difficulty?: string;
  searchQuery?: string;
  sortBy?: 'stars' | 'newest' | 'title' | 'views';
}

export class Repository {
  // -------------------------------------------------------------
  // PROJECTS
  // -------------------------------------------------------------
  async getProjects(filter?: ProjectFilterOptions): Promise<ProjectRecord[]> {
    let projects = await idbStorage.getAll<ProjectRecord>('projects');

    if (!filter) return projects;

    if (filter.category && filter.category !== 'all') {
      projects = projects.filter((p) => p.category.toLowerCase() === filter.category?.toLowerCase());
    }

    if (filter.language && filter.language !== 'all') {
      projects = projects.filter((p) => p.language.toLowerCase() === filter.language?.toLowerCase());
    }

    if (filter.difficulty && filter.difficulty !== 'all') {
      projects = projects.filter((p) => p.difficulty.toLowerCase() === filter.difficulty?.toLowerCase());
    }

    if (filter.searchQuery && filter.searchQuery.trim() !== '') {
      const q = filter.searchQuery.toLowerCase().trim();
      projects = projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.keywords.some((k) => k.toLowerCase().includes(q)) ||
          p.language.toLowerCase().includes(q) ||
          p.framework.toLowerCase().includes(q)
      );
    }

    if (filter.sortBy) {
      if (filter.sortBy === 'stars') {
        projects.sort((a, b) => b.stars - a.stars);
      } else if (filter.sortBy === 'newest') {
        projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      } else if (filter.sortBy === 'views') {
        projects.sort((a, b) => b.views - a.views);
      } else if (filter.sortBy === 'title') {
        projects.sort((a, b) => a.title.localeCompare(b.title));
      }
    }

    return projects;
  }

  async getProjectById(id: string): Promise<ProjectRecord | undefined> {
    return idbStorage.get<ProjectRecord>('projects', id);
  }

  async saveProject(project: ProjectRecord): Promise<void> {
    await idbStorage.put('projects', project);
  }

  async saveProjectsBulk(projects: ProjectRecord[]): Promise<void> {
    await idbStorage.putBulk('projects', projects);
  }

  async deleteProject(id: string): Promise<void> {
    await idbStorage.delete('projects', id);
  }

  async getProjectCount(): Promise<number> {
    return idbStorage.count('projects');
  }

  // -------------------------------------------------------------
  // FAVORITES
  // -------------------------------------------------------------
  async getFavoriteIds(): Promise<string[]> {
    const favs = await idbStorage.getAll<{ id: string; projectId: string }>('favorites');
    return favs.map((f) => f.projectId);
  }

  async toggleFavorite(projectId: string): Promise<boolean> {
    const existing = await idbStorage.get<{ id: string; projectId: string }>('favorites', projectId);
    if (existing) {
      await idbStorage.delete('favorites', projectId);
      return false;
    } else {
      await idbStorage.put('favorites', { id: projectId, projectId, createdAt: new Date().toISOString() });
      return true;
    }
  }

  async isFavorite(projectId: string): Promise<boolean> {
    const existing = await idbStorage.get('favorites', projectId);
    return !!existing;
  }

  // -------------------------------------------------------------
  // WORKSPACE PROJECTS
  // -------------------------------------------------------------
  async getWorkspaceProjects(): Promise<WorkspaceProject[]> {
    const list = await idbStorage.getAll<WorkspaceProject>('workspace');
    return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  async getWorkspaceProjectById(id: string): Promise<WorkspaceProject | undefined> {
    return idbStorage.get<WorkspaceProject>('workspace', id);
  }

  async saveWorkspaceProject(project: WorkspaceProject): Promise<void> {
    await idbStorage.put('workspace', project);
  }

  async deleteWorkspaceProject(id: string): Promise<void> {
    await idbStorage.delete('workspace', id);
  }
}

export const repository = new Repository();
