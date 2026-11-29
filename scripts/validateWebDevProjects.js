// scripts/validateWebDevProjects.js
// Validates 400+ Web Development projects and 120+ Login/Auth UI projects

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = path.resolve(__dirname, '../src/data/projectsData.json');
const projects = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

console.log('====================================================');
console.log('  MR K CODE LIBRARY: WEB DEVELOPMENT VALIDATOR');
console.log('====================================================\n');

const webDevProjects = projects.filter(p => p.category === 'Web Development' || p.categoryId === 'web-development');
const authUiProjects = webDevProjects.filter(p => p.subcategory === 'Authentication UI' || p.subcategoryId === 'authentication-ui');
const otherWebProjects = webDevProjects.filter(p => p.subcategory !== 'Authentication UI' && p.subcategoryId !== 'authentication-ui');

console.log(`Total Platform Projects: ${projects.length}`);
console.log(`Total Web Development Projects: ${webDevProjects.length} (Target: >= 400)`);
console.log(`Total Authentication UI / Login Projects: ${authUiProjects.length} (Target: >= 120)`);
console.log(`Total Other Web Development Projects: ${otherWebProjects.length} (Target: >= 280)`);

let errors = 0;
const seenIds = new Set();
const seenSlugs = new Set();

webDevProjects.forEach((p, idx) => {
  if (!p.id || seenIds.has(p.id)) {
    console.error(`Duplicate or missing ID: ${p.id}`);
    errors++;
  }
  seenIds.add(p.id);

  if (!p.slug || seenSlugs.has(p.slug)) {
    console.error(`Duplicate or missing slug: ${p.slug}`);
    errors++;
  }
  seenSlugs.add(p.slug);

  if (!Array.isArray(p.files) || p.files.length < 2) {
    console.error(`Project ${p.id} has fewer than 2 files`);
    errors++;
  }

  p.files.forEach(f => {
    if (!f.path || !f.name || typeof f.content !== 'string' || f.content.length === 0) {
      console.error(`Project ${p.id} file ${f.path} is empty or invalid`);
      errors++;
    }
  });

  if (!p.readme || p.readme.length < 50) {
    console.error(`Project ${p.id} missing README`);
    errors++;
  }
});

if (webDevProjects.length < 400) {
  console.error(`Validation failed: Expected at least 400 Web Development projects, got ${webDevProjects.length}`);
  errors++;
}
if (authUiProjects.length < 120) {
  console.error(`Validation failed: Expected at least 120 Login projects, got ${authUiProjects.length}`);
  errors++;
}
if (otherWebProjects.length < 280) {
  console.error(`Validation failed: Expected at least 280 other Web Development projects, got ${otherWebProjects.length}`);
  errors++;
}

console.log('\n====================================================');
if (errors === 0) {
  console.log('✓ ALL WEB DEVELOPMENT PROJECTS VALIDATED SUCCESSFULLY!');
  console.log(`  - 0 Duplicate IDs or Slugs`);
  console.log(`  - ${authUiProjects.length} Verified Authentication UI Templates (Target: 120+)`);
  console.log(`  - ${otherWebProjects.length} Other Web Dev Templates (Target: 280+)`);
  console.log(`  - Total Web Development Library: ${webDevProjects.length}`);
  console.log('====================================================\n');
  process.exit(0);
} else {
  console.error(`✗ VALIDATION FAILED with ${errors} errors.`);
  process.exit(1);
}
