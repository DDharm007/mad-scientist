import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runInit } from './init.js';
import { runLab } from './lab.js';

describe('lab command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('supports non-interactive and JSON modes cleanly', async () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-lab-'));
    dirs.push(dir);
    runInit({ dir, name: 'tui-lab', json: true });
    await expect(runLab({ dir, interactive: false })).resolves.toBeUndefined();
    await expect(runLab({ dir, json: true })).resolves.toBeUndefined();
  });
});
