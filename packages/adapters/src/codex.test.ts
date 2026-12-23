import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { installPlatformAdapter, uninstallPlatformAdapter } from './installer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../skills/mad-scientist');

describe('codex adapter', () => {
  const dirs: string[] = [];
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  it('installs into .agents/skills and preserves AGENTS.md', () => {
    const ws = mkdtempSync(path.join(os.tmpdir(), 'ms-codex-'));
    dirs.push(ws);
    writeFileSync(path.join(ws, 'AGENTS.md'), '# Repo Agents\nKeep me.\n', 'utf8');

    const res = installPlatformAdapter({ platform: 'codex', skillSourceDir: SKILL_SRC, targetWorkspace: ws });
    expect(res.skillTargetDir).toContain(path.join('.agents', 'skills', 'mad-scientist'));
    expect(existsSync(path.join(res.skillTargetDir, 'SKILL.md'))).toBe(true);
    expect(readFileSync(res.ruleFilePath, 'utf8')).toContain('MAD-SCIENTIST:START');
    uninstallPlatformAdapter({ platform: 'codex', targetWorkspace: ws });
    expect(readFileSync(res.ruleFilePath, 'utf8')).toContain('Keep me.');
  });
});
