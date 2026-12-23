import { existsSync } from 'node:fs';
import path from 'node:path';
import type { PlatformId } from './types.js';

export interface DetectedPlatform {
  id: PlatformId;
  reason: string;
}

const DETECTION_RULES: ReadonlyArray<{ id: PlatformId; indicators: string[]; reason: string }> = [
  { id: 'claude-code', indicators: ['.claude', 'CLAUDE.md'], reason: 'Found Claude Code config (.claude or CLAUDE.md)' },
  { id: 'codex', indicators: ['AGENTS.md', '.codex'], reason: 'Found AGENTS.md or .codex directory' },
  { id: 'antigravity', indicators: ['GEMINI.md', '.agents'], reason: 'Found GEMINI.md or .agents directory' },
  { id: 'cursor', indicators: ['.cursor', '.cursorrules'], reason: 'Found Cursor config (.cursor or .cursorrules)' },
  { id: 'windsurf', indicators: ['.windsurf', '.windsurfrules', '.devin'], reason: 'Found Windsurf config (.windsurf or .windsurfrules)' },
];

export function detectPlatforms(workspaceRoot: string): DetectedPlatform[] {
  const detected: DetectedPlatform[] = [];
  for (const rule of DETECTION_RULES) {
    const hit = rule.indicators.find((rel) => existsSync(path.join(workspaceRoot, rel)));
    if (hit) {
      detected.push({ id: rule.id, reason: `${rule.reason} (matched: ${hit})` });
    }
  }
  return detected;
}
