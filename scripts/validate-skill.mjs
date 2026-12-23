import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const skillDir = path.join(repoRoot, 'skills', 'mad-scientist');

const errors = [];

function validateSkillFile(skillFile, baseDir, label) {
  if (!existsSync(skillFile)) {
    errors.push(`Missing ${label}: ${skillFile}`);
    return;
  }

  const raw = readFileSync(skillFile, 'utf8').replace(/\r\n/g, '\n');
  const lines = raw.split('\n');
  if (lines.length > 500) {
    errors.push(`${label} exceeds 500 lines (${lines.length} lines).`);
  }

  if (!raw.startsWith('---\n')) {
    errors.push(`${label} missing opening YAML frontmatter delimiter.`);
    return;
  }

  const end = raw.indexOf('\n---\n', 4);
  if (end === -1) {
    errors.push(`${label} missing closing YAML frontmatter delimiter.`);
    return;
  }

  const fm = raw.slice(4, end);
  const nameMatch = /^name:\s*(.+)$/m.exec(fm);
  const name = nameMatch ? nameMatch[1].trim() : '';
  if (!/^[a-z0-9-]+$/.test(name) || name.length > 64 || name.startsWith('-') || name.endsWith('-')) {
    errors.push(`Invalid skill name in ${label} frontmatter: "${name}"`);
  }
  if (!/^description:/m.test(fm)) {
    errors.push(`${label} frontmatter missing description field.`);
  } else {
    const descMatch = /^description:\s*(?:>-|\|)?\s*\n?([\s\S]*?)(?=\n[a-zA-Z0-9_-]+:|$)/m.exec(fm);
    const descText = descMatch ? descMatch[1].replace(/\s+/g, ' ').trim() : '';
    if (descText.length < 10 || descText.length > 1024) {
      errors.push(`${label} description length (${descText.length}) must be 10..1024 chars.`);
    }
  }

  const body = raw.slice(end + 5);
  const linkRegex = /\]\((\.[^)#\s]+)(?:#[^)]*)?\)/g;
  let m;
  while ((m = linkRegex.exec(body)) !== null) {
    const target = path.resolve(baseDir, m[1]);
    if (!existsSync(target)) {
      errors.push(`Broken relative link in ${label}: ${m[1]}`);
    }
  }
}

// Validate BOTH root SKILL.md (for automatic skill directory indexing) and skills/mad-scientist/SKILL.md
validateSkillFile(path.join(repoRoot, 'SKILL.md'), repoRoot, 'root SKILL.md');
validateSkillFile(path.join(skillDir, 'SKILL.md'), skillDir, 'skills/mad-scientist/SKILL.md');

const expectedCounts = [
  { dir: path.join(skillDir, 'engines'), min: 9, label: 'engines' },
  { dir: path.join(skillDir, 'protocols'), min: 10, label: 'protocols' },
  { dir: path.join(skillDir, 'templates'), min: 4, label: 'templates' },
];

for (const check of expectedCounts) {
  if (!existsSync(check.dir)) {
    errors.push(`Missing skill subdirectory: ${check.label}`);
  } else {
    const mdFiles = readdirSync(check.dir).filter((f) => f.endsWith('.md'));
    if (mdFiles.length < check.min) {
      errors.push(`Expected at least ${check.min} markdown files in ${check.label}, found ${mdFiles.length}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Skill validation FAILED:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log('Skill validation PASSED (root SKILL.md + skills/mad-scientist/SKILL.md, frontmatter, <500 lines, links, engines, protocols, templates).');
