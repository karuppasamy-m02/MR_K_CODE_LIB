// server/api.js
// Production REST API endpoints for MR K CODE LIBRARY 3.0
// Features: Real DB queries, API Key Auth, Rate Limiting, Telemetry Logging, Admin Endpoints, Native ZIP exports

import { Router } from 'express';
import crypto from 'crypto';
import JSZip from 'jszip';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from './db.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'mrk_jwt_production_secret_key_2026_x89';

// Rate Limiting In-Memory Store
const rateLimitMap = new Map();
function checkRateLimit(key, limitPerMinute = 120) {
  const now = Date.now();
  const windowStart = now - 60000;
  let timestamps = rateLimitMap.get(key) || [];
  timestamps = timestamps.filter(t => t > windowStart);
  if (timestamps.length >= limitPerMinute) {
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

// Middleware: Authenticate External Agent / User API Key
function authenticateApiKey(req, res, next) {
  const authHeader = req.headers['authorization'];
  const apiKeyHeader = req.headers['x-api-key'];

  let token = null;
  if (apiKeyHeader) {
    token = apiKeyHeader.trim();
  } else if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  }

  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  if (!checkRateLimit(token || clientIp, 240)) {
    return res.status(429).json({
      success: false,
      error: 'Rate limit exceeded (Max 240 requests/min). Please back off.',
    });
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
        error: `API key status is ${agent.status.toUpperCase()}. Access forbidden.`,
      });
    }

    if (agent.expires_at && new Date(agent.expires_at) < new Date()) {
      return res.status(403).json({
        success: false,
        error: 'API key has expired. Please regenerate your credentials.',
      });
    }

    // Update last active
    db.prepare('UPDATE integrations SET total_requests = total_requests + 1, last_active_at = ? WHERE id = ?').run(
      new Date().toISOString(),
      agent.id
    );

    req.agent = agent;
    try {
      req.agent.permissions = JSON.parse(agent.permissions || '[]');
    } catch {
      req.agent.permissions = [];
    }
  } else {
    req.agent = null;
  }

  next();
}

router.use(authenticateApiKey);

// Middleware: Enforce Granular Permission Scopes for API Key Callers
function requirePermission(permission) {
  return (req, res, next) => {
    if (req.agent) {
      const perms = req.agent.permissions || [];
      const hasPermission =
        perms.includes(permission) ||
        perms.includes('*') ||
        perms.includes('all') ||
        (permission === 'projects:read' && perms.includes('read:projects')) ||
        (permission === 'files:read' && perms.includes('read:files')) ||
        (permission === 'downloads:read' && perms.includes('download:projects')) ||
        (permission === 'resources:read' && (perms.includes('projects:read') || perms.includes('read:projects')));

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          error: `Forbidden: API key lacks required scope '${permission}'.`,
          required_scope: permission,
          granted_scopes: perms,
        });
      }
    }
    next();
  };
}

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
// Health Check: GET /api/v1/health
// -----------------------------------------------------------------------------
router.get('/health', (req, res) => {
  const projectCount = db.prepare('SELECT count(*) as count FROM projects').get()?.count || 0;
  const webResourceCount = db.prepare("SELECT count(*) as count FROM projects WHERE id LIKE 'mrk_res_%'").get()?.count || 0;
  res.json({
    status: 'ONLINE',
    service: 'MR K CODE LIBRARY REST API',
    version: '4.0.0',
    mode: 'PRODUCTION_RESOURCE_PLATFORM',
    database: 'SQLITE_LIBSQL_COMPATIBLE',
    total_verified_records: projectCount,
    total_verified_projects: projectCount,
    web_development_resources: webResourceCount,
    timestamp: new Date().toISOString(),
  });
});

