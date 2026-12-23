import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, afterEach } from 'vitest';
import { PathBoundaryError, resolveWithinRoot, isPathWithinRoot } from './path-guard.js';
import { redactSecrets, scanForSecrets } from './secret-redactor.js';
import { checkCommandSafety } from './destructive-guard.js';
import { assertRecordSize } from './resource-limits.js';

describe('Security guards', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      rmSync(tempDirs.pop()!, { recursive: true, force: true });
    }
  });

  it('blocks path traversal and null bytes', () => {
    const root = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-path-'));
    tempDirs.push(root);
    expect(() => resolveWithinRoot(root, '../../etc/passwd')).toThrow(PathBoundaryError);
    expect(() => resolveWithinRoot(root, 'bad\0file.txt')).toThrow(PathBoundaryError);
    expect(isPathWithinRoot(root, '.mad-scientist/config.json')).toBe(true);
  });

  it('redacts API keys, GitHub tokens, JWTs, and passwords', () => {
    const sample = [
      'key=sk-abcdefghijklmnopqrstuvwx',
      'gh=ghp_123456789012345678901234567890',
      'aws=AKIAIOSFODNN7EXAMPLE',
      'Authorization: Bearer myverylongbearertoken123456',
      'password=correcthorsebatterystaple',
    ].join(' ');
    const scan = scanForSecrets(sample);
    expect(scan.hasSecrets).toBe(true);
    const cleaned = redactSecrets(sample);
    expect(cleaned).not.toContain('sk-abcdefghijklmnopqrstuvwx');
    expect(cleaned).not.toContain('ghp_123456789012345678901234567890');
    expect(cleaned).not.toContain('AKIAIOSFODNN7EXAMPLE');
    expect(cleaned).not.toContain('myverylongbearertoken123456');
    expect(cleaned).not.toContain('correcthorsebatterystaple');
  });

  it('flags destructive commands safely', () => {
    expect(checkCommandSafety('npm test').safe).toBe(true);
    expect(checkCommandSafety('rm -rf /').safe).toBe(false);
    expect(checkCommandSafety('git reset --hard HEAD~1').safe).toBe(false);
    expect(checkCommandSafety('DROP TABLE users;').safe).toBe(false);
  });

  it('enforces JSONL record size cap', () => {
    const big = 'x'.repeat(70 * 1024);
    expect(() => assertRecordSize(big)).toThrow(/exceeds safety limit/);
  });
});
