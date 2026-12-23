import type { PlatformId } from './types.js';

export interface PlatformCapability {
  id: PlatformId;
  displayName: string;
  skillInstallRelPath: string;
  ruleFileRelPath: string;
  ruleFormat: 'markdown-pointer' | 'agents-md' | 'gemini-md' | 'cursor-mdc' | 'windsurf-md';
  supportsProgressiveDisclosure: boolean;
  supportsSlashCommand: boolean;
  supportsPersistentMemory: boolean;
  maxSkillLines?: number;
  maxRuleChars?: number;
  maxRuleBytes?: number;
  activationTip: string;
  limitations: string[];
  fallbackStrategy: string;
}

export const MARKER_START = '<!-- MAD-SCIENTIST:START -->';
export const MARKER_END = '<!-- MAD-SCIENTIST:END -->';

export const PLATFORM_CAPABILITIES: Record<PlatformId, PlatformCapability> = {
  'claude-code': {
    id: 'claude-code',
    displayName: 'Claude Code',
    skillInstallRelPath: '.claude/skills/mad-scientist',
    ruleFileRelPath: 'CLAUDE.md',
    ruleFormat: 'markdown-pointer',
    supportsProgressiveDisclosure: true,
    supportsSlashCommand: true,
    supportsPersistentMemory: true,
    maxSkillLines: 500,
    activationTip: 'Invoke `/mad-scientist` or paste the activation prompt.',
    limitations: [
      'CLAUDE.md stays permanently in context; keep only the thin pointer there.',
      'No built-in access to hidden model reasoning tokens.',
    ],
    fallbackStrategy: 'If slash commands are unavailable, paste the copy-paste prompt referencing `.claude/skills/mad-scientist/SKILL.md`.',
  },
  codex: {
    id: 'codex',
    displayName: 'OpenAI Codex',
    skillInstallRelPath: '.agents/skills/mad-scientist',
    ruleFileRelPath: 'AGENTS.md',
    ruleFormat: 'agents-md',
    supportsProgressiveDisclosure: true,
    supportsSlashCommand: false,
    supportsPersistentMemory: true,
    maxSkillLines: 500,
    activationTip: 'Ask Codex to activate the `mad-scientist` skill from `.agents/skills/mad-scientist/SKILL.md`.',
    limitations: [
      'AGENTS.md uses plain Markdown with no YAML frontmatter.',
      'Skill name must remain lowercase hyphenated (<= 64 chars).',
    ],
    fallbackStrategy: 'Read `AGENTS.md` pointer which directs Codex to load `SKILL.md` on demand.',
  },
  antigravity: {
    id: 'antigravity',
    displayName: 'Google Antigravity',
    skillInstallRelPath: '.agents/skills/mad-scientist',
    ruleFileRelPath: 'GEMINI.md',
    ruleFormat: 'gemini-md',
    supportsProgressiveDisclosure: true,
    supportsSlashCommand: false,
    supportsPersistentMemory: true,
    maxSkillLines: 500,
    maxRuleBytes: 24_000,
    activationTip: 'Reference `mad-scientist` in your prompt; Antigravity discovers `.agents/skills/mad-scientist/SKILL.md` automatically.',
    limitations: [
      'Each rule file is capped at 24,000 bytes; keep GEMINI.md concise.',
      'Aggregate workspace/global rules share a 20,000-token budget.',
    ],
    fallbackStrategy: 'Point directly to `.agents/skills/mad-scientist/SKILL.md` in the conversation prompt.',
  },
  cursor: {
    id: 'cursor',
    displayName: 'Cursor',
    skillInstallRelPath: '.cursor/skills/mad-scientist',
    ruleFileRelPath: '.cursor/rules/mad-scientist.mdc',
    ruleFormat: 'cursor-mdc',
    supportsProgressiveDisclosure: true,
    supportsSlashCommand: false,
    supportsPersistentMemory: true,
    maxSkillLines: 500,
    activationTip: 'Mention the `mad-scientist` rule/skill or paste the activation prompt into Agent Chat.',
    limitations: [
      'Files in `.cursor/rules/` must use `.mdc` extension with YAML frontmatter.',
      'Plain `.md` files inside `.cursor/rules/` are ignored by Cursor.',
    ],
    fallbackStrategy: 'Also supports universal `AGENTS.md` pointer.',
  },
  windsurf: {
    id: 'windsurf',
    displayName: 'Windsurf',
    skillInstallRelPath: '.windsurf/skills/mad-scientist',
    ruleFileRelPath: '.windsurf/rules/mad-scientist.md',
    ruleFormat: 'windsurf-md',
    supportsProgressiveDisclosure: true,
    supportsSlashCommand: false,
    supportsPersistentMemory: true,
    maxSkillLines: 500,
    maxRuleChars: 12_000,
    activationTip: 'Activate Mad Scientist in Cascade chat; `.windsurf/rules/mad-scientist.md` uses `trigger: model_decision`.',
    limitations: [
      'Workspace rule files are capped at 12,000 characters (global rules at 6,000 chars).',
      'Legacy `.windsurfrules` is plain text without trigger modes.',
    ],
    fallbackStrategy: 'Manual paste prompt referencing `.windsurf/skills/mad-scientist/SKILL.md`.',
  },
  universal: {
    id: 'universal',
    displayName: 'Universal / Compatible Agents',
    skillInstallRelPath: 'skills/mad-scientist',
    ruleFileRelPath: 'AGENTS.md',
    ruleFormat: 'agents-md',
    supportsProgressiveDisclosure: false,
    supportsSlashCommand: false,
    supportsPersistentMemory: false,
    maxSkillLines: 500,
    activationTip: 'Point any coding agent to `skills/mad-scientist/SKILL.md` and paste the Quick Start prompt.',
    limitations: [
      'Assumes no automatic discovery, hooks, slash commands, or persistent file tooling.',
    ],
    fallbackStrategy: 'Self-contained Markdown prompt works in any chat or IDE agent; session-only memory.',
  },
};

export function getPlatformCapability(id: PlatformId): PlatformCapability {
  return PLATFORM_CAPABILITIES[id];
}

export function renderRuleBlock(platformId: PlatformId): string {
  const cap = PLATFORM_CAPABILITIES[platformId];
  const body = [
    MARKER_START,
    '## Mad Scientist Skill (On-Demand)',
    '',
    `When the user asks to activate **Mad Scientist** mode or tackle complex investigation, debugging, architecture, or experimental engineering tasks, read \`${cap.skillInstallRelPath}/SKILL.md\` and follow its methodology (Five Intelligence Engines, adaptive stopping, honest evidence-based verification).`,
    '',
    '- Do not load all protocol files upfront; use progressive disclosure.',
    '- Keep experiments isolated and reversible. Never fabricate tests or evidence.',
    '- If `.mad-scientist/` exists, read prior discoveries and append meaningful new records.',
    MARKER_END,
  ].join('\n');

  if (cap.ruleFormat === 'cursor-mdc') {
    return [
      '---',
      'description: "Activate the Mad Scientist experimental engineering methodology when requested or for complex investigations."',
      'alwaysApply: false',
      '---',
      '',
      body,
      '',
    ].join('\n');
  }

  if (cap.ruleFormat === 'windsurf-md') {
    return [
      '---',
      'trigger: model_decision',
      'description: "Activate the Mad Scientist experimental engineering skill for complex engineering, debugging, or explicit activation."',
      '---',
      '',
      body,
      '',
    ].join('\n');
  }

  return `${body}\n`;
}
