import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { runExperimentsAdd, runExperimentsList, runExperimentsShow } from './experiments.js';
import { runInit } from './init.js';

describe('experiments command', () => {
  const dirs: string[] = [];
  afterEach(() => { while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true }); });

  it('adds, lists, shows, and rejects missing experiment ids', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'ms-exp-'));
    dirs.push(dir);
    runInit({ dir, name: 'exp-lab', json: true });
    runExperimentsAdd({
      dir,
      title: 'Check Rust bridge',
      problem: 'Need fast fingerprint',
      hypothesis: 'Rust matches TS SHA-256',
      change: 'Run bridge test',
      expected: 'Identical 16-hex digest',
      actual: 'Matched',
      evidence: 'cargo test + vitest green',
      conclusion: 'confirmed',
      json: true,
    });
    expect(() => runExperimentsList({ dir, json: true })).not.toThrow();
    expect(() => runExperimentsShow('EXP-001', { dir, json: true })).not.toThrow();
    expect(() => runExperimentsShow('EXP-999', { dir, json: true })).toThrow(/not found/);
  });
});
