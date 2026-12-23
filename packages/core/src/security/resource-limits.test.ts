import { describe, expect, it } from 'vitest';
import { RESOURCE_LIMITS, assertFileReadSize, assertRecordSize } from './resource-limits.js';

describe('resource-limits', () => {
  it('exposes conservative default caps aligned with platform specs', () => {
    expect(RESOURCE_LIMITS.MAX_SKILL_LINES).toBe(500);
    expect(RESOURCE_LIMITS.MAX_RULE_BYTES_ANTIGRAVITY).toBe(24_000);
    expect(RESOURCE_LIMITS.MAX_RULE_CHARS_WINDSURF).toBe(12_000);
  });

  it('rejects oversized JSONL records and file reads', () => {
    expect(() => assertRecordSize('{"ok":true}')).not.toThrow();
    expect(() => assertRecordSize('a'.repeat(RESOURCE_LIMITS.MAX_JSONL_RECORD_BYTES + 1))).toThrow();
    expect(() => assertFileReadSize(1024)).not.toThrow();
    expect(() => assertFileReadSize(RESOURCE_LIMITS.MAX_JSONL_FILE_BYTES + 1)).toThrow();
  });
});
