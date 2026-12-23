import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { installPlatformAdapter, uninstallPlatformAdapter } from './installer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../skills/mad-scientist');

describe('cursor adapter', () => {
  const dirs: string[] = [];
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  it('writes valid .mdc frontmatter and removes it on uninstall', () => {
    const ws = mkdtempSync(path.join(os.tmpdir(), 'ms-cursor-'));
    dirs.push(ws);
    const res = installPlatformAdapter({ platform: 'cursor', skillSourceDir: SKILL_SRC, targetWorkspace: ws });
    expect(res.ruleFilePath.endsWith('mad-scientist.mdc')).toBe(true);
    const content = readFileSync(res.ruleFilePath, 'utf8');
    expect(content).toContain('alwaysApply: false');
    expect(content).toContain('description:');
    uninstallPlatformAdapter({ platform: 'cursor', targetWorkspace: ws });
    expect(existsSync(res.ruleFilePath)).toBe(false);
  });
});