// -----------------------------------------------------------------------------
// Platform Stats: GET /api/v1/stats
// -----------------------------------------------------------------------------
router.get('/stats', (req, res) => {
  const start = performance.now();
  const totalRecords = db.prepare('SELECT count(*) as count FROM projects').get()?.count || 0;
  const totalFiles = db.prepare('SELECT count(*) as count FROM project_files').get()?.count || 0;
  const totalIntegrations = db.prepare('SELECT count(*) as count FROM integrations').get()?.count || 0;
  const totalRequests = db.prepare('SELECT count(*) as count FROM api_request_logs').get()?.count || 0;

  const totalSnippets = db.prepare("SELECT count(*) as count FROM projects WHERE resource_type = 'snippet'").get()?.count || 0;
  const totalComponents = db.prepare("SELECT count(*) as count FROM projects WHERE resource_type = 'component'").get()?.count || 0;
  const totalProjects = db.prepare("SELECT count(*) as count FROM projects WHERE resource_type = 'project' OR resource_type IS NULL").get()?.count || 0;

  const languages = db.prepare('SELECT language, count(*) as count FROM projects GROUP BY language ORDER BY count DESC').all();
  const categories = db.prepare('SELECT category, count(*) as count FROM projects GROUP BY category ORDER BY count DESC').all();

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    total_records: totalRecords,
    total_projects: totalProjects,
    total_components: totalComponents,
    total_snippets: totalSnippets,
    total_files: totalFiles,
    total_integrations: totalIntegrations,
    total_api_requests: totalRequests,
    languages,
    categories,
    latency_ms: durationMs,
  });
});

// -----------------------------------------------------------------------------
// V4 UNIFIED ENDPOINT: GET /api/v1/resources
// -----------------------------------------------------------------------------
router.get('/resources', requirePermission('resources:read'), (req, res) => {
  const start = performance.now();
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const offset = (page - 1) * limit;

  const { category, subcategory, language, framework, type, search, difficulty, sort } = req.query;

  let whereClauses = [];
  let params = [];

  if (type && type !== 'all') {
    whereClauses.push('LOWER(resource_type) = LOWER(?)');
    params.push(type);
  }

  if (category && category !== 'all') {
    const cleanCat = category.toLowerCase().replace(/resources|components|suite/g, '').trim();
    whereClauses.push('(LOWER(category) = LOWER(?) OR LOWER(category_id) = LOWER(?) OR LOWER(category) LIKE ? OR LOWER(?) LIKE \'%\' || LOWER(category) || \'%\')');
    params.push(category, category, `%${cleanCat}%`, category);
  }

  if (subcategory && subcategory !== 'all') {
    whereClauses.push('(LOWER(subcategory) = LOWER(?) OR LOWER(subcategory_id) = LOWER(?))');
    params.push(subcategory, subcategory);
  }

  if (language && language !== 'all') {
    whereClauses.push('(LOWER(language) = LOWER(?) OR LOWER(language_id) = LOWER(?))');
    params.push(language, language);
  }

  if (framework && framework !== 'all') {
    whereClauses.push('LOWER(framework) LIKE ?');
    params.push(`%${framework.toLowerCase()}%`);
  }

  if (difficulty && difficulty !== 'all') {
    whereClauses.push('LOWER(difficulty) = LOWER(?)');
    params.push(difficulty);
  }

  if (search && search.trim() !== '') {
    const term = `%${search.toLowerCase().trim()}%`;
    whereClauses.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(keywords) LIKE ? OR LOWER(tags) LIKE ?)');
    params.push(term, term, term, term);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  let orderBy = 'stars DESC';
  if (sort === 'newest') orderBy = 'created_at DESC';
  if (sort === 'views') orderBy = 'views DESC';
  if (sort === 'title') orderBy = 'title ASC';

  const countRow = db.prepare(`SELECT count(*) as total FROM projects ${whereSql}`).get(...params);
  const total = countRow ? countRow.total : 0;

  const rows = db.prepare(`SELECT * FROM projects ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`).all(...params, limit, offset);

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    page,
    limit,
    total,
    total_pages: Math.ceil(total / limit) || 1,
    latency_ms: durationMs,
    results: rows.map(r => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      category: r.category,
      subcategory: r.subcategory,
      resource_type: r.resource_type || 'project',
      language: r.language,
      framework: r.framework,
      difficulty: r.difficulty,
      description: r.description,
      is_preview_ready: Boolean(r.is_preview_ready),
      is_customizable: Boolean(r.is_customizable),
      stars: r.stars,
      created_at: r.created_at,
    })),
  });
});

