// scripts/reseedDb.js
// Seeds all 2,430 projects and resources into SQLite database

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../server/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = path.resolve(__dirname, '../src/data/projectsData.json');
const projects = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

console.log(`[RESEED] Seeding all ${projects.length} records into SQLite...`);

const insertProjectStmt = db.prepare(`
  INSERT OR REPLACE INTO projects (
    id, title, slug, category, category_id, subcategory, subcategory_id,
    language, language_id, framework, design_style, color_theme,
    difficulty, description, full_description, folder_structure,
    readme, stars, forks, views, dependencies, installation, execution,
    tags, keywords, preview_html, customization_schema, is_preview_ready, is_customizable,
    resource_type, author_name, author_role, created_at, updated_at
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?,
    ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?, ?,
    ?, ?, ?, ?, ?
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
    p.subcategory || '',
    p.subcategoryId || (p.subcategory ? p.subcategory.toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''),
    p.language,
    p.languageId || p.language.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    p.framework || '',
    p.designStyle || 'Modern',
    p.colorTheme || 'Dark',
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
    p.previewHtml || '',
    p.customizationSchema ? JSON.stringify(p.customizationSchema) : '',
    p.isPreviewReady ? 1 : 0,
    p.isCustomizable ? 1 : 0,
    p.resourceType || 'project',
    p.author?.name || 'MR K Resource Engineering',
    p.author?.role || 'Staff Engineer',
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

console.log(`[RESEED SUCCESS] Stored ${count} projects and resources in database.`);
const check = db.prepare('SELECT count(*) as c FROM projects').get();
console.log(`[DB VERIFIED] Total records in DB: ${check.c}`);
