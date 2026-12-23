import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runInit } from './init.js';

describe('init command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('creates .mad-scientist directory and stays safe on repeat init', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-init-'));
    dirs.push(dir);
    runInit({ dir, name: 'init-demo', json: true });
    expect(existsSync(path.join(dir, '.mad-scientist', 'config.json'))).toBe(true);
    expect(() => runInit({ dir, json: true })).not.toThrow();
  });
});
