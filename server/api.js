// server/api.js
// REST API endpoints for MR K CODE LIBRARY external AI agent integration

import { Router } from 'express';
import crypto from 'crypto';
import JSZip from 'jszip';
import db from './db.js';

const router = Router();

// Middleware: Authenticate External Agent API Key (Optional for read endpoints, required for status & protected actions)
function authenticateApiKey(req, res, next) {
  const authHeader = req.headers['authorization'];
  const apiKeyHeader = req.headers['x-api-key'];

  let token = null;
  if (apiKeyHeader) {
    token = apiKeyHeader.trim();
  } else if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  }

  if (!token) {
    req.agent = null;
    return next();
  }

  const hash = crypto.createHash('sha256').update(token).digest('hex');
  const agent = db.prepare('SELECT * FROM integrations WHERE api_key_hash = ?').get(hash);

  if (agent) {
    if (agent.status !== 'active') {
      return res.status(403).json({
        success: false,
        error: 'API credential has been disabled or revoked. Please contact administrator.',
      });
    }

    // Update total requests and last active timestamp
    db.prepare('UPDATE integrations SET total_requests = total_requests + 1, last_active_at = ? WHERE id = ?').run(
      new Date().toISOString(),
      agent.id
    );

    req.agent = agent;
  } else {
    req.agent = null;
  }

  next();
}

router.use(authenticateApiKey);

// Telemetry Logging Helper
function logRequest(req, res, statusCode, durationMs) {
  try {
    const id = `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const integrationId = req.agent ? req.agent.id : 'anonymous';
    const appName = req.agent ? req.agent.app_name : 'Public / External Agent';
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    let summary = `${req.method} ${req.originalUrl}`;
    if (req.body && Object.keys(req.body).length > 0) {
      summary += ` | ${JSON.stringify(req.body).substring(0, 80)}`;
    }

    db.prepare(`
      INSERT INTO api_request_logs (
        id, integration_id, app_name, endpoint, method,
        status_code, latency_ms, ip_address, request_summary, timestamp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      integrationId,
      appName,
      req.baseUrl + req.path,
      req.method,
      statusCode,
      durationMs,
      String(ip),
      summary,
      new Date().toISOString()
    );
  } catch (err) {
    // Non-fatal logging error
  }
}

// -----------------------------------------------------------------------------
// 1. GET /api/v1/projects - Paginated list of projects with filtering
// -----------------------------------------------------------------------------
router.get('/projects', (req, res) => {
  const start = performance.now();
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const offset = (page - 1) * limit;

  const { language, category, difficulty, search, framework, tag, sort } = req.query;

  let whereClauses = [];
  let params = [];

  if (language && language !== 'all') {
    whereClauses.push('(LOWER(language) = LOWER(?) OR LOWER(language_id) = LOWER(?))');
    params.push(language, language);
  }

  if (category && category !== 'all') {
    whereClauses.push('(LOWER(category) = LOWER(?) OR LOWER(category_id) = LOWER(?))');
    params.push(category, category);
  }

  if (difficulty && difficulty !== 'all') {
    whereClauses.push('LOWER(difficulty) = LOWER(?)');
    params.push(difficulty);
  }

  if (framework && framework !== 'all') {
    whereClauses.push('LOWER(framework) LIKE ?');
    params.push(`%${framework.toLowerCase()}%`);
  }

  if (tag) {
    whereClauses.push('LOWER(tags) LIKE ?');
    params.push(`%${tag.toLowerCase()}%`);
  }

  if (search && search.trim() !== '') {
    const q = `%${search.toLowerCase().trim()}%`;
    whereClauses.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(keywords) LIKE ? OR LOWER(tags) LIKE ?)');
    params.push(q, q, q, q);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  let orderSql = 'ORDER BY stars DESC';
  if (sort === 'newest') orderSql = 'ORDER BY created_at DESC';
  else if (sort === 'views') orderSql = 'ORDER BY views DESC';
  else if (sort === 'title') orderSql = 'ORDER BY title ASC';

  const countRow = db.prepare(`SELECT count(*) as total FROM projects ${whereSql}`).get(...params);
  const total = countRow ? countRow.total : 0;

  const rows = db.prepare(`SELECT * FROM projects ${whereSql} ${orderSql} LIMIT ? OFFSET ?`).all(...params, limit, offset);

  // Format records
  const results = rows.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: p.category,
    language: p.language,
    framework: p.framework,
    difficulty: p.difficulty,
    description: p.description,
    stars: p.stars,
    forks: p.forks,
    views: p.views,
    tags: JSON.parse(p.tags || '[]'),
    created_at: p.created_at,
    updated_at: p.updated_at,
  }));

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    page,
    limit,
    total,
    total_pages: Math.ceil(total / limit) || 1,
    latency_ms: durationMs,
    results,
  });
});

