// server/db.js
// SQLite database engine for MR K CODE LIBRARY using native node:sqlite

import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isVercel = process.env.VERCEL === '1' || process.env.AWS_LAMBDA_FUNCTION_NAME;
const DB_PATH = isVercel
  ? path.resolve('/tmp', 'mrk_database.sqlite')
  : path.resolve(__dirname, '../database.sqlite');
const db = new DatabaseSync(DB_PATH);

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    category_id TEXT NOT NULL,
    language TEXT NOT NULL,
    language_id TEXT NOT NULL,
    framework TEXT,
    difficulty TEXT NOT NULL,
    description TEXT NOT NULL,
    full_description TEXT,
    folder_structure TEXT,
    readme TEXT,
    stars INTEGER DEFAULT 0,
    forks INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    dependencies TEXT,
    installation TEXT,
    execution TEXT,
    tags TEXT,
    keywords TEXT,
    author_name TEXT,
    author_role TEXT,
    created_at TEXT,
    updated_at TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_projects_lang ON projects(language_id);
  CREATE INDEX IF NOT EXISTS idx_projects_cat ON projects(category_id);
  CREATE INDEX IF NOT EXISTS idx_projects_diff ON projects(difficulty);

  CREATE TABLE IF NOT EXISTS project_files (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    path TEXT NOT NULL,
    name TEXT NOT NULL,
    content TEXT NOT NULL,
    language TEXT NOT NULL,
    size INTEGER DEFAULT 0,
    FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_files_proj ON project_files(project_id);

  CREATE TABLE IF NOT EXISTS integrations (
    id TEXT PRIMARY KEY,
    app_name TEXT NOT NULL,
    client_id TEXT UNIQUE NOT NULL,
    api_key_hash TEXT NOT NULL,
    api_key_display TEXT NOT NULL,
    contact_email TEXT,
    description TEXT,
    permissions TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    total_requests INTEGER DEFAULT 0,
    rate_limit INTEGER DEFAULT 1000,
    last_active_at TEXT,
    created_at TEXT
  );

  CREATE TABLE IF NOT EXISTS api_request_logs (
    id TEXT PRIMARY KEY,
    integration_id TEXT,
    app_name TEXT,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    status_code INTEGER NOT NULL,
    latency_ms INTEGER NOT NULL,
    ip_address TEXT,
    request_summary TEXT,
    timestamp TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_logs_time ON api_request_logs(timestamp DESC);
`);

// Seed 520 Curated Projects if database is empty
function seedProjectsIfEmpty() {
  const countRow = db.prepare('SELECT count(*) as count FROM projects').get();
  if (countRow && countRow.count >= 700) {
    console.log(`[DB] SQLite database already contains ${countRow.count} projects.`);
    return;
  }

  const projectsJsonPath = path.resolve(__dirname, '../src/data/projectsData.json');
  if (!fs.existsSync(projectsJsonPath)) {
    console.warn('[DB] Warning: projectsData.json not found to seed.');
    return;
  }

  console.log('[DB] Seeding SQLite database with 700 curated projects...');
  const raw = fs.readFileSync(projectsJsonPath, 'utf8');
  const projects = JSON.parse(raw);

  const insertProjectStmt = db.prepare(`
    INSERT OR REPLACE INTO projects (
      id, title, slug, category, category_id, language, language_id,
      framework, difficulty, description, full_description, folder_structure,
      readme, stars, forks, views, dependencies, installation, execution,
      tags, keywords, author_name, author_role, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?
    )
  `);

  const insertFileStmt = db.prepare(`
    INSERT OR REPLACE INTO project_files (
      id, project_id, path, name, content, language, size
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  let count = 0;
  for (const p of projects) {
    insertProjectStmt.run(
      p.id,
      p.title,
      p.slug,
      p.category,
      p.categoryId || p.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      p.language,
      p.languageId || p.language.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      p.framework || '',
      p.difficulty || 'Intermediate',
      p.description || '',
      p.fullDescription || p.description || '',
      p.folderStructure || '',
      p.readme || '',
      p.stars || 0,
      p.forks || 0,
      p.views || 0,
      JSON.stringify(p.dependencies || {}),
      JSON.stringify(p.installation || []),
      JSON.stringify(p.execution || []),
      JSON.stringify(p.tags || []),
      JSON.stringify(p.keywords || []),
      p.author?.name || 'MR K Engineering',
      p.author?.role || 'Core Maintainer',
      p.createdAt || new Date().toISOString(),
      p.updatedAt || new Date().toISOString()
    );

    if (Array.isArray(p.files)) {
      for (const f of p.files) {
        insertFileStmt.run(
          `${p.id}_${f.name}_${Math.random().toString(36).substring(2, 6)}`,
          p.id,
          f.path,
          f.name,
          f.content || '',
          f.language || 'plaintext',
          f.size || (f.content ? f.content.length : 0)
        );
      }
    }
    count++;
  }

  console.log(`[DB] Successfully seeded ${count} projects into SQLite.`);
}

// Seed Initial Default Integration for External Agents
function seedDefaultIntegrationIfEmpty() {
  const row = db.prepare('SELECT count(*) as count FROM integrations').get();
  if (row && row.count > 0) return;

  const defaultKey = 'mrk_live_demo_ai_agent_key_2026';
  const hash = crypto.createHash('sha256').update(defaultKey).digest('hex');

  const insertIntegration = db.prepare(`
    INSERT INTO integrations (
      id, app_name, client_id, api_key_hash, api_key_display,
      contact_email, description, permissions, status,
      total_requests, rate_limit, last_active_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertIntegration.run(
    'integ_demo_agent_01',
    'External AI Coding Agent (Default)',
    'client_mrk_ai_agent_prod',
    hash,
    'mrk_live_demo••••••••••••2026',
    'agent@mrkcodelib.internal',
    'Pre-authorized external AI agent for code retrieval, project synthesis, and search API.',
    JSON.stringify(['read:projects', 'read:files', 'download:projects', 'search:advanced']),
    'active',
    42,
    5000,
    new Date().toISOString(),
    new Date().toISOString()
  );

  console.log(`[DB] Created default external AI agent integration (Key: ${defaultKey})`);
}

seedProjectsIfEmpty();
seedDefaultIntegrationIfEmpty();

export default db;
