// =========================================================================
// Monaco Code Editor Component
// Professional developer-focused multi-language syntax highlighter and editor
// =========================================================================

import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Copy, Check, Download, FileCode, Maximize2, Minimize2, Sparkles } from 'lucide-react';
import { copyToClipboard } from '../../utils/zipExporter';

interface MonacoCodeEditorProps {
  content: string;
  language: string;
  fileName?: string;
  readOnly?: boolean;
  onChange?: (value: string) => void;
  height?: string;
}

export const MonacoCodeEditor: React.FC<MonacoCodeEditorProps> = ({
  content,
  language,
  fileName = 'code.ts',
  readOnly = false,
  onChange,
  height = '500px',
}) => {
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [wordWrap, setWordWrap] = useState<'on' | 'off'>('off');

  const handleCopy = async () => {
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadSingleFile = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Map common languages to Monaco accepted languages
  const getMonacoLang = (lang: string): string => {
    const l = lang.toLowerCase();
    if (l === 'react' || l === 'tsx') return 'typescript';
    if (l === 'jsx') return 'javascript';
    if (l === 'vue') return 'html';
    if (l === 'sh' || l === 'bash') return 'shell';
    if (l === 'py') return 'python';
    if (l === 'rs') return 'rust';
    if (l === 'golang') return 'go';
    if (l === 'yml') return 'yaml';
    return l || 'plaintext';
  };

  return (
    <div
      className={`flex flex-col bg-[#0E131F] border border-[#232936] rounded-xl overflow-hidden transition-all shadow-2xl ${
        isFullscreen ? 'fixed inset-4 z-50 rounded-2xl shadow-black/80' : ''
      }`}
      style={{ height: isFullscreen ? 'calc(100vh - 2rem)' : height }}
    >
      {/* Editor Header Bar */}
      <div className="h-10 bg-[#141A28] border-b border-[#232936] px-4 flex items-center justify-between text-xs text-slate-400 select-none">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-indigo-400" />
          <span className="font-mono text-slate-200 font-medium">{fileName}</span>
          <span className="text-slate-500">•</span>
          <span className="font-mono uppercase text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
            {language}
          </span>
          {readOnly && (
            <span className="text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
              READ-ONLY
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setWordWrap((prev) => (prev === 'on' ? 'off' : 'on'))}
            className={`px-2 py-1 rounded text-[11px] transition-colors ${
              wordWrap === 'on' ? 'bg-indigo-600/30 text-indigo-300' : 'hover:bg-slate-800 text-slate-400'
            }`}
            title="Toggle Word Wrap"
          >
            Wrap
          </button>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 hover:bg-slate-800 text-slate-300 rounded transition-colors"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownloadSingleFile}
            className="p-1 hover:bg-slate-800 text-slate-300 rounded transition-colors"
            title="Download File"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="p-1 hover:bg-slate-800 text-slate-300 rounded transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 w-full overflow-hidden">
        <Editor
          height="100%"
          language={getMonacoLang(language)}
          value={content}
          theme="vs-dark"
          options={{
            readOnly,
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Courier New', monospace",
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap,
            lineNumbers: 'on',
            lineNumbersMinChars: 3,
            renderLineHighlight: 'all',
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 12, bottom: 12 },
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            scrollbar: {
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8,
            },
          }}
          onChange={(val) => {
            if (onChange && val !== undefined) {
              onChange(val);
            }
          }}
          loading={
            <div className="w-full h-full flex items-center justify-center bg-[#0E131F] text-slate-400 text-xs font-mono">
              <Sparkles className="w-4 h-4 animate-spin text-indigo-400 mr-2" />
              Initializing Monaco Engine...
            </div>
          }
        />
      </div>
    </div>
  );
};
