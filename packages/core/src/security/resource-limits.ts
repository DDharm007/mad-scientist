export const RESOURCE_LIMITS = {
  MAX_JSONL_RECORD_BYTES: 64 * 1024, // 64 KB per single record
  MAX_JSONL_FILE_BYTES: 10 * 1024 * 1024, // 10 MB per store file
  MAX_JOURNAL_READ_BYTES: 2 * 1024 * 1024, // 2 MB journal read cap
  MAX_EXPERIMENTS_PER_TASK: 100,
  MAX_RULE_BYTES_ANTIGRAVITY: 24_000,
  MAX_RULE_CHARS_WINDSURF: 12_000,
  MAX_SKILL_LINES: 500,
} as const;

export function assertRecordSize(serializedJson: string, maxBytes = RESOURCE_LIMITS.MAX_JSONL_RECORD_BYTES): void {
  const bytes = Buffer.byteLength(serializedJson, 'utf8');
  if (bytes > maxBytes) {
    throw new Error(
      `Record size (${bytes} bytes) exceeds safety limit (${maxBytes} bytes).`,
    );
  }
}

export function assertFileReadSize(byteLength: number, maxBytes = RESOURCE_LIMITS.MAX_JSONL_FILE_BYTES): void {
  if (byteLength > maxBytes) {
    throw new Error(
      `File size (${byteLength} bytes) exceeds safe read limit (${maxBytes} bytes).`,
    );
  }
}
