// =========================================================================
// MR K CODE LIBRARY - EXTERNAL AGENT CONNECTION MANAGEMENT
// Register external agents, manage API keys, monitor latency, audit logs
// =========================================================================

import React, { useState, useEffect } from 'react';
import {
  Key,
  Plus,
  ShieldCheck,
  RotateCcw,
  Trash2,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Clock,
  Terminal,
  Activity,
  Radio,
  Lock,
} from 'lucide-react';
import { useIntegrationStore } from '../store/useIntegrationStore';
import { copyToClipboard } from '../utils/zipExporter';
import { AgentIntegration } from '../types';

const AVAILABLE_PERMISSIONS = [
  { id: 'projects:read', label: 'projects:read', desc: 'Read multi-language catalog projects & metadata' },
  { id: 'resources:read', label: 'resources:read', desc: 'Query 1,430+ Web Development resource suite' },
  { id: 'snippets:read', label: 'snippets:read', desc: 'Access reusable code snippets collection' },
  { id: 'components:read', label: 'components:read', desc: 'Access UI Component Library records' },
  { id: 'files:read', label: 'files:read', desc: 'Fetch source code files & folder structures' },
  { id: 'downloads:read', label: 'downloads:read', desc: 'Stream native ZIP archives for projects & resources' },
  { id: 'previews:read', label: 'previews:read', desc: 'Access isolated sandbox HTML preview runtimes' },
  { id: 'categories:read', label: 'categories:read', desc: 'Query 16 web development resource categories' },
  { id: 'documentation:read', label: 'documentation:read', desc: 'Access developer documentation & guides' },
];

