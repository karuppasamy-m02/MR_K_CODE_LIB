// =========================================================================
// MR K CODE LIBRARY - FOOTER COMPONENT
// =========================================================================

import React from 'react';
import { Library, Shield, Cpu, Globe } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#232936] bg-[#0A0D14] py-8 px-6 text-xs text-slate-500 mt-auto select-none font-mono">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-indigo-600 flex items-center justify-center text-white">
            <Library className="w-3.5 h-3.5" />
          </div>
          <span className="font-semibold text-slate-300">MR K CODE LIBRARY</span>
          <span className="text-slate-600">|</span>
          <span>Centralized AI-Agent-Accessible Repository</span>
        </div>

        <div className="flex items-center gap-6 text-[11px]">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <span>REST API v1</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>SQLite Database Engine</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Shield className="w-3.5 h-3.5 text-amber-400" />
            <span>Secure Credential Management</span>
          </div>
        </div>

        <div className="text-slate-500 text-[11px]">
          Storage, Search, Retrieval & Delivery • MIT License
        </div>
      </div>
    </footer>
  );
};
