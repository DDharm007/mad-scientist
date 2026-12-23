export interface DestructiveCheckResult {
  safe: boolean;
  matchedRule?: string;
  reason?: string;
}

const DESTRUCTIVE_RULES: ReadonlyArray<{ id: string; regex: RegExp; reason: string }> = [
  {
    id: 'rm_root_or_wildcard',
    regex: /\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(?:\/|~|\*|\.\.)(?:\s|$)/i,
    reason: 'Recursive forced deletion targeting root, home, parent, or wildcard path.',
  },
  {
    id: 'git_force_push_main',
    regex: /\bgit\s+push\s+.*(?:--force|-f)\s+.*(?:main|master)\b/i,
    reason: 'Force-pushing to a protected default branch can permanently destroy history.',
  },
  {
    id: 'git_reset_hard',
    regex: /\bgit\s+reset\s+--hard\b/i,
    reason: 'Hard reset discards uncommitted user changes irreversibly.',
  },
  {
    id: 'git_clean_force',
    regex: /\bgit\s+clean\s+-[a-zA-Z]*f[a-zA-Z]*d/i,
    reason: 'Forced git clean deletes untracked files and directories permanently.',
  },
  {
    id: 'sql_drop_or_truncate',
    regex: /\b(?:DROP\s+(?:DATABASE|TABLE|SCHEMA)|TRUNCATE\s+TABLE)\b/i,
    reason: 'Destructive SQL DDL operation detected.',
  },
  {
    id: 'windows_format_or_del',
    regex: /\b(?:format\s+[a-zA-Z]:|rd\s+\/s\s+\/q\s+[a-zA-Z]:\\)\b/i,
    reason: 'Destructive Windows filesystem command detected.',
  },
];

export function checkCommandSafety(command: string): DestructiveCheckResult {
  for (const rule of DESTRUCTIVE_RULES) {
    if (rule.regex.test(command)) {
      return {
        safe: false,
        matchedRule: rule.id,
        reason: rule.reason,
      };
    }
  }
  return { safe: true };
}
