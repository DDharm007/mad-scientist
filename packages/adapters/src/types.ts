export const SUPPORTED_PLATFORMS = [
  'claude-code',
  'codex',
  'antigravity',
  'cursor',
  'windsurf',
  'universal',
] as const;

export type PlatformId = (typeof SUPPORTED_PLATFORMS)[number];
