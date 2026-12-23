import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  PathBoundaryError,
  assertSafeRelativeInput,
  isPathWithinRoot,
  resolveWithinRoot,
} from './path-guard.js';

describe('path-guard', () => {
  const dirs: string[] = [];

  afterEach(() => {
    while (dirs.length > 0) rmSync(dirs.pop()!, { recursive: true, force: true });
  });

  it('rejects empty paths and null bytes', () => {
    expect(() => assertSafeRelativeInput('')).toThrow(PathBoundaryError);
    expect(() => assertSafeRelativeInput('   ')).toThrow(PathBoundaryError);
    expect(() => assertSafeRelativeInput('notes\0.md')).toThrow(PathBoundaryError);
  });

  it('blocks parent directory traversal outside root', () => {
    const root = mkdtempSync(path.join(os.tmpdir(), 'ms-pg-'));
    dirs.push(root);
    expect(() => resolveWithinRoot(root, '../outside.json')).toThrow(PathBoundaryError);
    expect(() => resolveWithinRoot(root, 'nested/../../escape.txt')).toThrow(PathBoundaryError);
    expect(isPathWithinRoot(root, '../outside.json')).toBe(false);
  });

  it('allows safe nested paths within workspace root', () => {
    const root = mkdtempSync(path.join(os.tmpdir(), 'ms-pg-ok-'));
    dirs.push(root);
    const resolved = resolveWithinRoot(root, '.mad-scientist/experiments.jsonl');
    expect(resolved.startsWith(path.resolve(root))).toBe(true);
    expect(isPathWithinRoot(root, '.mad-scientist/experiments.jsonl')).toBe(true);
  });
});
