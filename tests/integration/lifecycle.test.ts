import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { validateSkillBundle } from '../../packages/adapters/src/validator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SKILL_SRC = path.join(REPO_ROOT, 'skills', 'mad-scientist');
const CLI_BIN = path.join(REPO_ROOT, 'packages', 'cli', 'dist', 'bin.js');

describe('Integration: standalone skill and full CLI lifecycle', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      rmSync(tempDirs.pop()!, { recursive: true, force: true });
    }
  });

  it('pure skill operates completely standalone with zero node_modules or CLI', () => {
    const isolated = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-pure-skill-'));
    tempDirs.push(isolated);
    const copiedSkill = path.join(isolated, 'mad-scientist');
    cpSync(SKILL_SRC, copiedSkill, { recursive: true });

    expect(existsSync(path.join(isolated, 'node_modules'))).toBe(false);
    expect(existsSync(path.join(isolated, 'package.json'))).toBe(false);

    const validation = validateSkillBundle(copiedSkill);
    expect(validation.valid).toBe(true);
    expect(validation.issues).toEqual([]);
    const skillText = readFileSync(path.join(copiedSkill, 'SKILL.md'), 'utf8');
    expect(skillText).toContain('100% standalone');
  });

  it('completes full init -> install -> doctor -> experiment -> status -> lab -> report -> config -> uninstall lifecycle', () => {
    const workspace = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-e2e-'));
    tempDirs.push(workspace);
    const exec = (args: string[]) =>
      execFileSync(process.execPath, [CLI_BIN, ...args], {
        cwd: workspace,
        encoding: 'utf8',
        env: { ...process.env, NO_COLOR: '1' },
      });

    exec(['init', '--dir', workspace, '--name', 'e2e-lab']);
    exec(['install', '--agent', 'all', '--target', workspace]);
    const doctor = JSON.parse(exec(['doctor', '--dir', workspace, '--json']));
    expect(doctor.ok).toBe(true);

    exec([
      'experiments',
      'add',
      '--dir',
      workspace,
      '--title',
      'Integration hypothesis check',
      '--problem',
      'Confirm end-to-end persistence',
      '--hypothesis',
      'CLI writes JSONL readable by status and report',
      '--change',
      'Execute lifecycle test',
      '--expected',
      'EXP-001 appears in report',
      '--actual',
      'EXP-001 appeared in report output',
      '--evidence',
      'integration lifecycle test passed',
      '--conclusion',
      'confirmed',
    ]);

    const status = JSON.parse(exec(['status', '--dir', workspace, '--json']));
    expect(status.experiments.total).toBe(1);
    expect(status.experiments.confirmed).toBe(1);

    const lab = exec(['lab', '--dir', workspace, '--no-interactive']);
    expect(lab).toContain('e2e-lab');
    expect(lab).toContain('EXP-001');

    const report = exec(['report', '--dir', workspace, '--format', 'md']);
    expect(report).toContain('Integration hypothesis check');

    exec(['config', 'set', 'personality.intensity', 'subtle', '--dir', workspace]);
    expect(exec(['config', 'get', 'personality.intensity', '--dir', workspace]).trim()).toBe('subtle');

    exec(['uninstall', '--agent', 'all', '--target', workspace]);
    expect(existsSync(path.join(workspace, '.claude', 'skills', 'mad-scientist'))).toBe(false);
    expect(existsSync(path.join(workspace, '.cursor', 'skills', 'mad-scientist'))).toBe(false);
    expect(existsSync(path.join(workspace, '.windsurf', 'skills', 'mad-scientist'))).toBe(false);
  });
});