export const AgentIntegrationsPage: React.FC = () => {
  const {
    integrations,
    logs,
    isLoading,
    initIntegrations,
    registerIntegration,
    revokeIntegration,
    toggleIntegration,
    regenerateKey,
    refreshLogs,
  } = useIntegrationStore();

  const [isRegistering, setIsRegistering] = useState(false);
  const [appName, setAppName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPerms, setSelectedPerms] = useState<string[]>(AVAILABLE_PERMISSIONS.map(p => p.id));
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    initIntegrations();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) return;

    const res = await registerIntegration({
      app_name: appName.trim(),
      contact_email: contactEmail.trim(),
      description: description.trim(),
      permissions: selectedPerms,
    });

    const createdKey = res?.integration?.api_key || res?.credentials?.api_key || res?.api_key;
    if (createdKey) {
      setNewlyCreatedKey(createdKey);
      setAppName('');
      setContactEmail('');
      setDescription('');
      setSelectedPerms(AVAILABLE_PERMISSIONS.map(p => p.id));
      setIsRegistering(false);
    }
  };

  const togglePermission = (permId: string) => {
    setSelectedPerms(prev =>
      prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]
    );
  };

  const selectAllPermissions = () => {
    setSelectedPerms(AVAILABLE_PERMISSIONS.map(p => p.id));
  };

  const clearAllPermissions = () => {
    setSelectedPerms([]);
  };

  const handleCopyNewKey = async () => {
    if (!newlyCreatedKey) return;
    const ok = await copyToClipboard(newlyCreatedKey);
    if (ok) {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleRegenerate = async (integ: AgentIntegration) => {
    if (confirm(`Regenerate API key for "${integ.app_name}"? Existing callers will lose access immediately.`)) {
      const freshKey = await regenerateKey(integ.id);
      if (freshKey) {
        setNewlyCreatedKey(freshKey);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#232936]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Key className="w-6 h-6 text-indigo-400" />
            <span>External Agent Connection Management</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Authorize and manage external AI agents (Cursor, Claude Code, AutoGPT, IDE extensions) connecting to the Code Library.
          </p>
        </div>

        <button
          onClick={() => {
            setIsRegistering(true);
            setNewlyCreatedKey(null);
          }}
          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors shadow-md shadow-indigo-600/30"
        >
          <Plus className="w-4 h-4" />
          <span>Register External Application</span>
        </button>
      </div>

      {/* Freshly Generated Key Alert */}
      {newlyCreatedKey && (
        <div className="p-5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-emerald-400 font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>API Credential Generated Successfully</span>
            </h3>
            <button
              onClick={() => setNewlyCreatedKey(null)}
              className="text-xs font-mono text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>

          <p className="text-xs text-slate-300">
            Copy this private API key immediately. For security, raw keys are never stored in plaintext or shown again.
          </p>

          <div className="flex items-center gap-2 bg-[#0A0D14] border border-[#232936] rounded-xl p-3 font-mono text-xs text-emerald-300">
            <span className="flex-1 truncate">{newlyCreatedKey}</span>
            <button
              onClick={handleCopyNewKey}
              className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-sans transition-colors"
            >
              {copiedKey ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Active Integrations List */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold uppercase font-mono tracking-wider text-slate-400">
          Connected External Applications ({integrations.length})
        </h2>

        {integrations.length === 0 ? (
          <div className="p-12 text-center bg-[#111520] border border-[#232936] rounded-2xl text-slate-500 text-xs font-mono">
            No external applications registered yet. Click "Register External Application" above.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {integrations.map((integ) => {
              const isActive = integ.status === 'active';
              return (
                <div
                  key={integ.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isActive
                      ? 'bg-[#111520] border-[#232936] hover:border-indigo-500/40'
                      : 'bg-[#0E121C] border-rose-900/30 opacity-70'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#181F30] border border-[#2A344A] flex items-center justify-center text-indigo-400 font-bold font-mono">
                        <Terminal className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white font-mono">{integ.app_name}</h3>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                              isActive
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            }`}
                          >
                            {integ.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{integ.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleIntegration(integ.id)}
                        className="px-3 py-1.5 rounded-lg border border-[#232936] bg-[#0A0D14] hover:bg-slate-800 text-xs font-mono text-slate-300 transition-colors"
                      >
                        {isActive ? 'Disable App' : 'Enable App'}
                      </button>

                      <button
                        onClick={() => handleRegenerate(integ)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#181F30] hover:bg-[#202940] border border-[#2A344A] text-slate-300 text-xs font-mono transition-colors"
                        title="Generate a new key"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Regenerate Key</span>
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`Permanently revoke access for "${integ.app_name}"?`)) {
                            revokeIntegration(integ.id);
                          }
                        }}
                        className="p-1.5 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                        title="Revoke Credentials"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0A0D14] border border-[#232936] rounded-xl p-3 text-xs font-mono mt-3">
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase">Client Identifier</span>
                      <p className="text-slate-300 truncate mt-0.5">{integ.client_id}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase">API Key (Masked)</span>
                      <p className="text-slate-300 truncate mt-0.5">{integ.api_key_display}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase">Total Requests</span>
                      <p className="text-indigo-400 font-bold mt-0.5">{integ.total_requests} calls</p>
                    </div>
                    <div>
                      <span className="text-slate-500 text-[10px] uppercase">Rate Limit</span>
                      <p className="text-emerald-400 mt-0.5">{integ.rate_limit} req / hr</p>
                    </div>
                  </div>

                  {/* Permissions */}
                  <div className="flex items-center gap-1.5 mt-3">
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Granted Scopes:</span>
                    {integ.permissions.map((p) => (
                      <span
                        key={p}
                        className="text-[10px] font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.2 rounded"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Real-Time Request Audit Log */}
      <div className="bg-[#111520] border border-[#232936] rounded-2xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white font-mono uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            <span>API Request History & Response Telemetry</span>
          </h3>
          <button
            onClick={refreshLogs}
            className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#232936] text-slate-500">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Application</th>
                <th className="py-2.5 px-3">Method & Endpoint</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Latency</th>
                <th className="py-2.5 px-3">Summary</th>
              </tr>
            </thead>
            <tbody>
              {logs.slice(0, 15).map((log) => (
                <tr key={log.id} className="border-b border-[#1C2333] hover:bg-[#141A28]">
                  <td className="py-2 px-3 text-slate-400">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="py-2 px-3 text-white font-medium">{log.app_name}</td>
                  <td className="py-2 px-3 text-indigo-300">{log.endpoint}</td>
                  <td className="py-2 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] ${
                        log.status_code >= 200 && log.status_code < 300
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      HTTP {log.status_code}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-emerald-400">{log.latency_ms} ms</td>
                  <td className="py-2 px-3 text-slate-400 truncate max-w-[200px]">
                    {log.request_summary}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-600">
                    No external agent requests logged yet. Use the API Console or Playground to send test requests.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registration Modal */}
      {isRegistering && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0E131F] border border-[#232936] rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
              <Key className="w-5 h-5 text-indigo-400" />
              <span>Register External Application</span>
            </h3>

            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Application Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cursor AI Agent, Claude Code Worker, Custom IDE Plugin"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  className="w-full bg-[#0A0D14] border border-[#232936] rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500/60 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Developer Contact Email</label>
                <input
                  type="email"
                  placeholder="developer@agent.io"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full bg-[#0A0D14] border border-[#232936] rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500/60 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="What will this AI agent or tool use the Code Library for?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#0A0D14] border border-[#232936] rounded-lg p-2.5 text-xs text-white outline-none focus:border-indigo-500/60 font-mono resize-none"
                />
              </div>

              {/* Scope & Permissions Selector */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-mono text-slate-400 font-semibold">
                    API Scopes & Permissions ({selectedPerms.length}/{AVAILABLE_PERMISSIONS.length})
                  </label>
                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <button
                      type="button"
                      onClick={selectAllPermissions}
                      className="text-indigo-400 hover:text-indigo-300 underline"
                    >
                      Select All
                    </button>
                    <span className="text-slate-600">|</span>
                    <button
                      type="button"
                      onClick={clearAllPermissions}
                      className="text-slate-500 hover:text-slate-400 underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-1.5 max-h-48 overflow-y-auto bg-[#0A0D14] border border-[#232936] rounded-lg p-2.5">
                  {AVAILABLE_PERMISSIONS.map((perm) => {
                    const isChecked = selectedPerms.includes(perm.id);
                    return (
                      <label
                        key={perm.id}
                        onClick={() => togglePermission(perm.id)}
                        className={`flex items-start gap-2 p-1.5 rounded cursor-pointer transition-colors text-xs font-mono ${
                          isChecked ? 'bg-indigo-500/10 text-white' : 'text-slate-400 hover:bg-[#141A28]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}} // handled by label onClick
                          className="mt-0.5 rounded border-slate-700 text-indigo-600 focus:ring-0"
                        />
                        <div className="flex-1 min-w-0">
                          <span className={`font-bold ${isChecked ? 'text-indigo-300' : 'text-slate-300'}`}>
                            {perm.label}
                          </span>
                          <p className="text-[10px] text-slate-500 truncate">{perm.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#232936]">
                <button
                  type="button"
                  onClick={() => setIsRegistering(false)}
                  className="px-4 py-2 rounded-lg bg-[#141A28] hover:bg-slate-800 text-slate-300 text-xs font-mono transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold font-mono transition-colors"
                >
                  Generate Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