// -----------------------------------------------------------------------------
// V4 UNIFIED ENDPOINT: POST /api/v1/resources/search (External AI Agents)
// -----------------------------------------------------------------------------
router.post('/resources/search', requirePermission('resources:read'), (req, res) => {
  const start = performance.now();
  const { action, category, subcategory, language, framework, type, keywords, search, difficulty, limit = 10 } = req.body;

  let whereClauses = [];
  let params = [];

  if (type && type !== 'all') {
    whereClauses.push('LOWER(resource_type) = LOWER(?)');
    params.push(type);
  }

  if (category && category !== 'all') {
    const cleanCat = category.toLowerCase().replace(/resources|components|suite/g, '').trim();
    whereClauses.push('(LOWER(category) = LOWER(?) OR LOWER(category_id) = LOWER(?) OR LOWER(category) LIKE ? OR LOWER(?) LIKE \'%\' || LOWER(category) || \'%\')');
    params.push(category, category, `%${cleanCat}%`, category);
  }

  if (subcategory && subcategory !== 'all') {
    whereClauses.push('(LOWER(subcategory) = LOWER(?) OR LOWER(subcategory_id) = LOWER(?))');
    params.push(subcategory, subcategory);
  }

  if (language && language !== 'all') {
    whereClauses.push('(LOWER(language) = LOWER(?) OR LOWER(language_id) = LOWER(?))');
    params.push(language, language);
  }

  if (framework && framework !== 'all') {
    whereClauses.push('LOWER(framework) LIKE ?');
    params.push(`%${framework.toLowerCase()}%`);
  }

  if (difficulty && difficulty !== 'all') {
    whereClauses.push('LOWER(difficulty) = LOWER(?)');
    params.push(difficulty);
  }

  const searchWords = [];
  if (search && String(search).trim()) searchWords.push(search);
  if (keywords) {
    if (Array.isArray(keywords)) searchWords.push(...keywords);
    else searchWords.push(keywords);
  }

  if (searchWords.length > 0) {
    const kwClauses = [];
    for (const kw of searchWords) {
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
  const rows = db.prepare(`SELECT * FROM projects ${whereSql} ORDER BY stars DESC LIMIT ?`).all(...params, Math.min(50, limit));

  const results = rows.map((p) => {
    const files = db.prepare('SELECT path, name, content, language, size FROM project_files WHERE project_id = ?').all(p.id);
    return {
      id: p.id,
      title: p.title,
      slug: p.slug,
      category: p.category,
      subcategory: p.subcategory,
      resource_type: p.resource_type || 'project',
      language: p.language,
      framework: p.framework,
      difficulty: p.difficulty,
      description: p.description,
      is_preview_ready: Boolean(p.is_preview_ready),
      is_customizable: Boolean(p.is_customizable),
      dependencies: JSON.parse(p.dependencies || '{}'),
      installation: JSON.parse(p.installation || '[]'),
      execution: JSON.parse(p.execution || '[]'),
      readme: p.readme,
      tags: JSON.parse(p.tags || '[]'),
      stars: p.stars,
      files,
    };
  });

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    action: action || 'search_resources',
    total_matches: results.length,
    latency_ms: durationMs,
    results,
  });
});

// -----------------------------------------------------------------------------
// V4 FILTERED CONVENIENCE ENDPOINTS: GET /api/v1/snippets & /components
// -----------------------------------------------------------------------------
router.get('/snippets', requirePermission('snippets:read'), (req, res) => {
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const rows = db.prepare("SELECT id, title, slug, category, subcategory, language, framework, description FROM projects WHERE resource_type = 'snippet' ORDER BY stars DESC LIMIT ?").all(limit);
  res.json({ success: true, count: rows.length, snippets: rows });
});

