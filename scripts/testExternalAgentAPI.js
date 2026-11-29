// scripts/testExternalAgentAPI.js
// Production test suite verifying REST API endpoints for MR K CODE LIBRARY 3.0

import http from 'http';

const BASE_URL = 'http://localhost:3001';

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
  console.log('  MR K CODE LIBRARY 3.0: REST API VERIFICATION SUITE');
  console.log('====================================================\n');

  // Test 1: Health Check
  console.log('[1/11] Testing GET /health');
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  assert(healthRes.status === 200, 'Status code is 200');
  assert(healthData.status === 'ONLINE', 'Service status is ONLINE');
  assert(healthData.total_verified_projects >= 1000, `Verified projects count: ${healthData.total_verified_projects} (>= 1,000)`);

  // Test 2: Platform Stats
  console.log('\n[2/11] Testing GET /api/v1/stats');
  const statsRes = await fetch(`${BASE_URL}/api/v1/stats`);
  const statsData = await statsRes.json();
  assert(statsRes.status === 200, 'Status code is 200');
  assert(statsData.total_projects >= 1000, `Total projects: ${statsData.total_projects}`);
  assert(statsData.total_files >= 2000, `Total files: ${statsData.total_files}`);

  // Test 3: GET /api/v1/projects
  console.log('\n[3/11] Testing GET /api/v1/projects');
  const projectsRes = await fetch(`${BASE_URL}/api/v1/projects?limit=5&language=react`);
  const projectsData = await projectsRes.json();
  assert(projectsRes.status === 200, 'Status code is 200');
  assert(projectsData.success === true, 'Response success is true');
  assert(projectsData.total >= 150, `Total React projects (${projectsData.total}) >= 150`);
  assert(projectsData.results.length === 5, 'Returned 5 paginated results');
  assert(projectsData.results[0].language === 'React', 'Filtered by React language');

  // Test 4: Register New Integration & API Key
  console.log('\n[4/11] Testing POST /api/v1/integrations/register');
  const regRes = await fetch(`${BASE_URL}/api/v1/integrations/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_name: 'Cursor IDE Agent v3',
      contact_email: 'cursor-v3@external.org',
      description: 'Production automated retrieval test runner',
      expires_in_days: 90,
    }),
  });
  const regData = await regRes.json();
  assert(regRes.status === 201, 'Status code is 201 Created');
  assert(regData.success === true, 'Registered successfully');
  const generatedApiKey = regData.integration.api_key;
  assert(typeof generatedApiKey === 'string' && generatedApiKey.startsWith('mrk_live_'), 'Generated valid mrk_live_ API key');

  // Test 5: GET /api/v1/integrations/status
  console.log('\n[5/11] Testing GET /api/v1/integrations/status');
  const statusRes = await fetch(`${BASE_URL}/api/v1/integrations/status`, {
    headers: { 'X-API-Key': generatedApiKey },
  });
  const statusData = await statusRes.json();
  assert(statusRes.status === 200, 'Status code is 200');
  assert(statusData.connected === true, 'Integration connected is true');
  assert(statusData.integration.app_name === 'Cursor IDE Agent v3', 'App name matches registration');

  // Test 6: GET /api/v1/projects/:id
  const targetId = projectsData.results[0].id;
  console.log(`\n[6/11] Testing GET /api/v1/projects/${targetId}`);
  const singleRes = await fetch(`${BASE_URL}/api/v1/projects/${targetId}`);
  const singleData = await singleRes.json();
  assert(singleRes.status === 200, 'Status code is 200');
  assert(singleData.project.project_id === targetId, 'Returned correct project ID');
  assert(Array.isArray(singleData.project.files) && singleData.project.files.length > 0, 'Returned source files array');
  assert(singleData.project.files[0].content.length > 20, 'Source file has real implementation content');
  assert(typeof singleData.project.readme === 'string' && singleData.project.readme.length > 20, 'Returned complete README');

  // Test 7: POST /api/v1/projects/search (External AI Agent endpoint)
  console.log('\n[7/11] Testing POST /api/v1/projects/search (Structured Agent Query)');
  const agentSearchPayload = {
    action: 'search_projects',
    language: 'python',
    category: 'portfolio-websites',
    keywords: ['graphql', 'federated', 'engine'],
    limit: 2,
  };
  const searchRes = await fetch(`${BASE_URL}/api/v1/projects/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': generatedApiKey,
    },
    body: JSON.stringify(agentSearchPayload),
  });
  const searchData = await searchRes.json();
  assert(searchRes.status === 200, 'Status code is 200');
  assert(searchData.success === true, 'Search response success is true');
  assert(searchData.total_matches > 0, `Found ${searchData.total_matches} matching projects for agent query`);
  assert(searchData.results[0].files.length > 0, 'Agent result includes full implementation files');
  assert(searchData.results[0].language.toLowerCase() === 'python', 'Matches requested Python language');

  // Test 8: GET /api/v1/projects/:id/files
  console.log('\n[8/11] Testing GET /api/v1/projects/:id/files');
  const filesRes = await fetch(`${BASE_URL}/api/v1/projects/${targetId}/files`);
  const filesData = await filesRes.json();
  assert(filesRes.status === 200, 'Status code is 200');
  assert(filesData.total_files > 0, `Returned ${filesData.total_files} files`);
  assert(typeof filesData.folder_structure === 'string', 'Returned folder structure tree');

  // Test 9: GET /api/v1/projects/:id/download (ZIP stream)
  console.log('\n[9/11] Testing GET /api/v1/projects/:id/download');
  const zipRes = await fetch(`${BASE_URL}/api/v1/projects/${targetId}/download`);
  assert(zipRes.status === 200, 'Status code is 200');
  assert(zipRes.headers.get('content-type') === 'application/zip', 'Content-Type is application/zip');
  const zipBuffer = await zipRes.arrayBuffer();
  assert(zipBuffer.byteLength > 100, `Downloaded ZIP size: ${zipBuffer.byteLength} bytes`);

  // Test 10: GET /api/v1/languages, /categories & /frameworks
  console.log('\n[10/11] Testing Metadata Endpoints');
  const [langRes, catRes, fwRes] = await Promise.all([
    fetch(`${BASE_URL}/api/v1/languages`),
    fetch(`${BASE_URL}/api/v1/categories`),
    fetch(`${BASE_URL}/api/v1/frameworks`),
  ]);
  const langData = await langRes.json();
  const catData = await catRes.json();
  const fwData = await fwRes.json();
  assert(langRes.status === 200 && langData.total >= 15, `Languages listed: ${langData.total} (>= 15 required)`);
  assert(catRes.status === 200 && catData.total >= 15, `Categories listed: ${catData.total} (>= 15 required)`);
  assert(fwRes.status === 200 && fwData.total >= 10, `Frameworks listed: ${fwData.total} (>= 10 required)`);

  // Test 11: Security & Error Handling
  console.log('\n[11/16] Testing Security & Error Handling Scenarios');
  const noKeyRes = await fetch(`${BASE_URL}/api/v1/integrations/status`);
  assert(noKeyRes.status === 401, 'Missing API Key returns HTTP 401 Unauthorized');

  const badKeyRes = await fetch(`${BASE_URL}/api/v1/integrations/status`, {
    headers: { 'X-API-Key': 'mrk_live_invalid_revoked_key' },
  });
  assert(badKeyRes.status === 401, 'Invalid API Key returns HTTP 401 Unauthorized');

  const notFoundRes = await fetch(`${BASE_URL}/api/v1/projects/non_existent_project_id_9999`);
  assert(notFoundRes.status === 404, 'Non-existent project returns HTTP 404 Not Found');

  // Test 12: GET /api/v1/resources (V4 Web Development Resources)
  console.log('\n[12/16] Testing GET /api/v1/resources');
  const resListRes = await fetch(`${BASE_URL}/api/v1/resources?limit=10&category=Bootstrap+5+Resources`, {
    headers: { 'X-API-Key': generatedApiKey },
  });
  const resListData = await resListRes.json();
  assert(resListRes.status === 200, 'GET /resources returns HTTP 200');
  assert(resListData.success === true, 'Response success is true');
  assert(resListData.total >= 120, `Bootstrap 5 resources count (${resListData.total}) >= 120`);
  assert(resListData.results.length === 10, 'Returned 10 items per page');
  assert(resListData.results[0].category.toLowerCase().includes('bootstrap'), 'Filtered by category');

  // Test 13: POST /api/v1/resources/search (V4 Structured Resource Search)
  console.log('\n[13/16] Testing POST /api/v1/resources/search');
  const searchResourceRes = await fetch(`${BASE_URL}/api/v1/resources/search`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': generatedApiKey,
    },
    body: JSON.stringify({
      action: 'search_resources',
      category: 'UI Component Library',
      keywords: ['modal', 'dialog'],
      limit: 3,
    }),
  });
  const searchResourceData = await searchResourceRes.json();
  assert(searchResourceRes.status === 200, 'POST /resources/search returns HTTP 200');
  assert(searchResourceData.success === true, 'Response success is true');
  assert(searchResourceData.total_matches > 0, `Matched ${searchResourceData.total_matches} UI components`);
  assert(searchResourceData.results[0].files.length > 0, 'Resource includes implementation files');

  // Test 14: GET /api/v1/snippets & GET /api/v1/components
  console.log('\n[14/16] Testing Convenience Endpoints: /snippets & /components');
  const [snippetsRes, componentsRes] = await Promise.all([
    fetch(`${BASE_URL}/api/v1/snippets?limit=5`, { headers: { 'X-API-Key': generatedApiKey } }),
    fetch(`${BASE_URL}/api/v1/components?limit=5`, { headers: { 'X-API-Key': generatedApiKey } }),
  ]);
  const snippetsData = await snippetsRes.json();
  const componentsData = await componentsRes.json();
  assert(snippetsRes.status === 200 && snippetsData.snippets.length === 5, 'GET /snippets returned 5 snippets');
  assert(componentsRes.status === 200 && componentsData.components.length === 5, 'GET /components returned 5 components');

  // Test 15: GET /api/v1/documentation
  console.log('\n[15/16] Testing GET /api/v1/documentation');
  const docRes = await fetch(`${BASE_URL}/api/v1/documentation`, {
    headers: { 'X-API-Key': generatedApiKey },
  });
  const docData = await docRes.json();
  assert(docRes.status === 200, 'GET /documentation returns HTTP 200');
  assert(docData.success === true && docData.count > 0, `Returned ${docData.count} documentation entries`);

  // Test 16: Permission Scope Enforcement
  console.log('\n[16/16] Testing Granular Permission Scope Enforcement');
  // Register restricted key with only 'projects:read'
  const restrictedKeyRes = await fetch(`${BASE_URL}/api/v1/integrations/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_name: 'Restricted Agent',
      permissions: ['projects:read'],
    }),
  });
  const restrictedData = await restrictedKeyRes.json();
  const restrictedKey = restrictedData.integration.api_key;

  // Attempt to access /download with restricted key (should return 403 Forbidden)
  const forbiddenRes = await fetch(`${BASE_URL}/api/v1/projects/${targetId}/download`, {
    headers: { 'X-API-Key': restrictedKey },
  });
  assert(forbiddenRes.status === 403, 'Restricted key lacks downloads:read scope and is rejected with HTTP 403 Forbidden');

  console.log('\n====================================================');
  console.log(`  TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

// Start temporary server for automated testing if not running
import('../server/index.js').then(() => {
  setTimeout(runTests, 1000);
});
