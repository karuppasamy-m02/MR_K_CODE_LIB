// =========================================================================
// MR K CODE LIBRARY - WORKSPACE PAGE
// Personal workspace for inspecting, editing, and packaging projects
// =========================================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  FolderGit2,
  Download,
  Copy,
  Trash2,
  Plus,
  Save,
  Check,
  FileCode,
  Layers,
  Terminal,
} from 'lucide-react';
import { useWorkspaceStore } from '../store/useWorkspaceStore';
import { MonacoCodeEditor } from '../components/editor/MonacoCodeEditor';
import { EditorTabs } from '../components/editor/EditorTabs';
import { FileTree } from '../components/editor/FileTree';

export const WorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    workspaceProjects,
    activeProject,
    activeFile,
    openFiles,
    isDirty,
    selectProject,
    saveProject,
    deleteProject,
    duplicateProject,
    selectFile,
    closeFile,
    updateFileContent,
    createFile,
    deleteFile,
    exportProjectZip,
  } = useWorkspaceStore();

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = async () => {
    if (!activeProject) return;
    await saveProject(activeProject);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#232936]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-400" />
            <span>Developer Workspace</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Inspect, modify, create files, and package downloaded project repositories with local browser persistence.
          </p>
        </div>

        <button
          onClick={() => navigate('/library')}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-mono font-medium transition-colors shadow-md shadow-indigo-600/30"
        >
          <FolderGit2 className="w-4 h-4" />
          <span>Browse Library Catalog</span>
        </button>
      </div>

      {workspaceProjects.length === 0 ? (
        <div className="p-16 text-center bg-[#111520] border border-[#232936] rounded-2xl space-y-4">
          <FolderGit2 className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-lg font-bold text-white font-mono">Workspace Ready</h2>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            You haven't imported any projects into your workspace. Browse the 500+ projects in the Code Library and open any project to edit or export.
          </p>
          <button
            onClick={() => navigate('/library')}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold font-mono transition-colors shadow-lg shadow-indigo-600/30"
          >
            Explore 500+ Projects
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Column: Project List */}
          <div className="lg:col-span-1 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono uppercase px-1">
              <span>Saved Projects ({workspaceProjects.length})</span>
            </div>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {workspaceProjects.map((p) => {
                const isSelected = activeProject?.id === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => selectProject(p.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#181F30] border-indigo-500/50 text-white shadow-md'
                        : 'bg-[#111520] hover:bg-[#141A28] border-[#232936] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <h4 className="text-xs font-semibold truncate text-slate-100">{p.title}</h4>
                      <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.2 rounded">
                        {p.files.length} files
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mt-2">
                      <span>{p.technologyStack.language}</span>
                      <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Monaco Editor */}
          <div className="lg:col-span-3 space-y-3">
            {activeProject ? (
              <>
                <div className="p-4 bg-[#111520] border border-[#232936] rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-md">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <span>{activeProject.title}</span>
                      {isDirty && (
                        <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                          Unsaved Changes
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">
                      {activeProject.technologyStack.framework}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#181F30] hover:bg-[#222B42] border border-[#2D3852] text-slate-200 rounded-lg text-xs font-mono transition-colors"
                    >
                      {savedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5 text-indigo-400" />}
                      <span>{savedSuccess ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      onClick={() => duplicateProject(activeProject.id)}
                      className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors border border-transparent hover:border-[#232936]"
                      title="Duplicate Project"
                    >
                      <Copy className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => exportProjectZip(activeProject.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-mono transition-colors shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>ZIP</span>
                    </button>

                    <button
                      onClick={() => {
                        if (confirm(`Delete project "${activeProject.title}"?`)) {
                          deleteProject(activeProject.id);
                        }
                      }}
                      className="p-2 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="h-[550px] flex bg-[#0E131F] border border-[#232936] rounded-2xl overflow-hidden shadow-2xl">
                  <FileTree
                    files={activeProject.files}
                    activeFile={activeFile}
                    onSelectFile={selectFile}
                    onCreateFile={createFile}
                    onDeleteFile={deleteFile}
                    readOnly={false}
                  />

                  <div className="flex-1 flex flex-col overflow-hidden">
                    <EditorTabs
                      openFiles={openFiles}
                      activeFile={activeFile}
                      onSelectFile={selectFile}
                      onCloseFile={closeFile}
                    />

                    <div className="flex-1 overflow-hidden">
                      {activeFile ? (
                        <MonacoCodeEditor
                          content={activeFile.content}
                          language={activeFile.language}
                          fileName={activeFile.name}
                          readOnly={false}
                          onChange={updateFileContent}
                          height="100%"
                        />
                      ) : (
                        <div className="h-full flex items-center justify-center text-slate-500 text-xs font-mono">
                          Select a file to edit
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