router.get('/components', requirePermission('components:read'), (req, res) => {
  const limit = Math.min(100, parseInt(req.query.limit) || 20);
  const rows = db.prepare("SELECT id, title, slug, category, subcategory, language, framework, description FROM projects WHERE resource_type = 'component' OR category = 'UI Component Library' ORDER BY stars DESC LIMIT ?").all(limit);
  res.json({ success: true, count: rows.length, components: rows });
});

// -----------------------------------------------------------------------------
// V4 DOCUMENTATION: GET /api/v1/documentation
// -----------------------------------------------------------------------------
router.get('/documentation', requirePermission('documentation:read'), (req, res) => {
  const docs = db.prepare("SELECT id, title, slug, readme FROM projects WHERE category = 'Development Resources' LIMIT 30").all();
  res.json({
    success: true,
    count: docs.length,
    documentation: docs.map(d => ({
      id: d.id,
      title: d.title,
      content: d.readme,
    })),
  });
});

// -----------------------------------------------------------------------------
// 1. GET /api/v1/projects - Paginated list of projects with advanced multi-filters
// -----------------------------------------------------------------------------
router.get('/projects', requirePermission('projects:read'), (req, res) => {
  const start = performance.now();
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const offset = (page - 1) * limit;

  const { language, category, subcategory, difficulty, search, framework, tag, design_style, color_theme, sort } = req.query;

  let whereClauses = [];
  let params = [];

  if (language && language !== 'all') {
    whereClauses.push('(LOWER(language) = LOWER(?) OR LOWER(language_id) = LOWER(?))');
    params.push(language, language);
  }

  if (category && category !== 'all') {
    const cleanCat = category.toLowerCase().replace(/resources|components|suite/g, '').trim();
    whereClauses.push('(LOWER(category) = LOWER(?) OR LOWER(category_id) = LOWER(?) OR LOWER(category) LIKE ? OR LOWER(?) LIKE \'%\' || LOWER(category) || \'%\')');
    params.push(category, category, `%${cleanCat}%`, category);
  }

  if (subcategory && subcategory !== 'all') {
    whereClauses.push('(LOWER(subcategory) = LOWER(?) OR LOWER(subcategory_id) = LOWER(?))');
    params.push(subcategory, subcategory);
  }

  if (design_style && design_style !== 'all') {
    whereClauses.push('LOWER(design_style) = LOWER(?)');
    params.push(design_style);
  }

  if (color_theme && color_theme !== 'all') {
    whereClauses.push('LOWER(color_theme) = LOWER(?)');
    params.push(color_theme);
  }

  if (difficulty && difficulty !== 'all') {
    whereClauses.push('LOWER(difficulty) = LOWER(?)');
    params.push(difficulty);
  }

  if (framework && framework !== 'all') {
    whereClauses.push('LOWER(framework) LIKE ?');
    params.push(`%${framework.toLowerCase()}%`);
  }

  if (tag && tag !== 'all') {
    whereClauses.push('LOWER(tags) LIKE ?');
    params.push(`%${tag.toLowerCase()}%`);
  }

  if (search && search.trim() !== '') {
    const term = `%${search.toLowerCase().trim()}%`;
    whereClauses.push('(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(keywords) LIKE ? OR LOWER(tags) LIKE ?)');
    params.push(term, term, term, term);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  let orderBy = 'stars DESC';
  if (sort === 'newest') orderBy = 'created_at DESC';
  if (sort === 'views') orderBy = 'views DESC';
  if (sort === 'title') orderBy = 'title ASC';

  const countRow = db.prepare(`SELECT count(*) as total FROM projects ${whereSql}`).get(...params);
  const total = countRow ? countRow.total : 0;

  const rows = db.prepare(`SELECT * FROM projects ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`).all(...params, limit, offset);

  const projects = rows.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: p.category,
    categoryId: p.category_id,
    subcategory: p.subcategory,
    subcategoryId: p.subcategory_id,
    language: p.language,
    languageId: p.language_id,
    framework: p.framework,
    designStyle: p.design_style,
    colorTheme: p.color_theme,
    difficulty: p.difficulty,
    description: p.description,
    stars: p.stars,
    forks: p.forks,
    views: p.views,
    tags: JSON.parse(p.tags || '[]'),
    createdAt: p.created_at,
    updatedAt: p.updated_at,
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
    results: projects,
  });
});

