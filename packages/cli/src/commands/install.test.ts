import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { runInstall } from './install.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../../skills/mad-scientist');

describe('install command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('installs specified agent adapter cleanly and rejects invalid agent', async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-inst-'));
    dirs.push(dir);
    await runInstall({ agent: 'cursor', target: dir, skillSource: SKILL_SRC, yes: true, json: true });
    expect(existsSync(path.join(dir, '.cursor', 'skills', 'mad-scientist', 'SKILL.md'))).toBe(true);
    await expect(runInstall({ agent: 'bogus-agent', target: dir, skillSource: SKILL_SRC })).rejects.toThrow();
  });
});
