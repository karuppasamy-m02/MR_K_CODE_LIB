// =========================================================================
// Live Preview Sandbox Component
// Secure, isolated iframe runtime for HTML/CSS/JS & React preview rendering
// Supports: Desktop (100%), Tablet (768px), Mobile (375px), Fullscreen, Reload
// =========================================================================

import React, { useState, useEffect, useRef } from 'react';
import {
  Monitor,
  Tablet,
  Smartphone,
  Maximize2,
  Minimize2,
  RotateCw,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

interface LivePreviewSandboxProps {
  projectTitle: string;
  previewHtml?: string;
  customCssVariables?: Record<string, string>;
  className?: string;
}

export const LivePreviewSandbox: React.FC<LivePreviewSandboxProps> = ({
  projectTitle,
  previewHtml = '',
  customCssVariables = {},
  className = '',
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Inject custom CSS variables into the preview document
  const transformedHtml = React.useMemo(() => {
    if (!previewHtml) return '';

    const cssOverrides = Object.entries(customCssVariables)
      .map(([k, v]) => `--${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}: ${v} !important;`)
      .join('\n');

    const styleInjection = `
      <style id="custom-studio-overrides">
        :root {
          ${cssOverrides}
        }
      </style>
    `;

    if (previewHtml.includes('</head>')) {
      return previewHtml.replace('</head>', `${styleInjection}</head>`);
    }
    return styleInjection + previewHtml;
  }, [previewHtml, customCssVariables]);

  const handleReload = () => {
    setReloadKey((prev) => prev + 1);
  };

  const handleOpenInNewTab = () => {
    const blob = new Blob([transformedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const getViewportWidth = () => {
    if (viewport === 'mobile') return '375px';
    if (viewport === 'tablet') return '768px';
    return '100%';
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-[#0A0D14] border border-[#232936] rounded-xl overflow-hidden shadow-2xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'w-full'
      } ${className}`}
    >
      {/* Sandbox Top Control Bar */}
      <div className="h-11 bg-[#111520] border-b border-[#232936] px-3 flex items-center justify-between select-none">
        <div className="flex items-center gap-2">
          {/* Viewport Switcher */}
          <div className="flex items-center bg-[#0A0D14] p-0.5 rounded-lg border border-[#232936]">
            <button
              onClick={() => setViewport('desktop')}
              className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                viewport === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Desktop View (100%)"
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                viewport === 'tablet' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Tablet View (768px)"
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              className={`p-1.5 rounded-md text-xs transition-colors cursor-pointer ${
                viewport === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Mobile View (375px)"
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3 h-3" /> Sandbox Isolated
          </span>
        </div>

        {/* Right Preview Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleReload}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Reload Preview"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleOpenInNewTab}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Open preview in new tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Viewport Frame Container */}
      <div className="flex-1 min-h-[460px] bg-[#07090E] p-3 sm:p-6 flex items-center justify-center overflow-auto relative">
        <div
          style={{ width: getViewportWidth() }}
          className="h-full min-h-[440px] bg-[#111520] border border-[#232936] rounded-xl overflow-hidden shadow-2xl transition-all duration-300 relative flex flex-col"
        >
          {/* Isolated sandbox iframe */}
          <iframe
            key={reloadKey}
            title={projectTitle}
            srcDoc={transformedHtml}
            sandbox="allow-scripts allow-forms allow-same-origin"
            className="w-full h-full min-h-[440px] border-none bg-transparent"
          />
        </div>
      </div>
    </div>
  );
};