// -----------------------------------------------------------------------------
// 2. GET /api/v1/projects/:id - Full details of a project
// -----------------------------------------------------------------------------
router.get('/projects/:id', requirePermission('projects:read'), (req, res) => {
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
router.post('/projects/search', requirePermission('projects:read'), (req, res) => {
  const start = performance.now();
  const { action, language, category, subcategory, keywords, framework, difficulty, design_style, color_theme, limit = 5 } = req.body;

  let whereClauses = [];
  let params = [];

  if (language && language !== 'all') {
    whereClauses.push('(LOWER(language) = LOWER(?) OR LOWER(language_id) = LOWER(?))');
    params.push(language, language);
  }

  if (category && category !== 'all') {
    const cleanCat = category.toLowerCase().replace(/resources|components|suite/g, '').trim();
    whereClauses.push('(LOWER(category) = LOWER(?) OR LOWER(category_id) = LOWER(?) OR LOWER(category) LIKE ? OR LOWER(?) LIKE \'%\' || LOWER(category) || \'%\')');
    params.push(category, category, `%${cleanCat}%`, category);
  }

  if (subcategory && subcategory !== 'all') {
    whereClauses.push('(LOWER(subcategory) = LOWER(?) OR LOWER(subcategory_id) = LOWER(?))');
    params.push(subcategory, subcategory);
  }

  if (design_style && design_style !== 'all') {
    whereClauses.push('LOWER(design_style) = LOWER(?)');
    params.push(design_style);
  }

  if (color_theme && color_theme !== 'all') {
    whereClauses.push('LOWER(color_theme) = LOWER(?)');
    params.push(color_theme);
  }

  if (difficulty && difficulty !== 'all') {
    whereClauses.push('LOWER(difficulty) = LOWER(?)');
    params.push(difficulty);
  }

  if (framework && framework !== 'all') {
    whereClauses.push('LOWER(framework) LIKE ?');
    params.push(`%${framework.toLowerCase()}%`);
  }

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
    total_matches: results.length,
    latency_ms: durationMs,
    results,
  });
});

// -----------------------------------------------------------------------------
// 4. GET /api/v1/projects/:id/files - Retrieve source files for project
// -----------------------------------------------------------------------------
router.get('/projects/:id/files', requirePermission('files:read'), (req, res) => {
  const start = performance.now();
  const id = req.params.id;

  const project = db.prepare('SELECT id, title, folder_structure FROM projects WHERE id = ? OR slug = ?').get(id, id);
  if (!project) {
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 404, durationMs);
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  const files = db.prepare('SELECT path, name, content, language, size FROM project_files WHERE project_id = ?').all(project.id);
  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    project_id: project.id,
    project_title: project.title,
    folder_structure: project.folder_structure,
    total_files: files.length,
    files,
  });
});

