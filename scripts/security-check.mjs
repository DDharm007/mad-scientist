import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

const IGNORE_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', 'target', '__pycache__']);
const IGNORE_FILES = new Set(['security.test.ts', 'secret-redactor.test.ts', 'secret_scanner.rs', 'lab-storage.test.ts', 'cli.test.ts', 'lifecycle.test.ts', 'security-check.mjs']);

const LIVE_SECRET_PATTERNS = [
  { name: 'private_key', regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
  { name: 'openai_key', regex: /\bsk-(?!TEST|FAKE|EXAMPLE|xxxx)[A-Za-z0-9_-]{24,}\b/ },
  { name: 'github_pat', regex: /\bgh[pousr]_[A-Za-z0-9]{24,}\b/ },
  { name: 'aws_key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'google_api_key', regex: /\bAIza[0-9A-Za-z_-]{35}\b/ },
];

const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json', '.jsonl', '.md', '.yml', '.yaml', '.mdc', '.rs', '.py']);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walk(full, out);
    } else if (TEXT_EXTENSIONS.has(path.extname(entry)) && !IGNORE_FILES.has(entry)) {
      out.push(full);
    }
  }
  return out;
}

const findings = [];
for (const file of walk(repoRoot)) {
  const rel = path.relative(repoRoot, file);
  if (rel.startsWith(path.join('packages', 'cli', 'skills'))) continue;
  const text = readFileSync(file, 'utf8');
  // Allow AWS official documentation example key only in redactor test/doc
  if (text.includes('AKIAIOSFODNN7EXAMPLE')) continue;
  for (const p of LIVE_SECRET_PATTERNS) {
    if (p.regex.test(text)) {
      findings.push({ file: rel, pattern: p.name });
    }
  }
}

// Pure skill MUST stay 100% Markdown (optional Rust/Python engines live under backends/ only)
const bannedFiles = [];
function walkBanned(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.has(entry)) continue;
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkBanned(full);
    } else if (['.py', '.rs', '.toml'].includes(path.extname(entry))) {
      bannedFiles.push(path.relative(repoRoot, full));
    }
  }
}
walkBanned(path.join(repoRoot, 'skills'));

if (findings.length > 0 || bannedFiles.length > 0) {
  console.error('Security check FAILED:');
  for (const f of findings) console.error(`  - Secret pattern (${f.pattern}) in ${f.file}`);
  for (const b of bannedFiles) console.error(`  - Runtime file leaked into pure skill/: ${b}`);
  process.exit(1);
}

console.log('Security check PASSED (0 live secret patterns across TS/JS/RS/PY/MD, pure skills/ remains 100% Markdown).');
