import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runConfigGet, runConfigList, runConfigReset, runConfigSet } from './config.js';
import { runInit } from './init.js';

describe('config command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('validates, updates, reads, and resets Zod-validated lab config', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-cfg-'));
    dirs.push(dir);
    runInit({ dir, name: 'cfg-lab', json: true });
    runConfigSet('personality.intensity', 'full', { dir });
    expect(() => runConfigSet('personality.intensity', 'invalid', { dir })).toThrow();
    expect(() => runConfigGet('personality.intensity', { dir })).not.toThrow();
    expect(() => runConfigList({ dir, json: true })).not.toThrow();
    runConfigReset({ dir });
  });
});
