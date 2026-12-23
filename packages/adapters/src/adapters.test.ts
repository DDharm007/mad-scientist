import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { SUPPORTED_PLATFORMS } from './types.js';
import { detectPlatforms } from './detector.js';
import { installPlatformAdapter, uninstallPlatformAdapter } from './installer.js';
import { validateSkillBundle } from './validator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_SRC = path.resolve(__dirname, '../../../skills/mad-scientist');

describe('@mad-scientist/adapters', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      rmSync(tempDirs.pop()!, { recursive: true, force: true });
    }
  });

  it('validates the repository SKILL.md bundle with zero errors', () => {
    const result = validateSkillBundle(SKILL_SRC);
    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);
    expect(result.frontmatter.name).toBe('mad-scientist');
    expect(result.lineCount).toBeLessThan(500);
  });

  it('installs, preserves existing user rules, re-installs idempotently, and cleanly uninstalls all 6 platforms', () => {
    for (const platform of SUPPORTED_PLATFORMS) {
      const workspace = mkdtempSync(path.join(os.tmpdir(), `mad-sci-${platform}-`));
      tempDirs.push(workspace);

      // Seed existing user content for merged rule files
      if (platform === 'claude-code') {
        writeFileSync(path.join(workspace, 'CLAUDE.md'), '# Existing User Rules\nKeep me.\n', 'utf8');
      }
      if (platform === 'codex' || platform === 'universal') {
        writeFileSync(path.join(workspace, 'AGENTS.md'), '# Team Conventions\nKeep me.\n', 'utf8');
      }
      if (platform === 'antigravity') {
        writeFileSync(path.join(workspace, 'GEMINI.md'), '# Workspace Rules\nKeep me.\n', 'utf8');
      }

      const first = installPlatformAdapter({
        platform,
        skillSourceDir: SKILL_SRC,
        targetWorkspace: workspace,
      });
      expect(first.action).toBe('installed');
      expect(existsSync(path.join(first.skillTargetDir, 'SKILL.md'))).toBe(true);
      expect(existsSync(first.ruleFilePath)).toBe(true);

      const ruleAfterFirst = readFileSync(first.ruleFilePath, 'utf8');
      expect(ruleAfterFirst).toContain('MAD-SCIENTIST:START');

      // Cursor .mdc & Windsurf .md frontmatter checks
      if (platform === 'cursor') {
        expect(ruleAfterFirst).toContain('alwaysApply: false');
      }
      if (platform === 'windsurf') {
        expect(ruleAfterFirst).toContain('trigger: model_decision');
        expect(ruleAfterFirst.length).toBeLessThanOrEqual(12_000);
      }

      // Idempotent second install
      const second = installPlatformAdapter({
        platform,
        skillSourceDir: SKILL_SRC,
        targetWorkspace: workspace,
      });
      expect(second.action).toBe('updated');
      const ruleAfterSecond = readFileSync(second.ruleFilePath, 'utf8');
      expect(ruleAfterSecond.split('MAD-SCIENTIST:START').length - 1).toBe(1);

      // Clean uninstall preserves existing user rules
      const uninstalled = uninstallPlatformAdapter({ platform, targetWorkspace: workspace });
      expect(uninstalled.removedSkillDir).toBe(true);
      expect(existsSync(first.skillTargetDir)).toBe(false);

      if (platform === 'claude-code' || platform === 'codex' || platform === 'antigravity' || platform === 'universal') {
        expect(existsSync(first.ruleFilePath)).toBe(true);
        const remaining = readFileSync(first.ruleFilePath, 'utf8');
        expect(remaining).toContain('Keep me.');
        expect(remaining).not.toContain('MAD-SCIENTIST:START');
      } else {
        expect(existsSync(first.ruleFilePath)).toBe(false);
      }
    }
  });

  it('detects installed agent directories in a workspace', () => {
    const workspace = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-detect-'));
    tempDirs.push(workspace);
    writeFileSync(path.join(workspace, 'CLAUDE.md'), '# test', 'utf8');
    writeFileSync(path.join(workspace, 'AGENTS.md'), '# test', 'utf8');
    writeFileSync(path.join(workspace, '.cursorrules'), 'rules', 'utf8');
    const detected = detectPlatforms(workspace).map((d) => d.id);
    expect(detected).toContain('claude-code');
    expect(detected).toContain('codex');
    expect(detected).toContain('cursor');
  });
});