// -----------------------------------------------------------------------------
// 2. GET /api/v1/projects/:id - Complete project details, files, and setup instructions
// -----------------------------------------------------------------------------
router.get('/projects/:id', (req, res) => {
  const start = performance.now();
  const id = req.params.id;

  const project = db.prepare('SELECT * FROM projects WHERE id = ? OR slug = ?').get(id, id);
  if (!project) {
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 404, durationMs);
    return res.status(404).json({ success: false, error: `Project not found for identifier: ${id}` });
  }

  const files = db.prepare('SELECT path, name, content, language, size FROM project_files WHERE project_id = ?').all(project.id);

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    latency_ms: durationMs,
    project: {
      project_id: project.id,
      title: project.title,
      slug: project.slug,
      category: project.category,
      language: project.language,
      framework: project.framework,
      difficulty: project.difficulty,
      description: project.description,
      full_description: project.full_description,
      folder_structure: project.folder_structure,
      readme: project.readme,
      dependencies: JSON.parse(project.dependencies || '{}'),
      installation: JSON.parse(project.installation || '[]'),
      execution: JSON.parse(project.execution || '[]'),
      tags: JSON.parse(project.tags || '[]'),
      keywords: JSON.parse(project.keywords || '[]'),
      stars: project.stars,
      forks: project.forks,
      views: project.views,
      files,
      created_at: project.created_at,
      updated_at: project.updated_at,
    },
  });
});

// -----------------------------------------------------------------------------
// 3. POST /api/v1/projects/search - Structured search endpoint for External AI Agents
// -----------------------------------------------------------------------------
router.post('/projects/search', (req, res) => {
  const start = performance.now();
  const { action, language, category, keywords, framework, difficulty, limit = 5 } = req.body;

  let whereClauses = [];
  let params = [];

  if (language && language !== 'all') {
    whereClauses.push('(LOWER(language) = LOWER(?) OR LOWER(language_id) = LOWER(?))');
    params.push(language, language);
  }

  if (category && category !== 'all') {
    whereClauses.push('(LOWER(category) = LOWER(?) OR LOWER(category_id) = LOWER(?))');
    params.push(category, category);
  }

  if (difficulty && difficulty !== 'all') {
    whereClauses.push('LOWER(difficulty) = LOWER(?)');
    params.push(difficulty);
  }

  if (framework && framework !== 'all') {
    whereClauses.push('LOWER(framework) LIKE ?');
    params.push(`%${framework.toLowerCase()}%`);
  }

  // Handle keywords array or string
  if (keywords) {
    const kwList = Array.isArray(keywords) ? keywords : [keywords];
    const kwClauses = [];
    for (const kw of kwList) {
      if (kw && String(kw).trim()) {
        const term = `%${String(kw).toLowerCase().trim()}%`;
        kwClauses.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(keywords) LIKE ? OR LOWER(tags) LIKE ?)');
        params.push(term, term, term, term);
      }
    }
    if (kwClauses.length > 0) {
      whereClauses.push(`(${kwClauses.join(' OR ')})`);
    }
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM projects ${whereSql} ORDER BY stars DESC LIMIT ?`).all(...params, Math.min(25, limit));

  // For external AI agents, attach complete source files so agents can immediately use the code
  const results = rows.map((p) => {
    const files = db.prepare('SELECT path, name, content, language, size FROM project_files WHERE project_id = ?').all(p.id);
    return {
      project_id: p.id,
      title: p.title,
      language: p.language,
      framework: p.framework,
      category: p.category,
      difficulty: p.difficulty,
      description: p.description,
      folder_structure: p.folder_structure,
      dependencies: JSON.parse(p.dependencies || '{}'),
      installation: JSON.parse(p.installation || '[]'),
      execution: JSON.parse(p.execution || '[]'),
      readme: p.readme,
      tags: JSON.parse(p.tags || '[]'),
      files,
    };
  });

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    action: action || 'search_projects',
    query: { language, category, keywords, framework, difficulty },
    total_matches: results.length,
    latency_ms: durationMs,
    results,
  });
});

// -----------------------------------------------------------------------------
// 4. GET /api/v1/projects/:id/files - List files or fetch specific file content
// -----------------------------------------------------------------------------
router.get('/projects/:id/files', (req, res) => {
  const start = performance.now();
  const id = req.params.id;
  const filePath = req.query.path;

  const project = db.prepare('SELECT id, title, folder_structure FROM projects WHERE id = ? OR slug = ?').get(id, id);
  if (!project) {
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 404, durationMs);
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  if (filePath) {
    const file = db.prepare('SELECT * FROM project_files WHERE project_id = ? AND (path = ? OR name = ?)').get(project.id, filePath, filePath);
    if (!file) {
      return res.status(404).json({ success: false, error: `File not found: ${filePath}` });
    }
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 200, durationMs);
    return res.json({
      success: true,
      project_id: project.id,
      file,
    });
  }

  const files = db.prepare('SELECT path, name, language, size FROM project_files WHERE project_id = ?').all(project.id);
  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    project_id: project.id,
    folder_structure: project.folder_structure,
    total_files: files.length,
    files,
  });
});

// -----------------------------------------------------------------------------
// 5. GET /api/v1/projects/:id/download - Stream downloadable ZIP file
// -----------------------------------------------------------------------------
router.get('/projects/:id/download', async (req, res) => {
  const start = performance.now();
  const id = req.params.id;

  const project = db.prepare('SELECT id, title FROM projects WHERE id = ? OR slug = ?').get(id, id);
  if (!project) {
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  const files = db.prepare('SELECT path, content FROM project_files WHERE project_id = ?').all(project.id);

  const zip = new JSZip();
  for (const f of files) {
    zip.file(f.path.replace(/^\/+/, ''), f.content);
  }

  const zipBuffer = await zip.generateAsync({ type: 'nodebuffer' });
  const sanitizedTitle = project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || project.id;

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${sanitizedTitle}.zip"`);
  res.send(zipBuffer);

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);
});

