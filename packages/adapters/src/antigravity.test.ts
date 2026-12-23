import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { installPlatformAdapter, uninstallPlatformAdapter } from './installer.js';
import { getPlatformCapability } from './registry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../skills/mad-scientist');

describe('antigravity adapter', () => {
  const dirs: string[] = [];
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  it('stays well under 24,000-byte GEMINI.md limit and preserves user rules', () => {
    const ws = mkdtempSync(path.join(os.tmpdir(), 'ms-agy-'));
    dirs.push(ws);
    writeFileSync(path.join(ws, 'GEMINI.md'), '# Antigravity Rules\nKeep intact.\n', 'utf8');

    const res = installPlatformAdapter({ platform: 'antigravity', skillSourceDir: SKILL_SRC, targetWorkspace: ws });
    const rule = readFileSync(res.ruleFilePath, 'utf8');
    expect(Buffer.byteLength(rule, 'utf8')).toBeLessThan(getPlatformCapability('antigravity').maxRuleBytes!);
    expect(existsSync(path.join(res.skillTargetDir, 'SKILL.md'))).toBe(true);
    uninstallPlatformAdapter({ platform: 'antigravity', targetWorkspace: ws });
    expect(readFileSync(res.ruleFilePath, 'utf8')).toContain('Keep intact.');
  });
});
