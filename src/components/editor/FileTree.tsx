// =========================================================================
// File Tree Explorer
// Navigates project files and folders with creation & deletion
// =========================================================================

import React, { useState } from 'react';
import { Folder, FolderOpen, FileCode, Plus, Trash2, ChevronRight, ChevronDown } from 'lucide-react';
import { ProjectFile } from '../../types';

interface FileTreeProps {
  files: ProjectFile[];
  activeFile: ProjectFile | null;
  onSelectFile: (file: ProjectFile) => void;
  onCreateFile?: (path: string) => void;
  onDeleteFile?: (path: string) => void;
  readOnly?: boolean;
}

export const FileTree: React.FC<FileTreeProps> = ({
  files,
  activeFile,
  onSelectFile,
  onCreateFile,
  onDeleteFile,
  readOnly = false,
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newFileName, setNewFileName] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFileName.trim() && onCreateFile) {
      onCreateFile(newFileName.trim());
      setNewFileName('');
      setIsCreating(false);
    }
  };

  return (
    <div className="w-64 bg-[#0F1422] border-r border-[#232936] flex flex-col h-full text-xs select-none">
      {/* Header */}
      <div className="p-3 border-b border-[#232936] flex items-center justify-between text-slate-400">
        <span className="font-mono uppercase text-[11px] tracking-wider text-slate-300 font-semibold">
          Explorer
        </span>
        {!readOnly && onCreateFile && (
          <button
            onClick={() => setIsCreating(true)}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-indigo-400 rounded transition-colors"
            title="Create New File"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Creation Input */}
      {isCreating && (
        <form onSubmit={handleCreate} className="p-2 border-b border-[#232936] bg-[#141A28]">
          <input
            type="text"
            autoFocus
            placeholder="e.g. src/index.ts"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onBlur={() => !newFileName && setIsCreating(false)}
            className="w-full bg-[#0A0D14] border border-indigo-500/50 rounded px-2 py-1 text-xs text-white outline-none font-mono"
          />
        </form>
      )}

      {/* File List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {files.map((file) => {
          const isActive = activeFile?.path === file.path;
          return (
            <div
              key={file.path}
              onClick={() => onSelectFile(file)}
              className={`group flex items-center justify-between px-2.5 py-1.5 rounded-md cursor-pointer transition-colors ${
                isActive
                  ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#141A28]'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <FileCode className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                <span className="truncate font-mono">{file.path}</span>
              </div>

              {!readOnly && onDeleteFile && files.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Delete file "${file.path}"?`)) {
                      onDeleteFile(file.path);
                    }
                  }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-rose-400 transition-opacity"
                  title="Delete File"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
