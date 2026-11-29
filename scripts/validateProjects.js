// scripts/validateProjects.js
// Validates 700+ projects dataset for duplicates, missing files, metadata integrity, and quota distribution.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const jsonPath = path.resolve(__dirname, '../src/data/projectsData.json');

const TARGET_QUOTAS = {
  'React': 100,
  'JavaScript': 80,
  'Python': 100,
  'HTML': 70,
  'CSS': 60,
  'TypeScript': 50,
  'Java': 40,
  'C': 35,
  'C++': 40,
  'PHP': 35,
  'SQL': 30,
  'Dart / Flutter': 25,
  'Go': 15,
  'Rust': 10,
  'Bash': 10
};

function runValidation() {
  console.log('====================================================');
  console.log('  MR K CODE LIBRARY: 700+ PROJECT VALIDATION SUITE');
  console.log('====================================================\n');

  if (!fs.existsSync(jsonPath)) {
    console.error(`ERROR: Dataset not found at ${jsonPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(jsonPath, 'utf8');
  const projects = JSON.parse(raw);

  let errors = [];
  let warnings = [];

  // Check 1: Total Project Count
  if (projects.length < 700) {
    errors.push(`Expected at least 700 projects, but found ${projects.length}`);
  } else {
    console.log(`✓ Total Projects Verified: ${projects.length} (Target: 700+)`);
  }

  // Check 2: Unique IDs, Slugs, and Titles
  const idSet = new Set();
  const slugSet = new Set();
  const titleSet = new Set();
  const langCounts = {};

  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];

    // Language counting
    langCounts[p.language] = (langCounts[p.language] || 0) + 1;

    // Duplicate ID check
    if (idSet.has(p.id)) {
      errors.push(`Duplicate ID found: "${p.id}" at index ${i}`);
    }
    idSet.add(p.id);

    // Duplicate Slug check
    if (slugSet.has(p.slug)) {
      errors.push(`Duplicate Slug found: "${p.slug}" at index ${i}`);
    }
    slugSet.add(p.slug);

    // Duplicate Title check
    if (titleSet.has(p.title)) {
      errors.push(`Duplicate Title found: "${p.title}" at index ${i}`);
    }
    titleSet.add(p.title);

    // Metadata validation
    if (!p.title || p.title.trim().length < 5) errors.push(`Invalid title on project ID ${p.id}`);
    if (!p.category || p.category.trim().length < 3) errors.push(`Invalid category on project ID ${p.id}`);
    if (!p.language) errors.push(`Missing language on project ID ${p.id}`);
    if (!p.difficulty) errors.push(`Missing difficulty on project ID ${p.id}`);
    if (!p.description || p.description.length < 20) errors.push(`Description too short on project ID ${p.id}`);

    // Files validation
    if (!Array.isArray(p.files) || p.files.length === 0) {
      errors.push(`Project ${p.id} has no source files`);
    } else {
      for (const f of p.files) {
        if (!f.path || !f.name) errors.push(`Invalid file metadata in ${p.id}`);
        if (!f.content || f.content.trim().length < 25) {
          errors.push(`File ${f.path} in project ${p.id} has empty or trivial content (${f.content?.length || 0} chars)`);
        }
      }
    }

    // README and execution instructions validation
    if (!p.readme || p.readme.length < 50) errors.push(`Incomplete README in project ${p.id}`);
    if (!Array.isArray(p.installation) || p.installation.length === 0) errors.push(`Missing installation steps in ${p.id}`);
    if (!Array.isArray(p.execution) || p.execution.length === 0) errors.push(`Missing execution steps in ${p.id}`);
    if (!p.folderStructure) errors.push(`Missing folderStructure in ${p.id}`);
  }

  // Check 3: Language Quota Distribution Verification
  console.log('\n--- Language Distribution Breakdown ---');
  let quotaMismatch = false;
  for (const [lang, expectedQuota] of Object.entries(TARGET_QUOTAS)) {
    const actual = langCounts[lang] || 0;
    const match = actual >= expectedQuota;
    if (!match) {
      errors.push(`Quota mismatch for ${lang}: expected ${expectedQuota}, found ${actual}`);
      quotaMismatch = true;
    }
    console.log(`  ${lang.padEnd(16)}: ${String(actual).padStart(3)} / ${expectedQuota} ${match ? '✓' : '✗'}`);
  }

  console.log('\n====================================================');
  if (errors.length > 0) {
    console.error(`VALIDATION FAILED with ${errors.length} errors:`);
    errors.slice(0, 10).forEach(e => console.error(`  - ${e}`));
    if (errors.length > 10) console.error(`  ... and ${errors.length - 10} more errors.`);
    process.exit(1);
  } else {
    console.log(`✓ ALL 700 PROJECTS VALIDATED SUCCESSFULLY!`);
    console.log(`  - 0 Duplicate IDs`);
    console.log(`  - 0 Duplicate Slugs`);
    console.log(`  - 0 Missing or Trivial Source Files`);
    console.log(`  - 100% Complete Folder Trees and READMEs`);
    console.log(`  - 100% Target Language Distribution Met`);
    console.log('====================================================\n');
    process.exit(0);
  }
}

runValidation();
