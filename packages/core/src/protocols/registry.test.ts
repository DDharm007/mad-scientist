import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  PROTOCOL_IDS,
  PROTOCOL_REGISTRY,
  getProtocolMetadata,
  loadProtocolMarkdown,
} from './registry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = path.resolve(__dirname, '../../../../skills/mad-scientist');

describe('Protocol registry', () => {
  it('registers all 10 specialized engineering protocols', () => {
    expect(PROTOCOL_IDS).toHaveLength(10);
    expect(PROTOCOL_REGISTRY).toHaveLength(10);
    expect(getProtocolMetadata('security').fileName).toBe('security.md');
  });

  it('loads every protocol markdown file from skills/mad-scientist/protocols', () => {
    for (const id of PROTOCOL_IDS) {
      const content = loadProtocolMarkdown(SKILL_ROOT, id);
      expect(content.length).toBeGreaterThan(200);
      expect(content).toContain('# Engineering Protocol');
    }
  });
});
