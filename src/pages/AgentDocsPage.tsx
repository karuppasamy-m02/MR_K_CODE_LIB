// =========================================================================
// MR K CODE LIBRARY - AGENT API DOCUMENTATION & INTERACTIVE EXPLORER
// REST API documentation, external agent integration guides, and live console
// =========================================================================

import React, { useState } from 'react';
import {
  Terminal,
  BookOpen,
  Code2,
  Copy,
  Check,
  Play,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Layers,
  Key,
  Globe,
  Database,
  Cpu,
} from 'lucide-react';
import { copyToClipboard } from '../utils/zipExporter';
import { agentApiClient } from '../services/agentApiClient';

interface EndpointSpec {
  method: 'GET' | 'POST';
  path: string;
  summary: string;
  description: string;
  authRequired: boolean;
  sampleBody?: any;
  sampleResponse: any;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    method: 'POST',
    path: '/api/v1/resources/search',
    summary: 'Search Web Development Resource Suite',
    description: 'Structured search endpoint specifically designed for external AI agents querying the 1,430+ Web Development resource suite. Filters by category, subcategory, keywords, type (project/component/snippet), and returns complete files, preview HTML, and metadata.',
    authRequired: true,
    sampleBody: {
      action: 'search_resources',
      category: 'Bootstrap 5 Resources',
      keywords: ['navbar', 'sidebar', 'responsive'],
      type: 'component',
      limit: 5,
    },
    sampleResponse: {
      success: true,
      action: 'search_resources',
      total_matches: 5,
      latency_ms: 8,
      results: [
        {
          id: 'mrk_res_bs5_001',
          title: 'Bootstrap 5 Responsive Dark Navbar Component',
          slug: 'bootstrap-5-responsive-dark-navbar-component',
          category: 'Bootstrap 5 Resources',
          subcategory: 'Navbar & Navigation',
          resource_type: 'component',
          language: 'HTML',
          framework: 'Bootstrap 5.3',
          difficulty: 'Beginner',
          is_preview_ready: true,
          files: [
            { path: 'index.html', content: '<nav class="navbar navbar-expand-lg navbar-dark bg-dark">...</nav>' }
          ],
        },
      ],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/resources',
    summary: 'Query Unified Web Development Resources',
    description: 'Query and filter the entire 1,430+ Web Development Resource suite across all 16 categories, resource types (projects, components, snippets), and frameworks.',
    authRequired: true,
    sampleResponse: {
      success: true,
      page: 1,
      limit: 20,
      total: 1430,
      total_pages: 72,
      latency_ms: 10,
      results: [
        {
          id: 'mrk_res_bs5_001',
          title: 'Bootstrap 5 Responsive Dark Navbar Component',
          category: 'Bootstrap 5 Resources',
          resource_type: 'component',
          is_preview_ready: true,
        },
      ],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/snippets',
    summary: 'List Reusable Code Snippets',
    description: 'Direct convenience endpoint returning high-quality, reusable utility snippets across CSS, JavaScript, TypeScript, and HTML.',
    authRequired: true,
    sampleResponse: {
      success: true,
      count: 20,
      snippets: [
        {
          id: 'mrk_res_css_001',
          title: 'CSS Modern Flexbox Holy Grail Layout Snippet',
          category: 'CSS Resources',
          language: 'CSS',
        },
      ],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/components',
    summary: 'List UI Component Library Records',
    description: 'Fetches isolated, plug-and-play UI components (buttons, modals, navbars, cards, accordions, data tables).',
    authRequired: true,
    sampleResponse: {
      success: true,
      count: 20,
      components: [
        {
          id: 'mrk_res_uic_001',
          title: 'Accessible Accessible Modal Dialog with Focus Trap',
          category: 'UI Component Library',
          framework: 'Vanilla JS / Accessible HTML5',
        },
      ],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/documentation',
    summary: 'Retrieve Platform Development Guides',
    description: 'Retrieves developer documentation, architectural patterns, and integration guides stored in the library.',
    authRequired: true,
    sampleResponse: {
      success: true,
      count: 30,
      documentation: [
        {
          id: 'mrk_res_dev_001',
          title: 'Modern Web Architecture and Scalability Best Practices',
          content: '# Modern Web Architecture...',
        },
      ],
    },
  },
  {
    method: 'POST',
    path: '/api/v1/projects/search',
    summary: 'AI Agent Structured Project Search',
    description: 'Primary structured endpoint for external AI agents (Cursor, Claude Code, AutoGPT). Matches language, category, and keywords, returning complete source code files, dependencies, and instructions.',
    authRequired: true,
    sampleBody: {
      action: 'search_projects',
      category: 'web-development',
      subcategory: 'login-pages',
      language: 'react',
      framework: 'vite',
      design_style: 'glassmorphism',
      keywords: ['login', 'signup', 'auth'],
      limit: 20,
    },
    sampleResponse: {
      success: true,
      action: 'search_projects',
      total_matches: 120,
      latency_ms: 12,
      results: [
        {
          project_id: 'mrk_auth_002',
          title: 'Modern Glassmorphism Login',
          language: 'HTML',
          framework: 'HTML5 / CSS3 / Vanilla JS',
          category: 'Web Development',
          subcategory: 'Authentication UI',
          design_style: 'Glassmorphism',
          color_theme: 'Dark',
          difficulty: 'Beginner',
          description: 'Complete, responsive glassmorphism login and authentication template featuring accessible markup, form validation, and password toggle controls.',
          files: [
            { path: 'index.html', content: '<!DOCTYPE html>...' },
            { path: 'styles.css', content: '/* Glassmorphism CSS */...' },
            { path: 'script.js', content: '// Client Validation Logic...' }
          ],
          dependencies: {},
          installation: ['# Static template. No build required.'],
          execution: ['npx serve .'],
          readme: '# Modern Glassmorphism Login\n\nSetup instructions...',
        },
      ],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/projects',
    summary: 'List Projects (Paginated & Filtered)',
    description: 'Retrieve catalog projects with support for search, language, category, difficulty, framework, and sort filters.',
    authRequired: false,
    sampleResponse: {
      success: true,
      page: 1,
      limit: 20,
      total: 1000,
      total_pages: 50,
      latency_ms: 8,
      results: [
        {
          id: 'proj_pyt_aiml_01',
          title: 'Computer Vision Real-Time Object Detection in Python',
          language: 'Python',
          category: 'AI & Machine Learning',
          difficulty: 'Advanced',
          stars: 485,
          tags: ['python', 'yolo', 'opencv'],
        },
      ],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/projects/:id',
    summary: 'Get Complete Project by ID',
    description: 'Fetches the complete project specification, including every single source code file, dependencies, folder structure, and execution steps.',
    authRequired: false,
    sampleResponse: {
      success: true,
      project: {
        project_id: 'proj_pyt_aiml_01',
        title: 'Neural Conversational Agent in Python',
        language: 'Python',
        framework: 'FastAPI / PyTorch',
        files: [{ path: 'app.py', content: '...' }, { path: 'README.md', content: '...' }],
        folder_structure: '├── app.py\n└── README.md',
      },
    },
  },
  {
    method: 'GET',
    path: '/api/v1/projects/:id/files',
    summary: 'Get Project Files or Individual File',
    description: 'Returns the file list and tree, or pass `?path=src/App.tsx` to fetch one specific file content.',
    authRequired: false,
    sampleResponse: {
      success: true,
      project_id: 'proj_rea_auth_01',
      total_files: 3,
      files: [{ path: 'src/App.tsx', name: 'App.tsx', language: 'typescript', size: 1240 }],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/projects/:id/preview',
    summary: 'Get Isolated HTML Sandbox Preview',
    description: 'Returns the isolated, executable preview HTML for client-side rendering in iframe sandboxes.',
    authRequired: false,
    sampleResponse: '<html>...sandboxed live application...</html>',
  },
  {
    method: 'GET',
    path: '/api/v1/projects/:id/download',
    summary: 'Download Project ZIP Archive',
    description: 'Streams the complete project source files as a native .zip archive attachment directly to external agents or curl.',
    authRequired: false,
    sampleResponse: 'Binary stream: application/zip',
  },
  {
    method: 'GET',
    path: '/api/v1/languages',
    summary: 'List Supported Languages',
    description: 'Returns all 16+ programming languages with available project counts.',
    authRequired: false,
    sampleResponse: {
      success: true,
      total: 20,
      languages: [
        { name: 'Python', id: 'python', project_count: 150 },
        { name: 'React', id: 'react', project_count: 150 },
      ],
    },
  },
  {
    method: 'GET',
    path: '/api/v1/categories',
    summary: 'List Project Categories',
    description: 'Returns all architectural categories with available project counts.',
    authRequired: false,
    sampleResponse: {
      success: true,
      total: 20,
      categories: [
        { name: 'Web Development', id: 'web-dev', project_count: 1430 },
        { name: 'AI & Machine Learning', id: 'ai-ml', project_count: 50 },
      ],
    },
  },
  {
    method: 'POST',
    path: '/api/v1/integrations/register',
    summary: 'Register External AI Application',
    description: 'External agents or developer tools register their application to receive a client ID and live API key.',
    authRequired: false,
    sampleBody: {
      app_name: 'Cursor IDE Agent Extension',
      contact_email: 'dev@external-agent.org',
      description: 'Automated retrieval of production templates into editor.',
      permissions: ['projects:read', 'resources:read', 'snippets:read', 'components:read', 'files:read', 'downloads:read', 'previews:read', 'categories:read', 'documentation:read'],
    },
    sampleResponse: {
      success: true,
      integration: {
        id: 'integ_171128_abc',
        app_name: 'Cursor IDE Agent Extension',
        client_id: 'client_171128_abc',
        api_key: 'mrk_live_4f89d... (Shown once)',
        permissions: ['projects:read', 'resources:read', 'files:read'],
      },
    },
  },
  {
    method: 'GET',
    path: '/api/v1/integrations/status',
    summary: 'Integration Authentication Status',
    description: 'Validates API key authenticity and returns app name, permissions, and request metrics.',
    authRequired: true,
    sampleResponse: {
      success: true,
      connected: true,
      integration: {
        id: 'integ_agent_primary',
        app_name: 'External AI Coding Agent',
        status: 'active',
        permissions: ['projects:read', 'resources:read', 'files:read', 'downloads:read'],
      },
    },
  },
];

export const AgentDocsPage: React.FC = () => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<EndpointSpec>(ENDPOINTS[0]);
  const [activeCodeLang, setActiveCodeLang] = useState<'python' | 'curl' | 'js'>('python');
  const [copied, setCopied] = useState(false);

  // Live Console State
  const [consolePath, setConsolePath] = useState('/api/v1/projects/search');
  const [consoleMethod, setConsoleMethod] = useState<'GET' | 'POST'>('POST');
  const [consoleBody, setConsoleBody] = useState(JSON.stringify(ENDPOINTS[0].sampleBody, null, 2));
  const [consoleResponse, setConsoleResponse] = useState<any>(null);
  const [consoleLoading, setConsoleLoading] = useState(false);
  const [consoleLatency, setConsoleLatency] = useState<number | null>(null);

  const handleSelectEndpoint = (ep: EndpointSpec) => {
    setSelectedEndpoint(ep);
    setConsolePath(ep.path);
    setConsoleMethod(ep.method);
    setConsoleBody(ep.sampleBody ? JSON.stringify(ep.sampleBody, null, 2) : '');
    setConsoleResponse(null);
  };

  const handleRunConsoleTest = async () => {
    setConsoleLoading(true);
    setConsoleResponse(null);
    const start = performance.now();

    try {
      if (consoleMethod === 'POST' && consolePath === '/api/v1/projects/search') {
        const body = JSON.parse(consoleBody || '{}');
        const res = await agentApiClient.searchForAgent(body);
        setConsoleLatency(Math.round(performance.now() - start));
        setConsoleResponse(res);
      } else {
        const res = await fetch(consolePath, {
          method: consoleMethod,
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': 'YOUR_API_KEY',
          },
          body: consoleMethod === 'POST' ? consoleBody : undefined,
        });
        const data = await res.json();
        setConsoleLatency(Math.round(performance.now() - start));
        setConsoleResponse(data);
      }
    } catch (err: any) {
      setConsoleLatency(Math.round(performance.now() - start));
      setConsoleResponse({ error: err.message });
    }
    setConsoleLoading(false);
  };

  const generateCodeSnippet = () => {
    const key = 'YOUR_API_KEY';
    const baseUrl = 'http://localhost:3001';

    if (activeCodeLang === 'python') {
      if (selectedEndpoint.method === 'POST') {
        return `import requests

url = "${baseUrl}${selectedEndpoint.path}"
headers = {
    "Content-Type": "application/json",
    "X-API-Key": "${key}"
}
payload = ${JSON.stringify(selectedEndpoint.sampleBody || {}, null, 4)}

response = requests.post(url, headers=headers, json=payload)
data = response.json()

print(f"Status: {response.status_code}")
print(f"Total Matches: {data.get('total_matches')}")
for project in data.get("results", []):
    print(f"-> {project['title']} ({len(project['files'])} files)")
`;
      } else {
        return `import requests

url = "${baseUrl}${selectedEndpoint.path.replace(':id', 'proj_rea_auth_01')}"
headers = {"X-API-Key": "${key}"}

response = requests.get(url, headers=headers)
data = response.json()
print(data)
`;
      }
    } else if (activeCodeLang === 'curl') {
      if (selectedEndpoint.method === 'POST') {
        return `curl -X POST "${baseUrl}${selectedEndpoint.path}" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: ${key}" \\
  -d '${JSON.stringify(selectedEndpoint.sampleBody || {})}'
`;
      } else {
        return `curl -X GET "${baseUrl}${selectedEndpoint.path.replace(':id', 'proj_rea_auth_01')}" \\
  -H "X-API-Key: ${key}"
`;
      }
    } else {
      // JavaScript
      if (selectedEndpoint.method === 'POST') {
        return `const response = await fetch("${baseUrl}${selectedEndpoint.path}", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-API-Key": "${key}",
  },
  body: JSON.stringify(${JSON.stringify(selectedEndpoint.sampleBody || {}, null, 2)}),
});

const data = await response.json();
console.log("Matched projects:", data.results);
`;
      } else {
        return `const response = await fetch("${baseUrl}${selectedEndpoint.path.replace(':id', 'proj_rea_auth_01')}", {
  headers: { "X-API-Key": "${key}" }
});
const data = await response.json();
console.log(data);
`;
      }
    }
  };

  const handleCopyCode = async () => {
    const ok = await copyToClipboard(generateCodeSnippet());
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#232936]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Globe className="w-6 h-6 text-indigo-400" />
            <span>MR K External Agent API Specification</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete REST API documentation and interactive test console for external AI agents, autonomous dev bots, and IDE plugins.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            SQLite API Service Active (Port 3001)
          </span>
        </div>
      </div>

      {/* API Overview Architecture Banner */}
      <div className="p-5 bg-[#111520] border border-[#232936] rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
            <Key className="w-4 h-4 text-indigo-400" />
            <span>Authentication Protocol</span>
          </h3>
          <p className="text-xs text-slate-300">
            Pass your generated integration key via HTTP Header: <code className="text-indigo-300 bg-[#0A0D14] px-1.5 py-0.5 rounded border border-[#232936]">X-API-Key: mrk_live_...</code> or <code className="text-indigo-300 bg-[#0A0D14] px-1.5 py-0.5 rounded border border-[#232936]">Authorization: Bearer mrk_live_...</code>
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3 py-1.5 rounded-lg bg-[#0A0D14] border border-[#232936] text-[11px] font-mono text-slate-400">
            Test Key (Optional): <span className="text-indigo-400">mrk_live_production_key</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Endpoint List & Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Endpoints Menu (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          <div className="text-[11px] font-mono uppercase text-slate-500 px-1 font-semibold">
            All {ENDPOINTS.length} REST Endpoints
          </div>

          <div className="space-y-1.5">
            {ENDPOINTS.map((ep) => {
              const isSelected = selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method;
              return (
                <button
                  key={`${ep.method}-${ep.path}`}
                  onClick={() => handleSelectEndpoint(ep)}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs ${
                    isSelected
                      ? 'bg-[#181F30] border-indigo-500/50 text-white shadow-md'
                      : 'bg-[#111520] hover:bg-[#141A28] border-[#232936] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        ep.method === 'POST' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-cyan-500/15 text-cyan-400'
                      }`}
                    >
                      {ep.method}
                    </span>
                    {ep.authRequired && (
                      <span className="text-[9px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.2 rounded">
                        AUTH
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-slate-200 truncate">{ep.path}</div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5">{ep.summary}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Endpoint Specification & Code Generator (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Endpoint Details Card */}
          <div className="bg-[#111520] border border-[#232936] rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-1 rounded ${
                    selectedEndpoint.method === 'POST' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/20 text-cyan-400'
                  }`}
                >
                  {selectedEndpoint.method}
                </span>
                <span className="font-mono text-sm font-bold text-white">{selectedEndpoint.path}</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{selectedEndpoint.summary}</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedEndpoint.description}</p>

            {/* Code Snippets Bar */}
            <div className="pt-2 border-t border-[#1C2333]">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  {(['python', 'curl', 'js'] as const).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setActiveCodeLang(lang)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono uppercase transition-colors ${
                        activeCodeLang === lang
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'bg-[#0A0D14] text-slate-400 hover:text-white'
                      }`}
                    >
                      {lang === 'js' ? 'Node.js' : lang}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 text-xs text-slate-400 hover:text-white font-mono"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>

              <div className="bg-[#0A0D14] border border-[#232936] rounded-xl p-4 font-mono text-xs text-indigo-300 overflow-x-auto leading-relaxed">
                <pre>{generateCodeSnippet()}</pre>
              </div>
            </div>
          </div>

          {/* Interactive Live API Console */}
          <div className="bg-[#111520] border border-[#232936] rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />
                <span>Interactive Live API Console</span>
              </h3>
              {consoleLatency && (
                <span className="text-xs font-mono text-emerald-400">Response time: {consoleLatency} ms</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-2 bg-[#0A0D14] border border-[#232936] rounded-lg font-mono text-xs font-bold text-emerald-400">
                {consoleMethod}
              </span>
              <input
                type="text"
                value={consolePath}
                onChange={(e) => setConsolePath(e.target.value)}
                className="flex-1 bg-[#0A0D14] border border-[#232936] rounded-lg px-3 py-2 text-xs font-mono text-white outline-none focus:border-indigo-500/60"
              />
              <button
                onClick={handleRunConsoleTest}
                disabled={consoleLoading}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold font-mono transition-colors flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
              >
                <span>{consoleLoading ? 'Sending...' : 'Execute Request'}</span>
              </button>
            </div>

            {consoleMethod === 'POST' && (
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Request Payload (JSON)</label>
                <textarea
                  rows={4}
                  value={consoleBody}
                  onChange={(e) => setConsoleBody(e.target.value)}
                  className="w-full bg-[#0A0D14] border border-[#232936] rounded-xl p-3 text-xs font-mono text-slate-200 outline-none resize-none focus:border-indigo-500/60"
                />
              </div>
            )}

            {consoleResponse && (
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Real API Response</label>
                <div className="bg-[#0A0D14] border border-[#232936] rounded-xl p-4 font-mono text-xs text-slate-200 max-h-72 overflow-y-auto leading-relaxed">
                  <pre>{JSON.stringify(consoleResponse, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