// -----------------------------------------------------------------------------
// 6. GET /api/v1/languages - List supported languages with counts
// -----------------------------------------------------------------------------
router.get('/languages', (req, res) => {
  const start = performance.now();
  const rows = db.prepare(`
    SELECT language as name, language_id as id, count(*) as project_count
    FROM projects
    GROUP BY language, language_id
    ORDER BY project_count DESC
  `).all();

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    total: rows.length,
    languages: rows,
  });
});

// -----------------------------------------------------------------------------
// 7. GET /api/v1/categories - List categories with counts
// -----------------------------------------------------------------------------
router.get('/categories', (req, res) => {
  const start = performance.now();
  const rows = db.prepare(`
    SELECT category as name, category_id as id, count(*) as project_count
    FROM projects
    GROUP BY category, category_id
    ORDER BY project_count DESC
  `).all();

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    total: rows.length,
    categories: rows,
  });
});

// -----------------------------------------------------------------------------
// 8. POST /api/v1/integrations/register - Register external application & generate key
// -----------------------------------------------------------------------------
router.post('/integrations/register', (req, res) => {
  const start = performance.now();
  const { app_name, contact_email, description, permissions } = req.body;

  if (!app_name || app_name.trim().length < 2) {
    return res.status(400).json({ success: false, error: 'Application name is required' });
  }

  const clientId = `client_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const rawKey = `mrk_live_${crypto.randomBytes(24).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(rawKey).digest('hex');
  const displayKey = `${rawKey.substring(0, 12)}••••••••••••${rawKey.slice(-4)}`;

  const perms = permissions && Array.isArray(permissions) ? permissions : ['read:projects', 'read:files', 'download:projects', 'search:advanced'];
  const integrationId = `integ_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  db.prepare(`
    INSERT INTO integrations (
      id, app_name, client_id, api_key_hash, api_key_display,
      contact_email, description, permissions, status,
      total_requests, rate_limit, last_active_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    integrationId,
    app_name.trim(),
    clientId,
    hash,
    displayKey,
    contact_email || 'developer@external-agent.io',
    description || 'External AI Agent Integration',
    JSON.stringify(perms),
    'active',
    0,
    1000,
    new Date().toISOString(),
    new Date().toISOString()
  );

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 201, durationMs);

  res.status(201).json({
    success: true,
    message: 'External application registered successfully. Store the API key safely; it is only returned once.',
    credentials: {
      integration_id: integrationId,
      app_name: app_name.trim(),
      client_id: clientId,
      api_key: rawKey,
      permissions: perms,
      rate_limit: '1000 requests / hour',
      status: 'active',
      header_example: `Authorization: Bearer ${rawKey}`,
    },
  });
});

