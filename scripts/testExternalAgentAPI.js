// scripts/testExternalAgentAPI.js
// Automated test suite verifying all 9 REST API endpoints for MR K CODE LIBRARY

import http from 'http';

const BASE_URL = 'http://localhost:3001';
const DEMO_KEY = 'mrk_live_demo_ai_agent_key_2026';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('  MR K CODE LIBRARY: EXTERNAL AI AGENT API TEST SUITE');
  console.log('====================================================\n');

  // Test 1: Health Check
  console.log('[1/10] Testing GET /health');
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  assert(healthRes.status === 200, 'Status code is 200');
  assert(healthData.status === 'ONLINE', 'Service status is ONLINE');
  assert(healthData.service === 'MR K CODE LIBRARY REST API', 'Correct service name returned');

  // Test 2: GET /api/v1/projects
  console.log('\n[2/10] Testing GET /api/v1/projects');
  const projectsRes = await fetch(`${BASE_URL}/api/v1/projects?limit=5&language=react`);
  const projectsData = await projectsRes.json();
  assert(projectsRes.status === 200, 'Status code is 200');
  assert(projectsData.success === true, 'Response success is true');
  assert(projectsData.total >= 20, `Total projects (${projectsData.total}) >= 20`);
  assert(projectsData.results.length === 5, 'Returned 5 paginated results');
  assert(projectsData.results[0].language === 'React', 'Filtered by React language');

  // Test 3: GET /api/v1/projects/:id
  const targetId = projectsData.results[0].id;
  console.log(`\n[3/10] Testing GET /api/v1/projects/${targetId}`);
  const singleRes = await fetch(`${BASE_URL}/api/v1/projects/${targetId}`);
  const singleData = await singleRes.json();
  assert(singleRes.status === 200, 'Status code is 200');
  assert(singleData.project.project_id === targetId, 'Returned correct project ID');
  assert(Array.isArray(singleData.project.files) && singleData.project.files.length > 0, 'Returned source files array');
  assert(singleData.project.files[0].content.length > 20, 'Source file has real implementation content');
  assert(typeof singleData.project.readme === 'string' && singleData.project.readme.length > 20, 'Returned complete README');

  // Test 4: POST /api/v1/projects/search (External AI Agent endpoint)
  console.log('\n[4/10] Testing POST /api/v1/projects/search (Structured Agent Query)');
  const agentSearchPayload = {
    action: 'search_projects',
    language: 'python',
    category: 'machine-learning-examples',
    keywords: ['encryption', 'inference', 'machine'],
    limit: 2,
  };
  const searchRes = await fetch(`${BASE_URL}/api/v1/projects/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': DEMO_KEY,
    },
    body: JSON.stringify(agentSearchPayload),
  });
  const searchData = await searchRes.json();
  assert(searchRes.status === 200, 'Status code is 200');
  assert(searchData.success === true, 'Search response success is true');
  assert(searchData.total_matches > 0, `Found ${searchData.total_matches} matching projects for agent query`);
  assert(searchData.results[0].files.length > 0, 'Agent result includes full implementation files');
  assert(searchData.results[0].language.toLowerCase() === 'python', 'Matches requested Python language');

  // Test 5: GET /api/v1/projects/:id/files
  console.log('\n[5/10] Testing GET /api/v1/projects/:id/files');
  const filesRes = await fetch(`${BASE_URL}/api/v1/projects/${targetId}/files`);
  const filesData = await filesRes.json();
  assert(filesRes.status === 200, 'Status code is 200');
  assert(filesData.total_files > 0, `Returned ${filesData.total_files} files`);
  assert(typeof filesData.folder_structure === 'string', 'Returned folder structure tree');

  // Test 6: GET /api/v1/projects/:id/download (ZIP stream)
  console.log('\n[6/10] Testing GET /api/v1/projects/:id/download');
  const zipRes = await fetch(`${BASE_URL}/api/v1/projects/${targetId}/download`);
  assert(zipRes.status === 200, 'Status code is 200');
  assert(zipRes.headers.get('content-type') === 'application/zip', 'Content-Type is application/zip');
  const zipBuffer = await zipRes.arrayBuffer();
  assert(zipBuffer.byteLength > 100, `Downloaded ZIP size: ${zipBuffer.byteLength} bytes`);

  // Test 7: GET /api/v1/languages & GET /api/v1/categories
  console.log('\n[7/10] Testing GET /api/v1/languages and GET /api/v1/categories');
  const [langRes, catRes] = await Promise.all([
    fetch(`${BASE_URL}/api/v1/languages`),
    fetch(`${BASE_URL}/api/v1/categories`),
  ]);
  const langData = await langRes.json();
  const catData = await catRes.json();
  assert(langRes.status === 200 && langData.total >= 15, `Languages listed: ${langData.total} (>= 15 required)`);
  assert(catRes.status === 200 && catData.total >= 15, `Categories listed: ${catData.total} (>= 15 required)`);

  // Test 8: POST /api/v1/integrations/register
  console.log('\n[8/10] Testing POST /api/v1/integrations/register');
  const regRes = await fetch(`${BASE_URL}/api/v1/integrations/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_name: 'Cursor IDE Test Agent',
      contact_email: 'cursor-bot@external.org',
      description: 'Automated retrieval test suite runner',
    }),
  });
  const regData = await regRes.json();
  assert(regRes.status === 201, 'Status code is 201 Created');
  assert(regData.success === true, 'Registered successfully');
  assert(regData.credentials.api_key.startsWith('mrk_live_'), 'Generated valid mrk_live_ API key');
  const newKey = regData.credentials.api_key;

  // Test 9: GET /api/v1/integrations/status
  console.log('\n[9/10] Testing GET /api/v1/integrations/status');
  const statusRes = await fetch(`${BASE_URL}/api/v1/integrations/status`, {
    headers: { 'X-API-Key': newKey },
  });
  const statusData = await statusRes.json();
  assert(statusRes.status === 200, 'Status code is 200');
  assert(statusData.connected === true, 'Integration connected is true');
  assert(statusData.app_name === 'Cursor IDE Test Agent', 'App name matches registration');

  // Test 10: Security Error Handling Scenarios
  console.log('\n[10/10] Testing Security & Error Handling Scenarios');
  const unauthRes = await fetch(`${BASE_URL}/api/v1/integrations/status`);
  assert(unauthRes.status === 401, 'Missing API Key returns HTTP 401 Unauthorized');

  const fakeKeyRes = await fetch(`${BASE_URL}/api/v1/integrations/status`, {
    headers: { 'X-API-Key': 'mrk_live_invalid_key_99999' },
  });
  assert(fakeKeyRes.status === 401, 'Invalid API Key returns HTTP 401 Unauthorized');

  const notFoundRes = await fetch(`${BASE_URL}/api/v1/projects/non_existent_id_404`);
  assert(notFoundRes.status === 404, 'Non-existent project returns HTTP 404 Not Found');

  console.log('\n====================================================');
  console.log(`  TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('====================================================');

  if (failed > 0) process.exit(1);
  process.exit(0);
}

// Start API server in background if not already running
import('../server/index.js').then(() => {
  setTimeout(runTests, 800);
}).catch((err) => {
  console.error('Failed to boot server for test:', err);
  process.exit(1);
});
