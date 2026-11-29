// =========================================================================
// Project Modal Component
// Full screen details with Monaco Editor preview, README, dependencies, and execution steps
// =========================================================================

import React, { useState } from 'react';
import { X, Download, Copy, Check, Star, GitFork, Eye, Terminal, BookOpen, FileCode, Layers } from 'lucide-react';
import { ProjectRecord, ProjectFile } from '../../types';
import { MonacoCodeEditor } from '../editor/MonacoCodeEditor';
import { downloadProjectAsZip, copyToClipboard } from '../../utils/zipExporter';

interface ProjectModalProps {
  project: ProjectRecord | null;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  isOpen,
  onClose,
  isFavorite,
  onToggleFavorite,
}) => {
  if (!isOpen || !project) return null;

  const [activeTab, setActiveTab] = useState<'code' | 'readme' | 'install' | 'structure'>('code');
  const [selectedFile, setSelectedFile] = useState<ProjectFile>(project.files[0] || { path: 'code.txt', name: 'code.txt', content: '', language: 'plaintext' });
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    const ok = await copyToClipboard(selectedFile.content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadZip = () => {
    downloadProjectAsZip(project.title, project.files);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[#0E131F] border border-[#232936] rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-[#232936] flex items-start justify-between bg-[#111624]">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs font-mono uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full">
                {project.category}
              </span>
              <span className="text-xs font-mono bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-700">
                {project.language} • {project.framework}
              </span>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded-full">
                {project.difficulty}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{project.title}</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-3xl">{project.description}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleFavorite(project.id)}
              className={`p-2 rounded-lg border transition-colors ${
                isFavorite
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                  : 'bg-[#181F30] border-[#2A344A] text-slate-400 hover:text-white'
              }`}
              title="Favorite"
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
            </button>

            <button
              onClick={handleDownloadZip}
              className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors shadow-md shadow-indigo-600/30"
            >
              <Download className="w-4 h-4" />
              <span>Download ZIP</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-[#232936] bg-[#0C101A]">
          <button
            onClick={() => setActiveTab('code')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-xs font-medium transition-colors ${
              activeTab === 'code'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>Source Code ({project.files.length} files)</span>
          </button>

          <button
            onClick={() => setActiveTab('readme')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-xs font-medium transition-colors ${
              activeTab === 'readme'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>README.md</span>
          </button>

          <button
            onClick={() => setActiveTab('install')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-xs font-medium transition-colors ${
              activeTab === 'install'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Execution & Setup</span>
          </button>

          <button
            onClick={() => setActiveTab('structure')}
            className={`flex items-center gap-2 px-4 py-2 border-b-2 text-xs font-medium transition-colors ${
              activeTab === 'structure'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Folder Tree</span>
          </button>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-hidden p-4 sm:p-6">
          {activeTab === 'code' && (
            <div className="flex h-full gap-4">
              {/* File Selector */}
              <div className="w-56 bg-[#111624] border border-[#232936] rounded-xl p-2 overflow-y-auto space-y-1">
                <div className="text-[10px] font-mono uppercase text-slate-400 px-2 py-1 font-semibold">
                  Project Files
                </div>
                {project.files.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-2 transition-colors ${
                      selectedFile.path === file.path
                        ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <FileCode className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
                    <span className="truncate">{file.path}</span>
                  </button>
                ))}
              </div>

              {/* Code Viewer in Monaco Editor */}
              <div className="flex-1 h-full">
                <MonacoCodeEditor
                  content={selectedFile.content}
                  language={selectedFile.language}
                  fileName={selectedFile.name}
                  readOnly={true}
                  height="100%"
                />
              </div>
            </div>
          )}

          {activeTab === 'readme' && (
            <div className="h-full bg-[#111624] border border-[#232936] rounded-xl p-6 overflow-y-auto font-mono text-xs leading-relaxed text-slate-300">
              <pre className="whitespace-pre-wrap">{project.readme}</pre>
            </div>
          )}

          {activeTab === 'install' && (
            <div className="h-full bg-[#111624] border border-[#232936] rounded-xl p-6 overflow-y-auto space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-indigo-400" /> Installation Commands
                </h4>
                <div className="bg-[#0A0D14] border border-[#232936] rounded-lg p-3 font-mono text-xs text-emerald-400">
                  {project.installation.map((cmd, idx) => (
                    <div key={idx} className="py-0.5">$ {cmd}</div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" /> Execution Instructions
                </h4>
                <div className="bg-[#0A0D14] border border-[#232936] rounded-lg p-3 font-mono text-xs text-cyan-400">
                  {project.execution.map((cmd, idx) => (
                    <div key={idx} className="py-0.5">$ {cmd}</div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-white mb-2">Package Dependencies</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {Object.entries(project.dependencies).map(([pkg, ver]) => (
                    <div key={pkg} className="bg-[#0A0D14] border border-[#232936] rounded px-3 py-2 text-xs font-mono">
                      <span className="text-slate-300">{pkg}: </span>
                      <span className="text-indigo-400">{ver}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'structure' && (
            <div className="h-full bg-[#111624] border border-[#232936] rounded-xl p-6 overflow-y-auto">
              <h4 className="text-sm font-semibold text-white mb-3">Project Directory Tree</h4>
              <div className="bg-[#0A0D14] border border-[#232936] rounded-lg p-4 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre">
                {project.folderStructure}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