// -----------------------------------------------------------------------------
// 9. GET /api/v1/integrations/status - Status check for external agent key
// -----------------------------------------------------------------------------
router.get('/integrations/status', (req, res) => {
  const start = performance.now();
  if (!req.agent) {
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 401, durationMs);
    return res.status(401).json({
      success: false,
      error: 'Unauthorized. Provide X-API-Key or Authorization: Bearer <key> header.',
    });
  }

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    connected: true,
    app_name: req.agent.app_name,
    client_id: req.agent.client_id,
    status: req.agent.status,
    total_requests: req.agent.total_requests,
    rate_limit: req.agent.rate_limit,
    permissions: JSON.parse(req.agent.permissions || '[]'),
    last_active: req.agent.last_active_at,
  });
});

// -----------------------------------------------------------------------------
// ADMIN MANAGEMENT ENDPOINTS
// -----------------------------------------------------------------------------

router.get('/admin/integrations', (req, res) => {
  const rows = db.prepare('SELECT id, app_name, client_id, api_key_display, contact_email, description, permissions, status, total_requests, rate_limit, last_active_at, created_at FROM integrations ORDER BY created_at DESC').all();
  res.json({
    success: true,
    integrations: rows.map((r) => ({
      ...r,
      permissions: JSON.parse(r.permissions || '[]'),
    })),
  });
});

router.post('/admin/integrations/:id/revoke', (req, res) => {
  db.prepare("UPDATE integrations SET status = 'revoked' WHERE id = ?").run(req.params.id);
  res.json({ success: true, message: 'Integration revoked' });
});

router.post('/admin/integrations/:id/toggle', (req, res) => {
  const agent = db.prepare('SELECT status FROM integrations WHERE id = ?').get(req.params.id);
  if (!agent) return res.status(404).json({ success: false, error: 'Not found' });
  const newStatus = agent.status === 'active' ? 'disabled' : 'active';
  db.prepare('UPDATE integrations SET status = ? WHERE id = ?').run(newStatus, req.params.id);
  res.json({ success: true, status: newStatus });
});

router.post('/admin/integrations/:id/regenerate', (req, res) => {
  const rawKey = `mrk_live_${crypto.randomBytes(24).toString('hex')}`;
  const hash = crypto.createHash('sha256').update(rawKey).digest('hex');
  const displayKey = `${rawKey.substring(0, 12)}••••••••••••${rawKey.slice(-4)}`;

  db.prepare('UPDATE integrations SET api_key_hash = ?, api_key_display = ? WHERE id = ?').run(
    hash,
    displayKey,
    req.params.id
  );

  res.json({
    success: true,
    message: 'New API key generated. Store it securely.',
    api_key: rawKey,
    api_key_display: displayKey,
  });
});

router.get('/admin/logs', (req, res) => {
  const limit = Math.min(200, parseInt(req.query.limit) || 50);
  const rows = db.prepare('SELECT * FROM api_request_logs ORDER BY timestamp DESC LIMIT ?').all(limit);
  res.json({ success: true, logs: rows });
});

router.get('/admin/stats', (req, res) => {
  const totalProjects = db.prepare('SELECT count(*) as count FROM projects').get().count;
  const totalFiles = db.prepare('SELECT count(*) as count FROM project_files').get().count;
  const totalIntegrations = db.prepare('SELECT count(*) as count FROM integrations').get().count;
  const activeIntegrations = db.prepare("SELECT count(*) as count FROM integrations WHERE status = 'active'").get().count;
  const totalLogs = db.prepare('SELECT count(*) as count FROM api_request_logs').get().count;
  const avgLatencyRow = db.prepare('SELECT avg(latency_ms) as avg_latency FROM api_request_logs').get();

  res.json({
    success: true,
    stats: {
      total_projects: totalProjects,
      total_source_files: totalFiles,
      total_integrations: totalIntegrations,
      active_integrations: activeIntegrations,
      total_api_requests: totalLogs,
      average_latency_ms: Math.round(avgLatencyRow?.avg_latency || 8),
    },
  });
});

