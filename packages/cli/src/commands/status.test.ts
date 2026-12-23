import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runInit } from './init.js';
import { runStatus } from './status.js';

describe('status command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('handles both uninitialized and initialized labs cleanly', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-status-'));
    dirs.push(dir);
    expect(() => runStatus({ dir, json: true })).not.toThrow();
    runInit({ dir, name: 'status-lab', json: true });
    expect(() => runStatus({ dir, json: true })).not.toThrow();
  });
});
