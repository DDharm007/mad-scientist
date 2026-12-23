import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { runDoctor } from './doctor.js';
import { runInit } from './init.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../../skills/mad-scientist');

describe('doctor command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('reports healthy runtime, skill bundle, lab storage, and optional backend status', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-doc-'));
    dirs.push(dir);
    runInit({ dir, name: 'doc-lab', json: true });
    const res = runDoctor({ dir, skillSource: SKILL_SRC, json: true });
    expect(res.ok).toBe(true);
    expect(res.checks.some((c) => c.name.includes('Rust'))).toBe(true);
    expect(res.checks.some((c) => c.name.includes('Python'))).toBe(true);
  });
});
