// =========================================================================
// Login Page
// Authentication view with development seed shortcut (mani@admin.com)
// =========================================================================

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Code2, ShieldAlert, ArrowRight, Check, Key } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('mani@admin.com');
  const [password, setPassword] = useState('Mani@admin');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const res = await login(email, password);
    setIsLoading(false);

    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.error || 'Authentication failed');
    }
  };

  const handleUseAdminSeed = () => {
    setEmail('mani@admin.com');
    setPassword('Mani@admin');
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#111520] border border-[#232936] rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 mx-auto flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
            <Code2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Sign in to MR K CODE LIBRARY</h1>
          <p className="text-xs text-slate-400">Access your developer workspace and code management console</p>
        </div>

        {/* Development Seed Helper Box */}
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-amber-400 font-semibold flex items-center gap-1">
              <Key className="w-3.5 h-3.5" /> Initial Admin Seed
            </span>
            <button
              type="button"
              onClick={handleUseAdminSeed}
              className="text-amber-300 hover:underline font-bold"
            >
              Fill Credentials
            </button>
          </div>
          <div className="text-[10px] font-mono text-slate-400 leading-tight">
            Email: <code className="text-slate-200">mani@admin.com</code> | Pass: <code className="text-slate-200">Mani@admin</code>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. mani@admin.com"
              className="w-full bg-[#0A0D14] border border-[#232936] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500/60 font-mono"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-mono text-slate-300">Password</label>
              <Link to="/forgot-password" className="text-[11px] text-indigo-400 hover:underline font-mono">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#0A0D14] border border-[#232936] rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-500/60 font-mono"
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
          >
            <span>{isLoading ? 'Verifying...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-xs text-slate-400">
          Don't have an account?{' '}
          <Link to="/signup" className="text-indigo-400 hover:underline font-medium">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
};