// -----------------------------------------------------------------------------
// 4b. GET /api/v1/projects/:id/preview - Retrieve isolated HTML preview runtime
// -----------------------------------------------------------------------------
router.get('/projects/:id/preview', requirePermission('previews:read'), (req, res) => {
  const start = performance.now();
  const id = req.params.id;

  const project = db.prepare('SELECT id, title, preview_html, is_preview_ready FROM projects WHERE id = ? OR slug = ?').get(id, id);
  if (!project) {
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 404, durationMs);
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  let html = project.preview_html;
  if (!html) {
    const file = db.prepare('SELECT content FROM project_files WHERE project_id = ? AND (path LIKE "%.html" OR name LIKE "%.html") LIMIT 1').get(project.id);
    html = file ? file.content : '<html><body><p>Preview not available for this project runtime.</p></body></html>';
  }

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  if (req.query.format === 'json') {
    return res.json({
      success: true,
      project_id: project.id,
      title: project.title,
      is_preview_ready: Boolean(project.is_preview_ready),
      preview_html: html,
    });
  }

  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

// -----------------------------------------------------------------------------
// 4c. GET /api/v1/projects/:id/customization-schema - Retrieve Studio configuration schema
// -----------------------------------------------------------------------------
router.get('/projects/:id/customization-schema', (req, res) => {
  const start = performance.now();
  const id = req.params.id;

  const project = db.prepare('SELECT id, title, customization_schema, is_customizable FROM projects WHERE id = ? OR slug = ?').get(id, id);
  if (!project) {
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 404, durationMs);
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  let schema = null;
  try {
    schema = project.customization_schema ? JSON.parse(project.customization_schema) : null;
  } catch {
    schema = null;
  }

  const durationMs = Math.round(performance.now() - start);
  logRequest(req, res, 200, durationMs);

  res.json({
    success: true,
    project_id: project.id,
    title: project.title,
    is_customizable: Boolean(project.is_customizable),
    schema: schema || {
      supportedModifications: [
        { key: 'primaryColor', label: 'Primary Accent Color', type: 'color', defaultValue: '#6366F1' },
        { key: 'borderRadius', label: 'Border Radius', type: 'range', min: 0, max: 24, defaultValue: 12 },
      ]
    },
  });
});

// -----------------------------------------------------------------------------
// 5. GET /api/v1/projects/:id/download - Stream native ZIP archive
// -----------------------------------------------------------------------------
router.get('/projects/:id/download', requirePermission('downloads:read'), async (req, res) => {
  const start = performance.now();
  const id = req.params.id;

  const project = db.prepare('SELECT * FROM projects WHERE id = ? OR slug = ?').get(id, id);
  if (!project) {
    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 404, durationMs);
    return res.status(404).json({ success: false, error: 'Project not found' });
  }

  const files = db.prepare('SELECT path, content FROM project_files WHERE project_id = ?').all(project.id);

  try {
    const zip = new JSZip();
    const folder = zip.folder(project.id);

    for (const f of files) {
      folder.file(f.path, f.content);
    }

    if (project.readme && !files.some(f => f.path === 'README.md')) {
      folder.file('README.md', project.readme);
    }

    const zipBuffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });

    const durationMs = Math.round(performance.now() - start);
    logRequest(req, res, 200, durationMs);

    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${project.id}_${project.slug}.zip"`,
      'Content-Length': zipBuffer.length,
    });

    return res.send(zipBuffer);
  } catch (err) {
    return res.status(500).json({ success: false, error: 'ZIP packaging failed: ' + err.message });
  }
});

// -----------------------------------------------------------------------------
// 6. GET /api/v1/languages - List supported languages
// -----------------------------------------------------------------------------
router.get('/languages', requirePermission('languages:read'), (req, res) => {
  const rows = db.prepare('SELECT language, language_id, count(*) as count FROM projects GROUP BY language, language_id ORDER BY count DESC').all();
  res.json({
    success: true,
    total: rows.length,
    languages: rows.map(r => ({
      name: r.language,
      id: r.language_id,
      project_count: r.count,
    })),
  });
});

// -----------------------------------------------------------------------------
// 7. GET /api/v1/categories - List categories
// -----------------------------------------------------------------------------
router.get('/categories', requirePermission('categories:read'), (req, res) => {
  const rows = db.prepare('SELECT category, category_id, count(*) as count FROM projects GROUP BY category, category_id ORDER BY count DESC').all();
  res.json({
    success: true,
    total: rows.length,
    categories: rows.map(r => ({
      name: r.category,
      id: r.category_id,
      project_count: r.count,
    })),
  });
});

