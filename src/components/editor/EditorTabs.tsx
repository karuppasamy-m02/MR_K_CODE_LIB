// =========================================================================
// Editor Tabs
// Multi-tab file switching for Monaco Editor
// =========================================================================

import React from 'react';
import { X, FileCode } from 'lucide-react';
import { ProjectFile } from '../../types';

interface EditorTabsProps {
  openFiles: ProjectFile[];
  activeFile: ProjectFile | null;
  onSelectFile: (file: ProjectFile) => void;
  onCloseFile: (path: string) => void;
}

export const EditorTabs: React.FC<EditorTabsProps> = ({
  openFiles,
  activeFile,
  onSelectFile,
  onCloseFile,
}) => {
  if (openFiles.length === 0) return null;

  return (
    <div className="flex items-center overflow-x-auto bg-[#0C101A] border-b border-[#232936] px-2 pt-1 gap-1 select-none scrollbar-none">
      {openFiles.map((file) => {
        const isActive = activeFile?.path === file.path;
        return (
          <div
            key={file.path}
            onClick={() => onSelectFile(file)}
            className={`group flex items-center gap-2 px-3 py-1.5 rounded-t-lg text-xs font-mono cursor-pointer border-t border-x transition-colors ${
              isActive
                ? 'bg-[#141A28] border-[#232936] text-indigo-400 border-b-transparent font-medium shadow-sm'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-[#111624]'
            }`}
          >
            <FileCode className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span className="truncate max-w-[140px]">{file.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCloseFile(file.path);
              }}
              className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-slate-700/50 rounded text-slate-400 hover:text-white transition-opacity"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
