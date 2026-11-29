// =========================================================================
// Workspace Store (Zustand)
// Personal coding workspace: projects, files, Monaco editor tabs, and persistence
// =========================================================================

import { create } from 'zustand';
import { WorkspaceProject, ProjectFile } from '../types';
import { repository } from '../db/repository';
import { downloadProjectAsZip } from '../utils/zipExporter';

interface WorkspaceState {
  workspaceProjects: WorkspaceProject[];
  activeProject: WorkspaceProject | null;
  activeFile: ProjectFile | null;
  openFiles: ProjectFile[];
  isDirty: boolean;
  isLoading: boolean;

  initWorkspace: () => Promise<void>;
  selectProject: (projectId: string) => void;
  saveProject: (project: WorkspaceProject) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  duplicateProject: (projectId: string) => Promise<void>;
  selectFile: (file: ProjectFile) => void;
  closeFile: (filePath: string) => void;
  updateFileContent: (newContent: string) => void;
  createFile: (filePath: string) => void;
  deleteFile: (filePath: string) => void;
  exportProjectZip: (projectId?: string) => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaceProjects: [],
  activeProject: null,
  activeFile: null,
  openFiles: [],
  isDirty: false,
  isLoading: true,

  initWorkspace: async () => {
    set({ isLoading: true });
    try {
      const list = await repository.getWorkspaceProjects();
      const active = list[0] || null;
      const initialFile = active?.files[0] || null;
      set({
        workspaceProjects: list,
        activeProject: active,
        activeFile: initialFile,
        openFiles: initialFile ? [initialFile] : [],
        isLoading: false,
      });
    } catch (err) {
      console.error('Failed to load workspace:', err);
      set({ isLoading: false });
    }
  },

  selectProject: (projectId: string) => {
    const { workspaceProjects } = get();
    const proj = workspaceProjects.find((p) => p.id === projectId);
    if (proj) {
      const firstFile = proj.files[0] || null;
      set({
        activeProject: proj,
        activeFile: firstFile,
        openFiles: firstFile ? [firstFile] : [],
        isDirty: false,
      });
    }
  },

  saveProject: async (project: WorkspaceProject) => {
    await repository.saveWorkspaceProject(project);
    const list = await repository.getWorkspaceProjects();
    set({ workspaceProjects: list, activeProject: project, isDirty: false });
  },

  deleteProject: async (projectId: string) => {
    await repository.deleteWorkspaceProject(projectId);
    const list = await repository.getWorkspaceProjects();
    const nextActive = list[0] || null;
    const nextFile = nextActive?.files[0] || null;
    set({
      workspaceProjects: list,
      activeProject: nextActive,
      activeFile: nextFile,
      openFiles: nextFile ? [nextFile] : [],
    });
  },

  duplicateProject: async (projectId: string) => {
    const { workspaceProjects } = get();
    const source = workspaceProjects.find((p) => p.id === projectId);
    if (!source) return;

    const copy: WorkspaceProject = {
      ...source,
      id: `proj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: `${source.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await repository.saveWorkspaceProject(copy);
    const list = await repository.getWorkspaceProjects();
    set({ workspaceProjects: list, activeProject: copy });
  },

  selectFile: (file: ProjectFile) => {
    const { openFiles } = get();
    const exists = openFiles.some((f) => f.path === file.path);
    set({
      activeFile: file,
      openFiles: exists ? openFiles : [...openFiles, file],
    });
  },

  closeFile: (filePath: string) => {
    const { openFiles, activeFile } = get();
    const remaining = openFiles.filter((f) => f.path !== filePath);
    let nextActive = activeFile;
    if (activeFile?.path === filePath) {
      nextActive = remaining[0] || null;
    }
    set({
      openFiles: remaining,
      activeFile: nextActive,
    });
  },

  updateFileContent: (newContent: string) => {
    const { activeFile, activeProject, openFiles } = get();
    if (!activeFile || !activeProject) return;

    const updatedFile: ProjectFile = { ...activeFile, content: newContent, size: newContent.length };
    const updatedFiles = activeProject.files.map((f) => (f.path === activeFile.path ? updatedFile : f));
    const updatedOpenFiles = openFiles.map((f) => (f.path === activeFile.path ? updatedFile : f));
    const updatedProject: WorkspaceProject = {
      ...activeProject,
      files: updatedFiles,
      updatedAt: new Date().toISOString(),
    };

    set({
      activeFile: updatedFile,
      openFiles: updatedOpenFiles,
      activeProject: updatedProject,
      isDirty: true,
    });
  },

  createFile: (filePath: string) => {
    const { activeProject } = get();
    if (!activeProject || !filePath.trim()) return;

    const ext = filePath.split('.').pop() || 'txt';
    const newFile: ProjectFile = {
      path: filePath,
      name: filePath.split('/').pop() || filePath,
      content: `// New file: ${filePath}\n`,
      language: ext === 'ts' || ext === 'tsx' ? 'typescript' : ext === 'py' ? 'python' : 'plaintext',
      size: 0,
    };

    const updatedFiles = [...activeProject.files, newFile];
    const updatedProject: WorkspaceProject = {
      ...activeProject,
      files: updatedFiles,
      updatedAt: new Date().toISOString(),
    };

    repository.saveWorkspaceProject(updatedProject);
    set({
      activeProject: updatedProject,
      activeFile: newFile,
      openFiles: [...get().openFiles, newFile],
    });
  },

  deleteFile: (filePath: string) => {
    const { activeProject, openFiles } = get();
    if (!activeProject) return;

    const updatedFiles = activeProject.files.filter((f) => f.path !== filePath);
    const updatedOpenFiles = openFiles.filter((f) => f.path !== filePath);
    const nextFile = updatedFiles[0] || null;

    const updatedProject: WorkspaceProject = {
      ...activeProject,
      files: updatedFiles,
      updatedAt: new Date().toISOString(),
    };

    repository.saveWorkspaceProject(updatedProject);
    set({
      activeProject: updatedProject,
      openFiles: updatedOpenFiles,
      activeFile: nextFile,
    });
  },

  exportProjectZip: async (projectId?: string) => {
    const { activeProject, workspaceProjects } = get();
    const target = projectId ? workspaceProjects.find((p) => p.id === projectId) : activeProject;
    if (!target) return;
    await downloadProjectAsZip(target.title, target.files);
  },
}));
