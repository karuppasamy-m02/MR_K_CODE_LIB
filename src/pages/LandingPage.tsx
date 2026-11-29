// =========================================================================
// MR K CODE LIBRARY - LANDING PAGE
// Centralized Code Repository for External AI Agents & Developers
// =========================================================================

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Library,
  Terminal,
  Globe,
  Database,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Key,
  Layers,
  Code2,
  Clock,
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { CATEGORIES } from '../data/categories';
import { useProjectStore } from '../store/useProjectStore';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects } = useProjectStore();

  const featured = projects.slice(0, 6);

  return (
    <div className="space-y-24 py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 text-center">
        {/* Subtle glow background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-600/15 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-mono">
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            <span>MR K CODE LIBRARY • AI-Agent-Accessible REST API • 520+ Projects</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
            Centralized Code Repository for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-cyan-400 font-mono">
              External AI Agents & Developers
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            A high-performance repository that stores, searches, and delivers 1,000+ production-grade projects
            and complete source code files directly to external AI agents via structured REST APIs.
          </p>

          {/* Core Concept Banner */}
          <div className="max-w-2xl mx-auto p-4 bg-[#111520] border border-indigo-500/30 rounded-xl text-left text-xs font-mono text-slate-300 space-y-1.5">
            <div className="text-indigo-400 font-bold flex items-center gap-1.5 uppercase text-[11px]">
              <Database className="w-4 h-4" /> Core Architecture Mandate:
            </div>
            <p className="leading-relaxed text-slate-300">
              This application is a <strong>pure code repository</strong>. It does not run its own AI models or chatbot. External AI agents query our high-speed SQLite endpoints to retrieve complete architectures, files, dependencies, and READMEs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              to="/api-docs"
              className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium text-xs font-mono transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 group"
            >
              <Globe className="w-4 h-4" />
              <span>Explore Agent API Endpoints</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <Link
              to="/library"
              className="w-full sm:w-auto px-6 py-3 bg-[#141A28] hover:bg-[#1A2234] border border-[#232936] hover:border-slate-600 text-slate-200 rounded-xl font-medium text-xs font-mono transition-colors flex items-center justify-center gap-2"
            >
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span>Browse 1,000+ Projects</span>
            </Link>

            <Link
              to="/integrations"
              className="w-full sm:w-auto px-6 py-3 bg-[#111520] hover:bg-[#181F30] border border-[#232936] text-slate-300 rounded-xl font-medium text-xs font-mono transition-colors flex items-center justify-center gap-2"
            >
              <Key className="w-4 h-4 text-emerald-400" />
              <span>Register External Agent</span>
            </Link>
          </div>
        </div>

        {/* Platform Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-16 pt-12 border-t border-[#1C2333]">
          <div className="p-4 rounded-xl bg-[#111520] border border-[#232936]">
            <div className="text-3xl font-extrabold text-white font-mono">520+</div>
            <div className="text-xs text-slate-400 mt-1 font-mono">Unique Projects</div>
          </div>
          <div className="p-4 rounded-xl bg-[#111520] border border-[#232936]">
            <div className="text-3xl font-extrabold text-indigo-400 font-mono">16+</div>
            <div className="text-xs text-slate-400 mt-1 font-mono">Programming Languages</div>
          </div>
          <div className="p-4 rounded-xl bg-[#111520] border border-[#232936]">
            <div className="text-3xl font-extrabold text-cyan-400 font-mono">20</div>
            <div className="text-xs text-slate-400 mt-1 font-mono">Architectural Categories</div>
          </div>
          <div className="p-4 rounded-xl bg-[#111520] border border-[#232936]">
            <div className="text-3xl font-extrabold text-emerald-400 font-mono">&lt; 15 ms</div>
            <div className="text-xs text-slate-400 mt-1 font-mono">API Response Latency</div>
          </div>
        </div>
      </section>

      {/* Structured Agent Search Preview */}
      <section className="bg-[#111520] border border-[#232936] rounded-2xl p-8 sm:p-12 relative overflow-hidden">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-4">
            <Terminal className="w-3.5 h-3.5" />
            <span>POST /api/v1/projects/search</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Built Specifically for Autonomous AI Agents & IDE Tools.
          </h2>

          <p className="text-slate-400 text-sm sm:text-base mt-3 leading-relaxed">
            External agents query MR K Code Library with structured parameters (language, category, keywords).
            Our SQLite search engine ranks matching projects and streams complete source files, folder trees, and dependencies.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 font-mono">
            {[
              'REST API with JSON request & response schemas',
              'Per-application API keys with scoped permissions',
              'Non-AI deterministic search & relevance ranking',
              'Complete source files returned (no partial snippets)',
              'Native ZIP download endpoint (/api/v1/projects/:id/download)',
              'High-speed SQLite backend with full-text indexing',
            ].map((feat) => (
              <div key={feat} className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <Link
              to="/playground"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold font-mono transition-colors"
            >
              <span>Test in API Playground</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/api-docs"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#181F30] hover:bg-[#202940] border border-[#2A344A] text-slate-200 rounded-lg text-xs font-mono transition-colors"
            >
              <span>View API Docs</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Languages Grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Supported Programming Languages</h2>
            <p className="text-xs text-slate-400 mt-1 font-mono">React, JavaScript, TypeScript, Python, Java, C, C++, PHP, Go, Rust, Kotlin, Dart, SQL, Bash & more</p>
          </div>
          <Link to="/library" className="text-xs text-indigo-400 hover:text-indigo-300 font-mono">
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {LANGUAGES.map((lang) => (
            <div
              key={lang.id}
              onClick={() => navigate(`/library?lang=${lang.name}`)}
              className="p-3 bg-[#111520] hover:bg-[#141A28] border border-[#232936] hover:border-indigo-500/40 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: lang.color }} />
                <span className="text-xs font-medium text-slate-200 group-hover:text-indigo-300 font-mono">
                  {lang.name}
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-500">26 projects</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Featured Production Projects</h2>
            <p className="text-xs text-slate-400 mt-1 font-mono">Stored codebases available via REST API</p>
          </div>
          <Link to="/library" className="text-xs text-indigo-400 hover:text-indigo-300 font-mono">
            Browse All 1,000+ →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featured.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate('/library')}
              className="p-5 bg-[#111520] hover:bg-[#141A28] border border-[#232936] hover:border-indigo-500/50 rounded-xl cursor-pointer transition-all flex flex-col justify-between shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono mb-2">
                  <span className="text-indigo-400 uppercase">{p.category}</span>
                  <span className="text-emerald-400">{p.difficulty}</span>
                </div>
                <h3 className="text-sm font-semibold text-white mb-2 line-clamp-1">{p.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">{p.description}</p>
              </div>
              <div className="pt-3 border-t border-[#1C2333] flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>{p.language}</span>
                <span className="text-amber-400">★ {p.stars}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
