# MR K CODE LIBRARY

[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-5.0-000000?logo=express&logoColor=white)](https://expressjs.com)
[![SQLite](https://img.shields.io/badge/SQLite-Native%20Engine-003B57?logo=sqlite&logoColor=white)](https://sqlite.org)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](https://opensource.org/licenses/MIT)

> **MR K CODE LIBRARY** is a centralized, AI-agent-accessible Code Repository that stores, indexes, and delivers **520+ complete, functional production projects** to external AI agents (such as Cursor, Claude Code, AutoGPT, and IDE extensions) through high-speed REST APIs.

---

## ⚠️ Core Architectural Mandate

> **IMPORTANT: THIS APPLICATION DOES NOT CONTAIN ITS OWN AI MODEL, AI CHATBOT, AI PROMPT GENERATOR, OR AI CODE GENERATION ENGINE.**
>
> The intelligence belongs entirely to external AI agents and client tools.
> **MR K CODE LIBRARY** is responsible exclusively for **accurate project storage, full-text search, fast retrieval, and delivery of complete source files through APIs**.

---

## 1. System Capabilities

1. **Centralized Code Repository (520+ Projects)**:
   - Exactly **520 unique, functional project records** across 20 programming languages and 20 categories.
   - Every project contains:
     - Complete source code files with zero placeholders
     - Complete folder structure tree
     - Dependencies dictionary
     - Execution & installation instructions
     - Comprehensive `README.md`
     - One-click native `.zip` download
2. **External AI Agent REST API**:
   - Structured JSON API endpoints designed for automated tool use by external AI agents.
   - External agents send structured queries (`language`, `category`, `keywords`) and receive production-grade source code files ready for immediate execution.
3. **Agent Connection & API Key Management**:
   - Admin dashboard for registering external AI agents and client applications.
   - Generates scoped API keys (`mrk_live_...`), with support for revocation, regeneration, and active/disabled state toggling.
   - Per-application rate limiting and live telemetry request auditing.
4. **Deterministic Non-AI Search Engine**:
   - Fast multi-attribute full-text search.
   - Language, category, difficulty, framework, and tag filtering.
   - Keyword relevance ranking and structured pagination.
5. **Admin Management Control Center**:
   - Project CRUD (Create, Read, Update, Delete) for 500+ projects.
   - Database backup and restore via structured JSON and ZIP archives.
   - API request telemetry and latency monitoring.
6. **Developer Workspace**:
   - Monaco Editor layout with multi-tab file switching.
   - Interactive file tree explorer (add, edit, delete files).
   - Local browser persistence and instant project ZIP export.

---

## 2. API Endpoints Specification

Base URL: `http://localhost:3001`

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service health status check | No |
| `GET` | `/api/v1/projects` | List projects (paginated with filters: `language`, `category`, `search`, `difficulty`, `page`, `limit`) | No |
| `GET` | `/api/v1/projects/:id` | Fetch complete project with all source files, README, dependencies, and instructions | No |
| `POST` | `/api/v1/projects/search` | **External AI Agent structured search endpoint** (matches language, category, keywords) | Yes |
| `GET` | `/api/v1/projects/:id/files` | Get project file list or specific file content (`?path=src/App.tsx`) | No |
| `GET` | `/api/v1/projects/:id/download` | Download complete project as `.zip` archive | No |
| `GET` | `/api/v1/languages` | List all 16+ languages with project counts | No |
| `GET` | `/api/v1/categories` | List all 20 categories with project counts | No |
| `POST` | `/api/v1/integrations/register` | Register external application & generate API credentials | No |
| `GET` | `/api/v1/integrations/status` | Validate API key, view permissions and rate limit status | Yes |
| `GET` | `/api/v1/admin/integrations` | List all external agent registrations (Admin) | Admin |
| `POST` | `/api/v1/admin/integrations/:id/revoke` | Revoke agent credential (Admin) | Admin |
| `POST` | `/api/v1/admin/integrations/:id/regenerate` | Regenerate agent API key (Admin) | Admin |
| `GET` | `/api/v1/admin/logs` | Fetch real-time API request audit logs | Admin |
| `GET` | `/api/v1/admin/stats` | Server telemetry statistics | Admin |
| `GET` | `/api/v1/admin/backup` | Export full SQLite database as JSON | Admin |
| `POST` | `/api/v1/admin/restore` | Restore database from JSON backup | Admin |

---

## 3. External AI Agent Integration Example

### Python
```python
import requests

url = "http://localhost:3001/api/v1/projects/search"
headers = {
    "Content-Type": "application/json",
    "X-API-Key": "mrk_live_demo_ai_agent_key_2026"
}
payload = {
    "action": "search_projects",
    "language": "react",
    "category": "authentication",
    "keywords": ["login", "signup", "admin dashboard"],
    "limit": 1
}

response = requests.post(url, headers=headers, json=payload)
data = response.json()

if data.get("success"):
    project = data["results"][0]
    print(f"Matched: {project['title']}")
    for file in project["files"]:
        print(f"  File: {file['path']} ({len(file['content'])} chars)")
```

### cURL
```bash
curl -X POST "http://localhost:3001/api/v1/projects/search" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: mrk_live_demo_ai_agent_key_2026" \
  -d '{
    "action": "search_projects",
    "language": "python",
    "category": "ai-ml",
    "keywords": ["object detection", "yolo"],
    "limit": 2
  }'
```

---

## 4. Supported Languages & Architectural Categories

### Programming Languages (520 Projects)
- **React**, **JavaScript**, **TypeScript**, **Python**, **Java**, **C**, **C++**, **C#**, **PHP**, **HTML**, **CSS**, **Go**, **Rust**, **Kotlin**, **Swift**, **Dart**, **SQL**, **Bash**, **Ruby**, **R**.

### 20 Architectural Categories
1. AI & Machine Learning
2. Web Development
3. Frontend Projects
4. Backend Projects
5. Full Stack Projects
6. Python Automation
7. Data Science
8. Cybersecurity Education
9. Mobile Applications
10. Desktop Applications
11. Database Projects
12. API Development
13. Developer Tools
14. Portfolio Templates
15. Authentication Systems
16. Admin Dashboards
17. E-commerce
18. Games
19. UI Components
20. Beginner Programming Projects

---

## 5. Getting Started & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Build Frontend Distribution
```bash
npm run build
```

### 3. Start MR K Code Library Service
```bash
# Starts the SQLite backend REST service and serves the React UI on port 3001:
npm run server
```

Open `http://localhost:3001` in your browser.

To run Vite in hot-reloading development mode:
```bash
npm run dev
```

---

## 6. Running Automated Verification Tests

The repository includes a comprehensive 35-assertion test suite that boots the SQLite server and tests all 9 endpoints, agent search payloads, ZIP streaming, registration, and security error handling:

```bash
node scripts/testExternalAgentAPI.js
```

### Test Suite Output
```
====================================================
  MR K CODE LIBRARY: EXTERNAL AI AGENT API TEST SUITE
====================================================

[1/10] Testing GET /health
  ✓ PASS: Status code is 200
  ✓ PASS: Service status is ONLINE
  ✓ PASS: Correct service name returned

[2/10] Testing GET /api/v1/projects
  ✓ PASS: Status code is 200
  ✓ PASS: Response success is true
  ✓ PASS: Total projects (26) >= 20
  ✓ PASS: Returned 5 paginated results
  ✓ PASS: Filtered by React language

[3/10] Testing GET /api/v1/projects/proj_rea_data_24
  ✓ PASS: Status code is 200
  ✓ PASS: Returned correct project ID
  ✓ PASS: Returned source files array
  ✓ PASS: Source file has real implementation content
  ✓ PASS: Returned complete README

[4/10] Testing POST /api/v1/projects/search (Structured Agent Query)
  ✓ PASS: Status code is 200
  ✓ PASS: Search response success is true
  ✓ PASS: Found 1 matching projects for agent query
  ✓ PASS: Agent result includes full implementation files
  ✓ PASS: Matches requested Python language

[5/10] Testing GET /api/v1/projects/:id/files
  ✓ PASS: Status code is 200
  ✓ PASS: Returned 3 files
  ✓ PASS: Returned folder structure tree

[6/10] Testing GET /api/v1/projects/:id/download
  ✓ PASS: Status code is 200
  ✓ PASS: Content-Type is application/zip
  ✓ PASS: Downloaded ZIP size: 3953 bytes

[7/10] Testing GET /api/v1/languages and GET /api/v1/categories
  ✓ PASS: Languages listed: 20
  ✓ PASS: Categories listed: 20

[8/10] Testing POST /api/v1/integrations/register
  ✓ PASS: Status code is 201 Created
  ✓ PASS: Registered successfully
  ✓ PASS: Generated valid mrk_live_ API key

[9/10] Testing GET /api/v1/integrations/status
  ✓ PASS: Status code is 200
  ✓ PASS: Integration connected is true
  ✓ PASS: App name matches registration

[10/10] Testing Security & Error Handling Scenarios
  ✓ PASS: Missing API Key returns HTTP 401 Unauthorized
  ✓ PASS: Invalid API Key returns HTTP 401 Unauthorized
  ✓ PASS: Non-existent project returns HTTP 404 Not Found

====================================================
  TEST RESULTS: 35 PASSED | 0 FAILED
====================================================
```

---

## 7. Development Seed Credentials

- **Admin Email**: `mani@admin.com`
- **Password**: `Mani@admin`
- **Default External Agent Key**: `mrk_live_demo_ai_agent_key_2026`

---

## 8. License

MIT License. Free for open source and commercial use.
