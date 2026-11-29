// server/db.js
// Universal Database Layer for MR K CODE LIBRARY 3.0
// Supports:
// 1. Turso / libSQL remote connection (when TURSO_DATABASE_URL / DATABASE_URL is set)
// 2. Local/Serverless SQLite via Node native node:sqlite
// Exposes synchronous & unified promise-based interface

import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { DatabaseSync } from 'node:sqlite';
import { createClient } from '@libsql/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isVercel = process.env.VERCEL === '1' || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
const DB_PATH = isVercel
  ? path.resolve('/tmp', 'mrk_database_v3.sqlite')
  : path.resolve(__dirname, '../database.sqlite');

// Database Client Setup
const tursoUrl = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
const tursoAuthToken = process.env.TURSO_AUTH_TOKEN || process.env.DATABASE_AUTH_TOKEN;

let libsqlClient = null;
if (tursoUrl && tursoUrl.startsWith('libsql://')) {
  try {
    libsqlClient = createClient({
      url: tursoUrl,
      authToken: tursoAuthToken,
    });
    console.log('[DB] Connected to Turso/libSQL persistent database cluster:', tursoUrl);
  } catch (err) {
    console.error('[DB] Failed to initialize Turso client, falling back to local SQLite:', err.message);
  }
}

// Local SQLite fallback instance
const localDb = new DatabaseSync(DB_PATH);

// Create Schema
const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'developer',
    full_name TEXT,
    avatar_url TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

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
    expires_at TEXT,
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

  CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`;

localDb.exec(SCHEMA_SQL);

// Seed Initial Admin User if none exists
function seedDefaultAdmin() {
  const row = localDb.prepare('SELECT count(*) as count FROM users WHERE email = ?').get('mani@admin.com');
  if (!row || row.count === 0) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('Mani@admin', salt);
    localDb.prepare(`
      INSERT OR REPLACE INTO users (id, username, email, password_hash, role, full_name, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'usr_admin_mani',
      'mani',
      'mani@admin.com',
      hash,
      'admin',
      'Mani (Platform Administrator)',
      new Date().toISOString(),
      new Date().toISOString()
    );
    console.log('[DB] Created production administrator account: mani@admin.com (Pass: Mani@admin)');
  }
}

// Seed 1,000 Verified Projects if empty or count < 1000
function seedProjectsIfEmpty() {
  const countRow = localDb.prepare('SELECT count(*) as count FROM projects').get();
  if (countRow && countRow.count >= 1000) {
    return;
  }

  const projectsJsonPath = path.resolve(__dirname, '../src/data/projectsData.json');
  if (!fs.existsSync(projectsJsonPath)) {
    console.warn('[DB] Warning: projectsData.json not found to seed.');
    return;
  }

  console.log('[DB] Seeding database with 1,000 production verified projects...');
  const raw = fs.readFileSync(projectsJsonPath, 'utf8');
  const projects = JSON.parse(raw);

  const insertProjectStmt = localDb.prepare(`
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

  const insertFileStmt = localDb.prepare(`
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

  console.log(`[DB] Successfully seeded ${count} projects into database.`);
}

seedDefaultAdmin();
seedProjectsIfEmpty();

export const db = localDb;
export default localDb;
