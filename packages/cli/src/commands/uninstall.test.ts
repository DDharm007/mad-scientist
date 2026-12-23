import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { runInstall } from './install.js';
import { runUninstall } from './uninstall.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../../skills/mad-scientist');

describe('uninstall command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('removes installed skill while preserving existing CLAUDE.md rules', async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-uninst-'));
    dirs.push(dir);
    writeFileSync(path.join(dir, 'CLAUDE.md'), '# Keep\nUser rule.\n', 'utf8');
    await runInstall({ agent: 'claude-code', target: dir, skillSource: SKILL_SRC, yes: true, json: true });
    runUninstall({ agent: 'claude-code', target: dir, json: true });
    expect(existsSync(path.join(dir, '.claude', 'skills', 'mad-scientist'))).toBe(false);
    expect(readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8')).toContain('User rule.');
  });
});
