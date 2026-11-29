// scripts/validateProjects.js
// Production verification script for MR K CODE LIBRARY 3.0 (1,000+ Projects)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = path.resolve(__dirname, '../src/data/projectsData.json');

if (!fs.existsSync(jsonPath)) {
  console.error(`[ERROR] Projects data file does not exist at: ${jsonPath}`);
  process.exit(1);
}

const raw = fs.readFileSync(jsonPath, 'utf8');
let projects;
try {
  projects = JSON.parse(raw);
} catch (err) {
  console.error(`[ERROR] Failed to parse JSON: ${err.message}`);
  process.exit(1);
}

console.log('====================================================');
console.log('  MR K CODE LIBRARY 3.0: 1,000+ PROJECT VALIDATOR');
console.log('====================================================\n');

if (!Array.isArray(projects)) {
  console.error('[ERROR] Projects data must be an array.');
  process.exit(1);
}

const targetCount = 1000;
console.log(`Total projects loaded: ${projects.length} (Target: >= ${targetCount})`);

let errors = 0;
const seenIds = new Set();
const seenSlugs = new Set();
const langCounts = {};

const REQUIRED_QUOTAS = {
  'React': 150,
  'JavaScript': 120,
  'Python': 150,
  'HTML': 100,
  'CSS': 80,
  'TypeScript': 80,
  'Java': 60,
  'C': 45,
  'C++': 55,
  'PHP': 50,
  'SQL': 40,
  'Dart / Flutter': 40,
  'Go': 15,
  'Rust': 10,
  'Bash': 5,
};

projects.forEach((p, idx) => {
  const prefix = `Project [idx:${idx}, id:${p.id || 'MISSING'}]`;

  // 1. Check ID
  if (!p.id || typeof p.id !== 'string' || p.id.trim() === '') {
    console.error(`  ${prefix}: Missing or invalid ID.`);
    errors++;
  } else if (seenIds.has(p.id)) {
    console.error(`  ${prefix}: Duplicate project ID found '${p.id}'.`);
    errors++;
  } else {
    seenIds.add(p.id);
  }

  // 2. Check Slug
  if (!p.slug || seenSlugs.has(p.slug)) {
    console.error(`  ${prefix}: Missing or duplicate slug '${p.slug}'.`);
    errors++;
  } else {
    seenSlugs.add(p.slug);
  }

  // 3. Check Metadata
  if (!p.title || p.title.length < 5) {
    console.error(`  ${prefix}: Invalid title.`);
    errors++;
  }
  if (!p.category || !p.categoryId) {
    console.error(`  ${prefix}: Missing category.`);
    errors++;
  }
  if (!p.language || !p.languageId) {
    console.error(`  ${prefix}: Missing language.`);
    errors++;
  }
  if (!p.difficulty) {
    console.error(`  ${prefix}: Missing difficulty.`);
    errors++;
  }

  // 4. Check Files
  if (!Array.isArray(p.files) || p.files.length < 2) {
    console.error(`  ${prefix}: Must contain at least 2 files.`);
    errors++;
  } else {
    p.files.forEach((f) => {
      if (!f.path || !f.name || typeof f.content !== 'string' || f.content.trim().length === 0) {
        console.error(`  ${prefix}: Invalid file entry '${f.path}'.`);
        errors++;
      }
    });
  }

  // 5. Check README & Folder Structure
  if (!p.readme || p.readme.length < 50) {
    console.error(`  ${prefix}: Missing or incomplete README.`);
    errors++;
  }
  if (!p.folderStructure || p.folderStructure.length < 10) {
    console.error(`  ${prefix}: Missing or incomplete folderStructure.`);
    errors++;
  }

  // Count languages
  langCounts[p.language] = (langCounts[p.language] || 0) + 1;
});

console.log('\n--- Language Distribution Breakdown ---');
for (const [lang, target] of Object.entries(REQUIRED_QUOTAS)) {
  const actual = langCounts[lang] || 0;
  const match = actual >= target;
  console.log(`  ${lang.padEnd(16)}: ${String(actual).padStart(4)} / ${String(target).padStart(4)} ${match ? '✓' : '✗'}`);
  if (!match) {
    errors++;
  }
}

console.log('\n====================================================');
if (errors === 0 && projects.length >= targetCount) {
  console.log(`✓ ALL ${projects.length} PROJECTS VALIDATED SUCCESSFULLY!`);
  console.log('  - 0 Duplicate IDs');
  console.log('  - 0 Duplicate Slugs');
  console.log('  - 0 Missing or Trivial Source Files');
  console.log('  - 100% Complete Folder Trees and READMEs');
  console.log('  - 100% Target Language Distribution Met');
  console.log('====================================================\n');
  process.exit(0);
} else {
  console.error(`✗ VALIDATION FAILED: ${errors} errors detected.`);
  console.log('====================================================\n');
  process.exit(1);
}
