import { describe, expect, it } from 'vitest';
import { checkCommandSafety } from './destructive-guard.js';

describe('destructive-guard', () => {
  it('permits normal read, build, and test commands', () => {
    expect(checkCommandSafety('npm run build').safe).toBe(true);
    expect(checkCommandSafety('vitest run').safe).toBe(true);
    expect(checkCommandSafety('git status').safe).toBe(true);
  });

  it('flags destructive filesystem, git, and SQL commands', () => {
    expect(checkCommandSafety('rm -rf /').matchedRule).toBe('rm_root_or_wildcard');
    expect(checkCommandSafety('git reset --hard HEAD~2').matchedRule).toBe('git_reset_hard');
    expect(checkCommandSafety('git push --force origin main').matchedRule).toBe('git_force_push_main');
    expect(checkCommandSafety('DROP TABLE experiments;').matchedRule).toBe('sql_drop_or_truncate');
  });
});
