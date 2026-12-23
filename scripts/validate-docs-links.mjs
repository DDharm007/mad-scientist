import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'solstice-stays']);

function collectMarkdownFiles(dir, results = []) {
  if (!existsSync(dir)) return results;
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectMarkdownFiles(full, results);
    } else if (entry.endsWith('.md')) {
      results.push(full);
    }
  }
  return results;
}

const files = [
  ...readdirSync(repoRoot)
    .filter((f) => f.endsWith('.md'))
    .map((f) => path.join(repoRoot, f)),
  ...collectMarkdownFiles(path.join(repoRoot, 'docs')),
  ...collectMarkdownFiles(path.join(repoRoot, 'skills')),
  ...collectMarkdownFiles(path.join(repoRoot, 'adapters')),
  ...collectMarkdownFiles(path.join(repoRoot, 'benchmarks')),
];

const broken = [];
// Match markdown links/images [text](target) or ![alt](target) ignoring code blocks
const linkRegex = /!?\[[^\]]*\]\(([^)#\s]+)(?:#[^)]*)?\)/g;

for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  const stripped = raw.replace(/```[\s\S]*?```/g, '');
  let m;
  while ((m = linkRegex.exec(stripped)) !== null) {
    const target = m[1];
    if (
      target.startsWith('http://') ||
      target.startsWith('https://') ||
      target.startsWith('mailto:') ||
      target.startsWith('#') ||
      target.startsWith('<')
    ) {
      continue;
    }
    const cleanTarget = target.split('?')[0];
    const resolved = path.resolve(path.dirname(file), cleanTarget);
    if (!existsSync(resolved)) {
      broken.push({
        file: path.relative(repoRoot, file),
        target,
      });
    }
  }
}

if (broken.length > 0) {
  console.error('Documentation link validation FAILED:');
  for (const item of broken) {
    console.error(`  - ${item.file} -> ${item.target}`);
  }
  process.exit(1);
}

console.log(`Documentation link validation PASSED (${files.length} markdown files checked, 0 broken relative links).`);
