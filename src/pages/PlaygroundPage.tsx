// =========================================================================
// MR K CODE LIBRARY - API TESTING PLAYGROUND
// Test real REST API queries, structured agent searches, headers, and error scenarios
// =========================================================================

import React, { useState } from 'react';
import {
  PlaySquare,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Copy,
  Clock,
  Terminal,
  Database,
  ShieldAlert,
  ArrowRight,
  Layers,
  Key,
} from 'lucide-react';
import { copyToClipboard } from '../utils/zipExporter';
import { agentApiClient } from '../services/agentApiClient';

export const PlaygroundPage: React.FC = () => {
  const [endpoint, setEndpoint] = useState('/api/v1/projects/search');
  const [method, setMethod] = useState<'GET' | 'POST'>('POST');
  const [apiKey, setApiKey] = useState('mrk_live_demo_ai_agent_key_2026');
  const [payload, setPayload] = useState(
    JSON.stringify(
      {
        action: 'search_projects',
        language: 'react',
        category: 'e-commerce',
        keywords: ['cart', 'checkout', 'stripe'],
        framework: 'vite',
        limit: 2,
      },
      null,
      2
    )
  );

  const [isLoading, setIsLoading] = useState(false);
  const [responseResult, setResponseResult] = useState<any>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [copiedRes, setCopiedRes] = useState(false);
  const [copiedReq, setCopiedReq] = useState(false);

  const handleExecute = async () => {
    setIsLoading(true);
    setResponseResult(null);
    setStatusCode(null);
    const start = performance.now();

    try {
      if (method === 'POST' && endpoint === '/api/v1/projects/search') {
        const body = JSON.parse(payload);
        const data = await agentApiClient.searchForAgent(body, apiKey);
        const elapsed = Math.round(performance.now() - start);
        setLatencyMs(elapsed);
        setStatusCode(200);
        setResponseResult(data);
      } else {
        const res = await fetch(endpoint, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': apiKey,
          },
          body: method === 'POST' ? payload : undefined,
        });
        const elapsed = Math.round(performance.now() - start);
        setLatencyMs(elapsed);
        setStatusCode(res.status);
        const data = await res.json();
        setResponseResult(data);
      }
    } catch (err: any) {
      const elapsed = Math.round(performance.now() - start);
      setLatencyMs(elapsed);
      setStatusCode(500);
      setResponseResult({ error: err.message || 'Request failed' });
    }
    setIsLoading(false);
  };

  const handleTestScenario = (type: 'valid' | 'invalid_key' | 'missing_key' | 'not_found' | 'python_auto' | 'full_project') => {
    if (type === 'valid') {
      setEndpoint('/api/v1/projects/search');
      setMethod('POST');
      setApiKey('mrk_live_demo_ai_agent_key_2026');
      setPayload(
        JSON.stringify(
          {
            action: 'search_projects',
            language: 'python',
            category: 'ai-ml',
            keywords: ['object detection', 'yolo'],
            limit: 1,
          },
          null,
          2
        )
      );
    } else if (type === 'invalid_key') {
      setEndpoint('/api/v1/integrations/status');
      setMethod('GET');
      setApiKey('mrk_live_invalid_fake_key_99999');
      setPayload('');
    } else if (type === 'missing_key') {
      setEndpoint('/api/v1/integrations/status');
      setMethod('GET');
      setApiKey('');
      setPayload('');
    } else if (type === 'not_found') {
      setEndpoint('/api/v1/projects/non-existent-project-id-999');
      setMethod('GET');
      setApiKey('mrk_live_demo_ai_agent_key_2026');
      setPayload('');
    } else if (type === 'python_auto') {
      setEndpoint('/api/v1/projects/search');
      setMethod('POST');
      setApiKey('mrk_live_demo_ai_agent_key_2026');
      setPayload(
        JSON.stringify(
          {
            action: 'search_projects',
            language: 'python',
            category: 'python-auto',
            keywords: ['scraper', 'browser'],
            limit: 2,
          },
          null,
          2
        )
      );
    } else if (type === 'full_project') {
      setEndpoint('/api/v1/projects/proj_rea_auth_01');
      setMethod('GET');
      setApiKey('mrk_live_demo_ai_agent_key_2026');
      setPayload('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#232936]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <PlaySquare className="w-6 h-6 text-indigo-400" />
            <span>API Testing Playground</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Simulate external AI agents querying MR K Code Library endpoints with real HTTP headers, payloads, and latency tracking.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
            Real SQLite Database Backend
          </span>
        </div>
      </div>

      {/* Preconfigured Test Scenarios */}
      <div className="p-4 bg-[#111520] border border-[#232936] rounded-2xl space-y-2">
        <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold">
          Pre-Configured Test Scenarios:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleTestScenario('valid')}
            className="px-3 py-1.5 rounded-lg bg-[#181F30] hover:bg-[#202940] border border-[#2A344A] text-xs font-mono text-emerald-300 transition-colors"
          >
            ✓ Valid Agent Search
          </button>
          <button
            onClick={() => handleTestScenario('python_auto')}
            className="px-3 py-1.5 rounded-lg bg-[#181F30] hover:bg-[#202940] border border-[#2A344A] text-xs font-mono text-indigo-300 transition-colors"
          >
            ✓ Python Automation Search
          </button>
          <button
            onClick={() => handleTestScenario('full_project')}
            className="px-3 py-1.5 rounded-lg bg-[#181F30] hover:bg-[#202940] border border-[#2A344A] text-xs font-mono text-cyan-300 transition-colors"
          >
            ✓ Complete Project + Source Files
          </button>
          <button
            onClick={() => handleTestScenario('invalid_key')}
            className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-mono text-rose-300 transition-colors"
          >
            ✗ Invalid Key Test (403)
          </button>
          <button
            onClick={() => handleTestScenario('missing_key')}
            className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-mono text-rose-300 transition-colors"
          >
            ✗ Missing Key Test (401)
          </button>
          <button
            onClick={() => handleTestScenario('not_found')}
            className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs font-mono text-amber-300 transition-colors"
          >
            ✗ Not Found (404)
          </button>
        </div>
      </div>

      {/* Main Grid: Request Builder & Response Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Request Builder */}
        <div className="bg-[#111520] border border-[#232936] rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white uppercase font-mono tracking-wider">
              Request Configuration
            </h2>
            <button
              onClick={async () => {
                const reqText = `${method} ${endpoint}\nX-API-Key: ${apiKey}\n\n${payload}`;
                const ok = await copyToClipboard(reqText);
                if (ok) {
                  setCopiedReq(true);
                  setTimeout(() => setCopiedReq(false), 2000);
                }
              }}
              className="text-xs font-mono text-slate-400 hover:text-white"
            >
              {copiedReq ? 'Copied Request' : 'Copy Request'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="bg-[#0A0D14] border border-[#232936] rounded-lg px-3 py-2 text-xs font-mono font-bold text-emerald-400 outline-none"
            >
              <option value="POST">POST</option>
              <option value="GET">GET</option>
            </select>
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              className="flex-1 bg-[#0A0D14] border border-[#232936] rounded-lg px-3 py-2 text-xs font-mono text-white outline-none focus:border-indigo-500/60"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono text-slate-400 mb-1">
              API Authentication Key (Header: X-API-Key)
            </label>
            <input
              type="text"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="mrk_live_..."
              className="w-full bg-[#0A0D14] border border-[#232936] rounded-lg px-3 py-2 text-xs font-mono text-slate-200 outline-none focus:border-indigo-500/60"
            />
          </div>

          {method === 'POST' && (
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">JSON Payload Body</label>
              <textarea
                rows={9}
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                className="w-full bg-[#0A0D14] border border-[#232936] rounded-xl p-3 text-xs font-mono text-slate-200 outline-none resize-none focus:border-indigo-500/60"
              />
            </div>
          )}

          <div className="pt-2 flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500">
              Live REST call against SQLite service.
            </span>
            <button
              onClick={handleExecute}
              disabled={isLoading}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold font-mono transition-all shadow-md shadow-indigo-600/30"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>{isLoading ? 'Executing...' : 'Send Request'}</span>
            </button>
          </div>
        </div>

        {/* Right: Response Inspector */}
        <div className="bg-[#111520] border border-[#232936] rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-white uppercase font-mono tracking-wider">
                Real Response Payload
              </h2>
              {responseResult && (
                <button
                  onClick={async () => {
                    const ok = await copyToClipboard(JSON.stringify(responseResult, null, 2));
                    if (ok) {
                      setCopiedRes(true);
                      setTimeout(() => setCopiedRes(false), 2000);
                    }
                  }}
                  className="text-xs font-mono text-slate-400 hover:text-white"
                >
                  {copiedRes ? 'Copied Response' : 'Copy JSON'}
                </button>
              )}
            </div>

            {/* Status & Latency Badges */}
            {statusCode !== null && (
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3 bg-[#0A0D14] border border-[#232936] rounded-xl">
                  <div className="text-[10px] font-mono text-slate-500 uppercase">HTTP Status Code</div>
                  <div className="text-sm font-bold font-mono mt-0.5 flex items-center gap-1.5">
                    {statusCode >= 200 && statusCode < 300 ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-400">{statusCode} OK</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-400">{statusCode} ERROR</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-[#0A0D14] border border-[#232936] rounded-xl">
                  <div className="text-[10px] font-mono text-slate-500 uppercase">Response Latency</div>
                  <div className="text-sm font-bold font-mono mt-0.5 text-indigo-400 flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>{latencyMs} ms</span>
                  </div>
                </div>
              </div>
            )}

            {/* Response Viewer */}
            <div className="bg-[#0A0D14] border border-[#232936] rounded-xl p-4 font-mono text-xs text-slate-300 h-80 overflow-y-auto leading-relaxed">
              {isLoading ? (
                <div className="h-full flex items-center justify-center text-slate-500">
                  Executing API query against SQLite database...
                </div>
              ) : responseResult ? (
                <pre>{JSON.stringify(responseResult, null, 2)}</pre>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-600">
                  Click "Send Request" to test endpoint response.
                </div>
              )}
            </div>
          </div>

          <div className="text-[11px] text-slate-500 font-mono">
            Every request is automatically recorded in the API audit log.
          </div>
        </div>
      </div>
    </div>
  );
};
