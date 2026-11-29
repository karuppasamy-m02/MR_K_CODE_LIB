// =========================================================================
// MR K CODE LIBRARY - SIDEBAR COMPONENT
// =========================================================================

import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Library,
  Layers,
  Globe,
  Key,
  PlaySquare,
  Briefcase,
  Bookmark,
  ShieldCheck,
  Database,
  Terminal,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useProjectStore } from '../../store/useProjectStore';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { isAdmin } = useAuthStore();
  const { projects, favorites } = useProjectStore();

  const navItems = [
    { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { name: 'Code Library', to: '/library', icon: Library, badge: `${projects.length || '1,400+'}` },
    { name: 'Web Dev & Auth UI', to: '/library/web-development', icon: Globe, highlight: true, badge: '400+' },
    { name: 'Projects Showcase', to: '/projects', icon: Layers },
    { name: 'Agent API Docs', to: '/api-docs', icon: Terminal },
    { name: 'Agent Integrations', to: '/integrations', icon: Key },
    { name: 'API Playground', to: '/playground', icon: PlaySquare },
    { name: 'My Workspace', to: '/workspace', icon: Briefcase },
    { name: 'Favorites', to: '/favorites', icon: Bookmark, badge: favorites.length ? `${favorites.length}` : undefined },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-14 bottom-0 left-0 w-64 bg-[#0B0F17] border-r border-[#232936] z-40 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
            Centralized Repository
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                    isActive
                      ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-[#141A28]'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      item.highlight ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#181F30] text-slate-400 border border-[#232936]">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          {/* Admin Dashboard */}
          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-[#232936]">
              <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-wider text-amber-500/80 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Administration
              </div>
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-[#141A28]'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Admin Control Center</span>
                </div>
                <span className="text-[9px] font-mono bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">
                  ADMIN
                </span>
              </NavLink>
            </div>
          )}
        </div>

        {/* Database & Architecture Indicator */}
        <div className="p-3 border-t border-[#232936] bg-[#0E131F]/50">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-mono text-slate-300">SQLite Database Engine</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1 leading-tight font-mono">
            Direct REST API on Port 3001
          </p>
        </div>
      </aside>
    </>
  );
};
