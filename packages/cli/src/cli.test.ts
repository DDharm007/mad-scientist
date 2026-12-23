import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_BIN = path.resolve(__dirname, '..', 'dist', 'bin.js');
const SKILL_SRC = path.resolve(__dirname, '..', '..', '..', 'skills', 'mad-scientist');

function runCli(args: string[], cwd: string): string {
  return execFileSync(process.execPath, [CLI_BIN, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, NO_COLOR: '1' },
  });
}

describe('mad-scientist CLI', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      rmSync(tempDirs.pop()!, { recursive: true, force: true });
    }
  });

  it('runs all 9 commands end-to-end safely', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-cli-'));
    tempDirs.push(dir);
    writeFileSync(path.join(dir, 'CLAUDE.md'), '# Existing User Rules\nKeep intact.\n', 'utf8');

    // 1. init
    const initJson = JSON.parse(runCli(['init', '--dir', dir, '--name', 'cli-lab', '--json'], dir));
    expect(initJson.status).toBe('initialized');
    expect(existsSync(path.join(dir, '.mad-scientist', 'config.json'))).toBe(true);

    // 2. install
    const installJson = JSON.parse(
      runCli(['install', '--agent', 'claude-code,cursor', '--target', dir, '--skill-source', SKILL_SRC, '--json'], dir),
    );
    expect(installJson.results).toHaveLength(2);
    expect(existsSync(path.join(dir, '.claude', 'skills', 'mad-scientist', 'SKILL.md'))).toBe(true);
    expect(existsSync(path.join(dir, '.cursor', 'rules', 'mad-scientist.mdc'))).toBe(true);

    // 3. doctor
    const doctorJson = JSON.parse(runCli(['doctor', '--dir', dir, '--skill-source', SKILL_SRC, '--json'], dir));
    expect(doctorJson.ok).toBe(true);

    // 4. experiments add / list / show
    const added = JSON.parse(
      runCli(
        [
          'experiments',
          'add',
          '--dir',
          dir,
          '--title',
          'Validate CLI persistence',
          '--problem',
          'Need verifiable JSONL records',
          '--hypothesis',
          'add command appends valid schema record',
          '--change',
          'Run experiments add',
          '--expected',
          'EXP-001 stored and readable',
          '--actual',
          'EXP-001 persisted with secret redacted sk-FAKEKEY12345678901234567890',
          '--evidence',
          'vitest cli.test.ts',
          '--conclusion',
          'confirmed',
          '--json',
        ],
        dir,
      ),
    );
    expect(added.id).toBe('EXP-001');
    expect(added.actualOutcome).toContain('[REDACTED_API_KEY]');

    const listed = JSON.parse(runCli(['experiments', 'list', '--dir', dir, '--json'], dir));
    expect(listed.experiments).toHaveLength(1);

    const shown = JSON.parse(runCli(['experiments', 'show', 'EXP-001', '--dir', dir, '--json'], dir));
    expect(shown.conclusion).toBe('confirmed');

    // 5. status
    const statusJson = JSON.parse(runCli(['status', '--dir', dir, '--json'], dir));
    expect(statusJson.experiments.confirmed).toBe(1);

    // 6. lab (non-interactive fallback)
    const labOut = runCli(['lab', '--dir', dir, '--no-interactive'], dir);
    expect(labOut).toContain('MAD SCIENTIST');
    expect(labOut).toContain('EXP-001');

    // 7. report
    runCli(['report', '--dir', dir, '--format', 'md', '--output', 'reports/discovery.md'], dir);
    const reportText = readFileSync(path.join(dir, 'reports', 'discovery.md'), 'utf8');
    expect(reportText).toContain('# Discovery Report — cli-lab');
    expect(reportText).toContain('EXP-001');

    // 8. config set / get / list / reset
    runCli(['config', 'set', 'personality.intensity', 'full', '--dir', dir], dir);
    expect(runCli(['config', 'get', 'personality.intensity', '--dir', dir], dir).trim()).toBe('full');
    const cfgList = JSON.parse(runCli(['config', 'list', '--dir', dir, '--json'], dir));
    expect(cfgList.personality.intensity).toBe('full');
    runCli(['config', 'reset', '--dir', dir], dir);
    expect(runCli(['config', 'get', 'personality.intensity', '--dir', dir], dir).trim()).toBe('balanced');

    // 9. uninstall (preserves user CLAUDE.md content)
    const uninstallJson = JSON.parse(runCli(['uninstall', '--agent', 'all', '--target', dir, '--json'], dir));
    expect(uninstallJson.results.some((r: { removedSkillDir: boolean }) => r.removedSkillDir)).toBe(true);
    const claudeMd = readFileSync(path.join(dir, 'CLAUDE.md'), 'utf8');
    expect(claudeMd).toContain('Keep intact.');
    expect(claudeMd).not.toContain('MAD-SCIENTIST:START');
  });

  it('rejects unknown platform and path traversal in report output', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-cli-err-'));
    tempDirs.push(dir);
    runCli(['init', '--dir', dir], dir);

    expect(() => runCli(['install', '--agent', 'nonexistent-ide', '--target', dir], dir)).toThrow();
    expect(() => runCli(['report', '--dir', dir, '--output', '../../escape.md'], dir)).toThrow();
  });
});