// -----------------------------------------------------------------------------
// 8. GET /api/v1/frameworks - List frameworks
// -----------------------------------------------------------------------------
router.get('/frameworks', requirePermission('categories:read'), (req, res) => {
  const rows = db.prepare("SELECT framework, language, count(*) as count FROM projects WHERE framework IS NOT NULL AND framework != '' GROUP BY framework, language ORDER BY count DESC").all();
  res.json({
    success: true,
    total: rows.length,
    frameworks: rows.map(r => ({
      name: r.framework,
      language: r.language,
      project_count: r.count,
    })),
  });
});

// -----------------------------------------------------------------------------
// 9. POST /api/v1/integrations/register - Register client application & generate API key
// -----------------------------------------------------------------------------
router.post('/integrations/register', (req, res) => {
  const { app_name, contact_email, description, permissions, rate_limit, expires_in_days } = req.body;

  if (!app_name || typeof app_name !== 'string' || app_name.trim() === '') {
    return res.status(400).json({ success: false, error: 'app_name is required' });
  }

  const clientId = `client_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const rawApiKey = `mrk_live_${crypto.randomBytes(24).toString('hex')}`;
  const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');
  const apiKeyDisplay = `${rawApiKey.substring(0, 12)}••••••••••••${rawApiKey.substring(rawApiKey.length - 4)}`;
  const integrationId = `integ_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  const validPermissions = [
    'projects:read',
    'resources:read',
    'snippets:read',
    'components:read',
    'files:read',
    'downloads:read',
    'previews:read',
    'categories:read',
    'documentation:read',
    'languages:read',
    'stats:read',
  ];
  const perms = Array.isArray(permissions) && permissions.length > 0
    ? permissions.filter(p => validPermissions.includes(p))
    : validPermissions;

  let expiresAt = null;
  if (expires_in_days && Number(expires_in_days) > 0) {
    expiresAt = new Date(Date.now() + Number(expires_in_days) * 86400000).toISOString();
  }

  db.prepare(`
    INSERT INTO integrations (
      id, app_name, client_id, api_key_hash, api_key_display,
      contact_email, description, permissions, status,
      total_requests, rate_limit, expires_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    integrationId,
    app_name.trim(),
    clientId,
    apiKeyHash,
    apiKeyDisplay,
    contact_email || '',
    description || '',
    JSON.stringify(perms),
    'active',
    0,
    rate_limit || 1000,
    expiresAt,
    new Date().toISOString()
  );

  res.status(201).json({
    success: true,
    message: 'Integration registered successfully. Store your API key securely — it will not be displayed again.',
    integration: {
      id: integrationId,
      app_name: app_name.trim(),
      client_id: clientId,
      api_key: rawApiKey,
      api_key_display: apiKeyDisplay,
      permissions: perms,
      status: 'active',
      expires_at: expiresAt,
    },
  });
});

// -----------------------------------------------------------------------------
// 10. GET /api/v1/integrations/status - Current integration authentication status
// -----------------------------------------------------------------------------
router.get('/integrations/status', (req, res) => {
  if (!req.agent) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized: Valid X-API-Key or Bearer token header is required.',
    });
  }

  res.json({
    success: true,
    connected: true,
    integration: {
      id: req.agent.id,
      app_name: req.agent.app_name,
      client_id: req.agent.client_id,
      api_key_display: req.agent.api_key_display,
      status: req.agent.status,
      permissions: req.agent.permissions,
      total_requests: req.agent.total_requests,
      rate_limit: req.agent.rate_limit,
      last_active_at: req.agent.last_active_at,
    },
  });
});

// -----------------------------------------------------------------------------
// 11. ADMIN API KEY MANAGEMENT ENDPOINTS
// -----------------------------------------------------------------------------
router.get(['/admin/keys', '/admin/integrations'], (req, res) => {
  const keys = db.prepare('SELECT id, app_name, client_id, api_key_display, contact_email, description, permissions, status, total_requests, rate_limit, expires_at, last_active_at, created_at FROM integrations ORDER BY created_at DESC').all();
  const mapped = keys.map(k => ({
    ...k,
    permissions: JSON.parse(k.permissions || '[]'),
  }));
  res.json({
    success: true,
    keys: mapped,
    integrations: mapped,
  });
});

router.put(['/admin/keys/:id/toggle', '/admin/integrations/:id/toggle'], (req, res) => {
  const { id } = req.params;
  const current = db.prepare('SELECT status FROM integrations WHERE id = ?').get(id);
  if (!current) return res.status(404).json({ success: false, error: 'Key not found' });

  const newStatus = current.status === 'active' ? 'disabled' : 'active';
  db.prepare('UPDATE integrations SET status = ? WHERE id = ?').run(newStatus, id);
  res.json({ success: true, status: newStatus });
});

router.post(['/admin/keys/:id/regenerate', '/admin/integrations/:id/regenerate'], (req, res) => {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM integrations WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ success: false, error: 'Key not found' });

  const rawApiKey = `mrk_live_${crypto.randomBytes(24).toString('hex')}`;
  const apiKeyHash = crypto.createHash('sha256').update(rawApiKey).digest('hex');
  const apiKeyDisplay = `${rawApiKey.substring(0, 12)}••••••••••••${rawApiKey.substring(rawApiKey.length - 4)}`;

  db.prepare('UPDATE integrations SET api_key_hash = ?, api_key_display = ?, status = ? WHERE id = ?').run(
    apiKeyHash,
    apiKeyDisplay,
    'active',
    id
  );

  res.json({
    success: true,
    api_key: rawApiKey,
    api_key_display: apiKeyDisplay,
  });
});

router.delete(['/admin/keys/:id', '/admin/integrations/:id'], (req, res) => {
  const { id } = req.params;
  db.prepare('DELETE FROM integrations WHERE id = ?').run(id);
  res.json({ success: true, message: 'API Key revoked and permanently deleted' });
});

router.get('/admin/logs', (req, res) => {
  const limit = Math.min(100, parseInt(req.query.limit) || 30);
  const logs = db.prepare('SELECT * FROM api_request_logs ORDER BY timestamp DESC LIMIT ?').all(limit);
  res.json({ success: true, logs });
});

// -----------------------------------------------------------------------------
// 12. AUTHENTICATION (LOGIN, REGISTER, SESSION VERIFICATION)
// -----------------------------------------------------------------------------
router.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)').get(email, email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ success: false, error: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    },
  });
});

router.post('/auth/register', (req, res) => {
  const { username, email, password, full_name } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ success: false, error: 'Username, email, and password are required' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)').get(email, username);
  if (existing) {
    return res.status(409).json({ success: false, error: 'User with this email or username already exists' });
  }

  const id = `usr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
  const passwordHash = bcrypt.hashSync(password, 10);
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, username, email, password_hash, role, full_name, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'developer', ?, ?, ?)
  `).run(id, username.trim(), email.trim(), passwordHash, full_name || username.trim(), now, now);

  const token = jwt.sign({ id, username, email, role: 'developer' }, JWT_SECRET, { expiresIn: '7d' });

  res.status(201).json({
    success: true,
    token,
    user: { id, username, email, role: 'developer', full_name: full_name || username },
  });
});

router.get('/auth/me', (req, res) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No authorization token provided' });
  }

  try {
    const decoded = jwt.verify(authHeader.substring(7), JWT_SECRET);
    const user = db.prepare('SELECT id, username, email, role, full_name FROM users WHERE id = ?').get(decoded.id);
    if (!user) return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, user });
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired session token' });
  }
});

export default router;
