import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { installPlatformAdapter, uninstallPlatformAdapter } from './installer.js';
import { getPlatformCapability } from './registry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../skills/mad-scientist');

describe('universal adapter', () => {
  const dirs: string[] = [];
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  it('installs portable bundle without assuming host-specific hooks or slash commands', () => {
    const ws = mkdtempSync(path.join(os.tmpdir(), 'ms-universal-'));
    dirs.push(ws);
    const cap = getPlatformCapability('universal');
    expect(cap.supportsSlashCommand).toBe(false);
    expect(cap.supportsPersistentMemory).toBe(false);

    const res = installPlatformAdapter({ platform: 'universal', skillSourceDir: SKILL_SRC, targetWorkspace: ws });
    expect(existsSync(path.join(res.skillTargetDir, 'SKILL.md'))).toBe(true);
    expect(readFileSync(res.ruleFilePath, 'utf8')).toContain('skills/mad-scientist/SKILL.md');
    uninstallPlatformAdapter({ platform: 'universal', targetWorkspace: ws });
    expect(existsSync(res.skillTargetDir)).toBe(false);
  });
});
