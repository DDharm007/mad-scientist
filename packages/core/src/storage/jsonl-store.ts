import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import type { z } from 'zod';
import { assertFileReadSize, assertRecordSize } from '../security/resource-limits.js';
import { redactDeep } from '../security/secret-redactor.js';

export interface JsonlReadResult<T> {
  records: T[];
  corruptedLines: number[];
}

export class JsonlStore<T> {
  constructor(
    public readonly filePath: string,
    private readonly schema: z.ZodType<T>,
    private readonly redactSecrets = true,
  ) {}

  ensureExists(): void {
    const dir = path.dirname(this.filePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    if (!existsSync(this.filePath)) {
      writeFileSync(this.filePath, '', 'utf8');
    }
  }

  append(record: T): T {
    const sanitized = this.redactSecrets ? redactDeep(record) : record;
    const validated = this.schema.parse(sanitized);
    const line = JSON.stringify(validated);
    assertRecordSize(line);
    this.ensureExists();
    appendFileSync(this.filePath, `${line}\n`, 'utf8');
    return validated;
  }

  readAll(): JsonlReadResult<T> {
    if (!existsSync(this.filePath)) {
      return { records: [], corruptedLines: [] };
    }
    const stats = statSync(this.filePath);
    assertFileReadSize(stats.size);

    const content = readFileSync(this.filePath, 'utf8');
    if (!content.trim()) {
      return { records: [], corruptedLines: [] };
    }

    const lines = content.split(/\r?\n/);
    const records: T[] = [];
    const corruptedLines: number[] = [];

    lines.forEach((rawLine, index) => {
      const line = rawLine.trim();
      if (!line) return;
      try {
        const json = JSON.parse(line);
        const parsed = this.schema.safeParse(json);
        if (parsed.success) {
          records.push(parsed.data);
        } else {
          corruptedLines.push(index + 1);
        }
      } catch {
        corruptedLines.push(index + 1);
      }
    });

    return { records, corruptedLines };
  }

  rewrite(records: T[]): void {
    this.ensureExists();
    const lines = records.map((record) => {
      const sanitized = this.redactSecrets ? redactDeep(record) : record;
      const validated = this.schema.parse(sanitized);
      const serialized = JSON.stringify(validated);
      assertRecordSize(serialized);
      return serialized;
    });
    writeFileSync(this.filePath, lines.length > 0 ? `${lines.join('\n')}\n` : '', 'utf8');
  }
}