// Admin Project CRUD
router.post('/admin/projects', (req, res) => {
  const { title, language, category, framework, difficulty, description, files, installation, execution, dependencies } = req.body;
  if (!title || !language || !category) {
    return res.status(400).json({ success: false, error: 'Title, language, and category are required' });
  }

  const id = `proj_${language.toLowerCase().substring(0, 3)}_${Date.now()}`;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  db.prepare(`
    INSERT INTO projects (
      id, title, slug, category, category_id, language, language_id,
      framework, difficulty, description, full_description, folder_structure,
      readme, stars, forks, views, dependencies, installation, execution,
      tags, keywords, author_name, author_role, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 10, 2, 50, ?, ?, ?, ?, ?, 'MR K Admin', 'Administrator', ?, ?)
  `).run(
    id,
    title,
    slug,
    category,
    category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    language,
    language.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    framework || '',
    difficulty || 'Intermediate',
    description || '',
    description || '',
    '├── src/\n└── README.md',
    `# ${title}\n\n${description}`,
    JSON.stringify(dependencies || {}),
    JSON.stringify(installation || ['npm install']),
    JSON.stringify(execution || ['npm run dev']),
    JSON.stringify([language.toLowerCase(), category.toLowerCase()]),
    JSON.stringify([title, language, category]),
    new Date().toISOString(),
    new Date().toISOString()
  );

  if (Array.isArray(files)) {
    const insertFile = db.prepare('INSERT INTO project_files (id, project_id, path, name, content, language, size) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const f of files) {
      insertFile.run(
        `${id}_${Math.random().toString(36).substring(2, 7)}`,
        id,
        f.path,
        f.name || f.path.split('/').pop(),
        f.content || '',
        f.language || 'plaintext',
        (f.content || '').length
      );
    }
  }

  res.status(201).json({ success: true, project_id: id, message: 'Project created successfully' });
});

router.delete('/admin/projects/:id', (req, res) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
  db.prepare('DELETE FROM project_files WHERE project_id = ?').run(req.params.id);
  res.json({ success: true, message: 'Project deleted' });
});

// Admin Backup & Restore
router.get('/admin/backup', (req, res) => {
  const projects = db.prepare('SELECT * FROM projects').all();
  const fullProjects = projects.map((p) => {
    const files = db.prepare('SELECT path, name, content, language, size FROM project_files WHERE project_id = ?').all(p.id);
    return {
      ...p,
      dependencies: JSON.parse(p.dependencies || '{}'),
      installation: JSON.parse(p.installation || '[]'),
      execution: JSON.parse(p.execution || '[]'),
      tags: JSON.parse(p.tags || '[]'),
      keywords: JSON.parse(p.keywords || '[]'),
      files,
    };
  });

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="mrk_code_library_backup_${Date.now()}.json"`);
  res.send(JSON.stringify(fullProjects, null, 2));
});

router.post('/admin/restore', (req, res) => {
  const projects = req.body;
  if (!Array.isArray(projects)) {
    return res.status(400).json({ success: false, error: 'Expected JSON array of projects' });
  }

  // Insert or update projects
  let count = 0;
  for (const p of projects) {
    if (!p.id || !p.title) continue;
    db.prepare('DELETE FROM projects WHERE id = ?').run(p.id);
    db.prepare('DELETE FROM project_files WHERE project_id = ?').run(p.id);

    db.prepare(`
      INSERT INTO projects (
        id, title, slug, category, category_id, language, language_id,
        framework, difficulty, description, full_description, folder_structure,
        readme, stars, forks, views, dependencies, installation, execution,
        tags, keywords, author_name, author_role, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      p.id,
      p.title,
      p.slug || p.id,
      p.category || 'General',
      p.categoryId || 'general',
      p.language || 'Plain',
      p.languageId || 'plain',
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
      p.author?.name || 'MR K Admin',
      p.author?.role || 'Maintainer',
      p.createdAt || new Date().toISOString(),
      p.updatedAt || new Date().toISOString()
    );

    if (Array.isArray(p.files)) {
      for (const f of p.files) {
        db.prepare('INSERT INTO project_files (id, project_id, path, name, content, language, size) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
          `${p.id}_${Math.random().toString(36).substring(2, 7)}`,
          p.id,
          f.path,
          f.name || f.path.split('/').pop(),
          f.content || '',
          f.language || 'plaintext',
          (f.content || '').length
        );
      }
    }
    count++;
  }

  res.json({ success: true, message: `Successfully restored ${count} projects` });
});

export default router;
