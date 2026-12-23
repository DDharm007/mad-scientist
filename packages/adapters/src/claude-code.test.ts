import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { installPlatformAdapter, uninstallPlatformAdapter } from './installer.js';
import { getPlatformCapability } from './registry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../skills/mad-scientist');

describe('claude-code adapter', () => {
  const dirs: string[] = [];
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  it('installs into .claude/skills and merges cleanly with CLAUDE.md', () => {
    const ws = mkdtempSync(path.join(os.tmpdir(), 'ms-claude-'));
    dirs.push(ws);
    writeFileSync(path.join(ws, 'CLAUDE.md'), '# Project Context\nPreserve this.\n', 'utf8');
    const cap = getPlatformCapability('claude-code');
    expect(cap.supportsSlashCommand).toBe(true);

    const res = installPlatformAdapter({ platform: 'claude-code', skillSourceDir: SKILL_SRC, targetWorkspace: ws });
    expect(existsSync(path.join(res.skillTargetDir, 'SKILL.md'))).toBe(true);
    expect(readFileSync(res.ruleFilePath, 'utf8')).toContain('Preserve this.');
    uninstallPlatformAdapter({ platform: 'claude-code', targetWorkspace: ws });
    expect(readFileSync(res.ruleFilePath, 'utf8')).toContain('Preserve this.');
    expect(readFileSync(res.ruleFilePath, 'utf8')).not.toContain('MAD-SCIENTIST:START');
  });
});
