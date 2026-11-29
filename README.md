# MR K CODE LIBRARY 3.0
## Production Edition — Centralized Code Repository & External AI Agent API Platform

[![Vercel Deployment](https://img.shields.io/badge/Deployment-Vercel%20Production-black?style=flat&logo=vercel)](https://vercel.com)
[![Verified Projects](https://img.shields.io/badge/Verified%20Projects-1%2C000%2B-indigo.svg)](https://github.com/karuppasamy-m02/MR_K_CODE_LIB)
[![REST API](https://img.shields.io/badge/API-REST%20v1%20Ready-emerald.svg)](https://github.com/karuppasamy-m02/MR_K_CODE_LIB)
[![Database](https://img.shields.io/badge/Database-Turso%20%2F%20libSQL%20%2F%20SQLite-blue.svg)](https://turso.tech)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

---

### 1. Platform Purpose & Mandate

**MR K CODE LIBRARY** is a centralized, AI-agent-accessible code repository. 
- **NO INTERNAL AI ENGINE**: The platform contains no internal LLM chatbot, AI model, prompt generator, or code generation service.
- **EXTERNAL AGENT INGESTION**: External AI coding agents (such as Cursor, Windsurf, Copilot, AutoGPT, Claude Code) connect via secure REST APIs to search, retrieve complete production projects, inspect source file trees, and download executable source packages.

---

### 2. 1,000+ Verified Projects Distribution

100% of projects contain full multi-file architectures, dependencies, folder structures, and README setup files:

| Language | Verified Count | Framework / Environment |
| :--- | :---: | :--- |
| **React** | 150 | React 18 / Tailwind CSS / Lucide React |
| **Python** | 150 | FastAPI / PyTorch / Pandas / Uvicorn |
| **JavaScript** | 120 | Modern ES6+ / Node.js / Web APIs |
| **HTML** | 100 | Semantic HTML5 / Responsive Layouts |
| **CSS** | 80 | Modern CSS Grid / Flexbox / CSS Variables |
| **TypeScript** | 80 | TypeScript 5.x / Strict Type Safety |
| **Java** | 60 | Spring Boot 3 / Core Java 21 |
| **C++** | 55 | Modern C++20 / STL / Memory Safety |
| **PHP** | 50 | Modern PHP 8.2 / PDO / SQLite Engine |
| **C** | 45 | C11 Standard / POSIX System Calls |
| **SQL** | 40 | PostgreSQL / SQLite DDL & Analytics |
| **Dart / Flutter** | 40 | Flutter 3.x / Cross-Platform Components |
| **Go** | 15 | Gin Web Framework / Standard Library |
| **Rust** | 10 | Tokio / Axum / Memory Safety |
| **Bash** | 5 | POSIX Bash / Automation Daemons |
| **TOTAL** | **1,000** | **15 Core Languages Supported** |

---

### 3. REST API Reference (`/api/v1`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Live platform health, engine mode, and project count |
| `GET` | `/api/v1/stats` | Database telemetry, language counts, request analytics |
| `GET` | `/api/v1/projects` | Paginated project catalogue with combined multi-filters |
| `POST` | `/api/v1/projects/search` | Structured query endpoint for external AI agents |
| `GET` | `/api/v1/projects/:id` | Full project details, dependencies, and file contents |
| `GET` | `/api/v1/projects/:id/files` | File hierarchy and contents for a specific project |
| `GET` | `/api/v1/projects/:id/download` | Streamed native ZIP archive package |
| `GET` | `/api/v1/languages` | Supported languages and project breakdown |
| `GET` | `/api/v1/categories` | Categories and project breakdown |
| `GET` | `/api/v1/frameworks` | Frameworks and language distribution |
| `POST` | `/api/v1/integrations/register` | Register external AI agent and generate API key |
| `GET` | `/api/v1/integrations/status` | Verify agent credentials and active permissions |

---

### 4. Database Architecture & Persistence

- **Production Cluster**: Supports **Turso / libSQL** persistent external database using `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
- **Local Fallback**: Embedded SQLite using Node.js native `DatabaseSync` (`node:sqlite`).
- **Vercel Serverless Ready**: Auto-detects Vercel runtime and mounts writable database under `/tmp` when running in serverless mode.

---

### 5. Automated Validation & Test Suites

```bash
# Validate 1,000 projects dataset (0 duplicates, full files, complete READMEs)
node scripts/validateProjects.js

# Test all REST API endpoints & security assertions
node scripts/testExternalAgentAPI.js

# Compile frontend build
npm run build
```

---

### 6. Deployment on Vercel

1. Push your repository to GitHub.
2. In the Vercel Dashboard, select **Add New Project** and import `MR_K_CODE_LIB`.
3. Framework Preset: **Vite**.
4. Environment variables (Optional for remote database):
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `JWT_SECRET`
5. Click **Deploy**. Vercel will build the frontend into `dist/` and route `/api/*` requests through [api/index.js](api/index.js).
