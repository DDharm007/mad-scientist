import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { installPlatformAdapter, uninstallPlatformAdapter } from './installer.js';
import { getPlatformCapability } from './registry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../skills/mad-scientist');

describe('windsurf adapter', () => {
  const dirs: string[] = [];
  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  it('writes model_decision trigger under 12,000 chars and removes cleanly', () => {
    const ws = mkdtempSync(path.join(os.tmpdir(), 'ms-windsurf-'));
    dirs.push(ws);
    const res = installPlatformAdapter({ platform: 'windsurf', skillSourceDir: SKILL_SRC, targetWorkspace: ws });
    const content = readFileSync(res.ruleFilePath, 'utf8');
    expect(content).toContain('trigger: model_decision');
    expect(content.length).toBeLessThan(getPlatformCapability('windsurf').maxRuleChars!);
    uninstallPlatformAdapter({ platform: 'windsurf', targetWorkspace: ws });
    expect(existsSync(res.ruleFilePath)).toBe(false);
  });
});
