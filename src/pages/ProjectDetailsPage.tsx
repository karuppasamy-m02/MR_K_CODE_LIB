// =========================================================================
// Project Details Page (/projects/:id)
// Professional Split-View:
// LEFT: Project Information, Overview, Dependencies, Technology Stack, README
// RIGHT: Live Preview Sandbox, Monaco Code Editor, Customization Studio
// =========================================================================

import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Bookmark,
  Share2,
  Copy,
  Check,
  Globe,
  Sliders,
  Code2,
  FileText,
  Package,
  Layers,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useProjectStore } from '../store/useProjectStore';
import { LivePreviewSandbox } from '../components/preview/LivePreviewSandbox';
import { CustomizationStudio } from '../components/preview/CustomizationStudio';
import { MonacoCodeEditor } from '../components/editor/MonacoCodeEditor';
import { downloadProjectAsZip } from '../utils/zipExporter';

export const ProjectDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, favorites, toggleFavorite } = useProjectStore();

  const project = projects.find((p) => p.id === id || p.slug === id);

  const [activeRightTab, setActiveRightTab] = useState<'preview' | 'code' | 'studio' | 'readme'>('preview');
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);
  const [customOverrides, setCustomOverrides] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!project) {
    return (
      <div className="p-12 text-center bg-[#111520] border border-[#232936] rounded-xl max-w-lg mx-auto mt-12 space-y-4">
        <h2 className="text-lg font-bold text-white">Project Not Found</h2>
        <p className="text-xs text-slate-400">The requested project ID or slug does not exist in the library.</p>
        <Link
          to="/library/web-development"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Web Development Library
        </Link>
      </div>
    );
  }

  const isFav = favorites.includes(project.id);
  const files = project.files || [];
  const currentFile = files[selectedFileIdx] || files[0] || { content: '', language: 'plaintext' };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    setIsExporting(true);
    await downloadProjectAsZip(project.title, files);
    setIsExporting(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#232936]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-[#111520] border border-[#232936] hover:bg-slate-800 text-slate-300 rounded-lg text-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {project.category}
              </span>
              {(project as any).subcategory && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {(project as any).subcategory}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">{project.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleFavorite(project.id)}
            className={`p-2 rounded-lg border text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
              isFav
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                : 'bg-[#111520] border-[#232936] text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Bookmark className="w-4 h-4 fill-current" />
            <span className="hidden sm:inline">{isFav ? 'Favorited' : 'Favorite'}</span>
          </button>

          <button
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors shadow-lg shadow-indigo-600/30 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isExporting ? 'Packaging...' : 'Download ZIP'}</span>
          </button>
        </div>
      </div>

      {/* Main Split Layout: Left Info (40%) | Right Interactive Runtime (60%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Project Architecture & Spec */}
        <div className="lg:col-span-5 space-y-6">
          {/* Overview Card */}
          <div className="bg-[#111520] border border-[#232936] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider text-slate-300">
              Project Architecture
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {project.fullDescription || project.description}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-[#0A0D14] border border-[#232936] p-3 rounded-lg">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Language</span>
                <span className="text-xs font-semibold text-white mt-0.5 block">{project.language}</span>
              </div>
              <div className="bg-[#0A0D14] border border-[#232936] p-3 rounded-lg">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Framework</span>
                <span className="text-xs font-semibold text-white mt-0.5 block">{project.framework || 'Standard'}</span>
              </div>
              <div className="bg-[#0A0D14] border border-[#232936] p-3 rounded-lg">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Difficulty</span>
                <span className="text-xs font-semibold text-indigo-400 mt-0.5 block">{project.difficulty}</span>
              </div>
              <div className="bg-[#0A0D14] border border-[#232936] p-3 rounded-lg">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Files</span>
                <span className="text-xs font-semibold text-emerald-400 mt-0.5 block">{files.length} Implementation Files</span>
              </div>
            </div>
          </div>

          {/* Setup & Installation */}
          <div className="bg-[#111520] border border-[#232936] rounded-xl p-5 space-y-3 font-mono">
            <h4 className="text-xs font-semibold text-slate-300 uppercase flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" /> Execution Instructions
            </h4>
            <div className="bg-[#07090E] p-3 rounded-lg text-xs text-emerald-400 space-y-1 overflow-x-auto">
              {project.execution?.map((cmd, i) => (
                <div key={i}>$ {cmd}</div>
              ))}
            </div>
          </div>

          {/* Folder Tree */}
          <div className="bg-[#111520] border border-[#232936] rounded-xl p-5 space-y-3 font-mono">
            <h4 className="text-xs font-semibold text-slate-300 uppercase flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" /> Folder Structure
            </h4>
            <pre className="text-xs text-slate-400 bg-[#07090E] p-3 rounded-lg overflow-x-auto">
              {project.folderStructure}
            </pre>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Preview, Studio, and Monaco Editor */}
        <div className="lg:col-span-7 space-y-4">
          {/* Right Navigation Tabs */}
          <div className="flex items-center gap-2 border-b border-[#232936] pb-2">
            <button
              onClick={() => setActiveRightTab('preview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeRightTab === 'preview'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-[#111520] text-slate-400 hover:text-white border border-[#232936]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> Live Preview
            </button>

            <button
              onClick={() => setActiveRightTab('studio')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeRightTab === 'studio'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-[#111520] text-slate-400 hover:text-white border border-[#232936]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-amber-400" /> Customization Studio
            </button>

            <button
              onClick={() => setActiveRightTab('code')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeRightTab === 'code'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-[#111520] text-slate-400 hover:text-white border border-[#232936]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" /> Source Code
            </button>

            <button
              onClick={() => setActiveRightTab('readme')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeRightTab === 'readme'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-[#111520] text-slate-400 hover:text-white border border-[#232936]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> README.md
            </button>
          </div>

          {/* TAB 1: Live Isolated Preview */}
          {activeRightTab === 'preview' && (
            <LivePreviewSandbox
              projectTitle={project.title}
              previewHtml={(project as any).previewHtml || (files.find((f) => f.path.endsWith('.html'))?.content)}
              customCssVariables={customOverrides}
            />
          )}

          {/* TAB 2: Customization Studio */}
          {activeRightTab === 'studio' && (
            <div className="space-y-4">
              <CustomizationStudio
                project={project}
                onValuesChange={(vals) => setCustomOverrides(vals)}
              />
              <LivePreviewSandbox
                projectTitle={project.title}
                previewHtml={(project as any).previewHtml || (files.find((f) => f.path.endsWith('.html'))?.content)}
                customCssVariables={customOverrides}
              />
            </div>
          )}

          {/* TAB 3: Monaco Code Editor */}
          {activeRightTab === 'code' && (
            <div className="bg-[#111520] border border-[#232936] rounded-xl overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-3 py-2 border-b border-[#232936] bg-[#0E131F]">
                {/* File Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                  {files.map((file, idx) => (
                    <button
                      key={file.path}
                      onClick={() => setSelectedFileIdx(idx)}
                      className={`px-3 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                        selectedFileIdx === idx
                          ? 'bg-[#1E2536] text-white border border-slate-700'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {file.name}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleCopyCode}
                  className="px-2.5 py-1 rounded bg-[#111520] border border-[#232936] hover:bg-slate-800 text-slate-300 text-xs font-mono flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="h-[520px]">
                <MonacoCodeEditor
                  content={currentFile.content}
                  language={currentFile.language || 'typescript'}
                  readOnly={true}
                />
              </div>
            </div>
          )}

          {/* TAB 4: README */}
          {activeRightTab === 'readme' && (
            <div className="bg-[#111520] border border-[#232936] rounded-xl p-6 font-sans text-sm text-slate-300 leading-relaxed overflow-auto max-h-[600px]">
              <pre className="font-mono text-xs text-slate-300 whitespace-pre-wrap">
                {project.readme}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
