import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { validateSkillBundle } from '../../packages/adapters/src/validator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SKILL_SRC = path.join(REPO_ROOT, 'skills', 'mad-scientist');
const CLI_PKG_DIR = path.join(REPO_ROOT, 'packages', 'cli');

describe('Installation & Distribution Validation (Step 25)', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      rmSync(tempDirs.pop()!, { recursive: true, force: true });
    }
  });

  it('installs pure skill cleanly into an empty environment with zero CLI or npm files', () => {
    const cleanDir = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-clean-skill-'));
    tempDirs.push(cleanDir);
    const dest = path.join(cleanDir, 'skills', 'mad-scientist');
    cpSync(SKILL_SRC, dest, { recursive: true });

    const validation = validateSkillBundle(dest);
    expect(validation.valid).toBe(true);
    expect(validation.issues).toEqual([]);
    expect(existsSync(path.join(cleanDir, 'node_modules'))).toBe(false);
  });

  it('packs mad-scientist CLI tarball containing dist/ and bundled skills/mad-scientist/', () => {
    const outDir = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-pack-'));
    tempDirs.push(outDir);

    const npmArgs = ['pack', '--json', '--pack-destination', outDir];
    const rawJson =
      process.platform === 'win32'
        ? execFileSync('cmd.exe', ['/d', '/s', '/c', `npm ${npmArgs.join(' ')}`], {
            cwd: CLI_PKG_DIR,
            encoding: 'utf8',
          })
        : execFileSync('npm', npmArgs, {
            cwd: CLI_PKG_DIR,
            encoding: 'utf8',
          });

    const parsed = JSON.parse(rawJson) as Array<{ filename: string; files: Array<{ path: string }> }>;
    expect(parsed).toHaveLength(1);
    const entry = parsed[0]!;
    const filePaths = entry.files.map((f) => f.path);

    expect(filePaths.some((p) => p === 'dist/bin.js')).toBe(true);
    expect(filePaths.some((p) => p === 'dist/index.js')).toBe(true);
    expect(filePaths.some((p) => p === 'skills/mad-scientist/SKILL.md')).toBe(true);
    expect(filePaths.some((p) => p.includes('skills/mad-scientist/protocols/security.md'))).toBe(true);
    expect(readdirSync(outDir)).toContain(entry.filename);
  });
});
