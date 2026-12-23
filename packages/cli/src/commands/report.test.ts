import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runInit } from './init.js';
import { runReport } from './report.js';

describe('report command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('writes markdown and json reports inside project root and blocks traversal', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-rep-'));
    dirs.push(dir);
    runInit({ dir, name: 'rep-lab', json: true });
    const md = runReport({ dir, format: 'md', output: 'out/report.md' });
    expect(md).toContain('# Discovery Report — rep-lab');
    expect(existsSync(path.join(dir, 'out', 'report.md'))).toBe(true);
    expect(() => runReport({ dir, output: '../escape.md' })).toThrow();
  });
});
