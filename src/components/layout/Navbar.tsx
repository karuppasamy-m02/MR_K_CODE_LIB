// =========================================================================
// MR K CODE LIBRARY - NAVBAR COMPONENT
// =========================================================================

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Library, Search, Terminal, Globe, User, LogOut, Key, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useProjectStore } from '../../store/useProjectStore';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuthStore();
  const { searchQuery, setSearchQuery } = useProjectStore();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/library');
  };

  return (
    <header className="h-14 bg-[#0B0F17]/95 backdrop-blur-md border-b border-[#232936] px-4 lg:px-6 flex items-center justify-between sticky top-0 z-40 select-none">
      {/* Brand & Mobile Hamburger */}
      <div className="flex items-center gap-4">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
          >
            <Terminal className="w-5 h-5 text-indigo-400" />
          </button>
        )}

        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
            <Library className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5 font-mono">
              MR K <span className="text-indigo-400 font-sans font-semibold">CODE LIBRARY</span>
            </span>
          </div>
        </Link>
      </div>

      {/* Global Non-AI Search */}
      <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search 1,000+ projects, frameworks, algorithms, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#111520] border border-[#232936] focus:border-indigo-500/60 rounded-lg pl-9 pr-12 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none transition-colors font-mono"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono bg-slate-800/80 text-slate-400 border border-slate-700/60 px-1.5 py-0.5 rounded">
            Enter
          </kbd>
        </div>
      </form>

      {/* Right Controls: Agent API Status + Auth */}
      <div className="flex items-center gap-3">
        <Link
          to="/api-docs"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111520] border border-[#232936] hover:border-indigo-500/40 text-xs transition-colors"
          title="External Agent REST API"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 text-[11px] font-mono font-medium">
            Agent REST API Online
          </span>
        </Link>

        {/* User Auth Info */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg text-slate-300 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 flex items-center justify-center text-xs font-mono font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden lg:inline text-xs font-medium text-slate-200 truncate max-w-[100px]">
                {user.name}
              </span>
              {isAdmin && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Admin
                </span>
              )}
            </Link>

            <button
              onClick={logout}
              className="p-1.5 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors shadow-sm font-mono"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
};
