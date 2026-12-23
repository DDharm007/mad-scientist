import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { FileLabStorage, detectOptionalBackends, scanForSecrets } from '@mad-scientist/core';
import { detectPlatforms, validateSkillBundle } from '@mad-scientist/adapters';
import { resolveDefaultSkillSourceDir } from '../lib/skill-path.js';

export interface DoctorCheck {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
}

export interface DoctorOptions {
  dir?: string;
  skillSource?: string;
  json?: boolean;
}

export function runDoctor(options: DoctorOptions = {}): { ok: boolean; checks: DoctorCheck[] } {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const skillDir = path.resolve(options.skillSource ?? resolveDefaultSkillSourceDir(cwd));
  const checks: DoctorCheck[] = [];

  // 1. Node runtime
  const major = Number.parseInt(process.versions.node.split('.')[0] ?? '0', 10);
  checks.push({
    name: 'Node.js runtime',
    status: major >= 20 ? 'pass' : 'fail',
    detail: `v${process.versions.node} (requires >= v20.0.0)`,
  });

  // 2. Skill bundle integrity
  const validation = validateSkillBundle(skillDir);
  checks.push({
    name: 'Skill bundle (SKILL.md)',
    status: validation.valid ? 'pass' : 'fail',
    detail: validation.valid
      ? `Valid (${validation.lineCount} lines, name="${validation.frontmatter.name}")`
      : validation.issues.map((i) => i.message).join('; '),
  });

  // 3. Platform detection
  const detected = detectPlatforms(cwd);
  checks.push({
    name: 'Detected agent environments',
    status: detected.length > 0 ? 'pass' : 'warn',
    detail:
      detected.length > 0
        ? detected.map((d) => d.id).join(', ')
        : 'None detected in workspace (universal prompt mode still works)',
  });

  // 4. Local lab storage & JSONL integrity
  const storage = new FileLabStorage(cwd);
  if (storage.isInitialized()) {
    const exp = storage.readExperiments();
    const hyp = storage.readHypotheses();
    const disc = storage.readDiscoveries();
    const act = storage.readActivity();
    const corrupted =
      exp.corruptedLines.length +
      hyp.corruptedLines.length +
      disc.corruptedLines.length +
      act.corruptedLines.length;

    checks.push({
      name: 'Lab storage (.mad-scientist/)',
      status: corrupted === 0 ? 'pass' : 'warn',
      detail:
        corrupted === 0
          ? `Healthy (${hyp.records.length} hypotheses, ${exp.records.length} experiments, ${disc.records.length} discoveries)`
          : `${corrupted} malformed JSONL line(s) detected and skipped on read`,
    });

    // 5. Secret-leak scan on lab files
    const labFiles = [
      'config.json',
      'experiments.jsonl',
      'hypotheses.jsonl',
      'discoveries.jsonl',
      'activity.jsonl',
      'journal.md',
    ];
    const flagged: string[] = [];
    for (const file of labFiles) {
      const full = path.join(storage.labDir, file);
      if (existsSync(full)) {
        const text = readFileSync(full, 'utf8');
        if (scanForSecrets(text).hasSecrets) {
          flagged.push(file);
        }
      }
    }
    checks.push({
      name: 'Lab secret hygiene',
      status: flagged.length === 0 ? 'pass' : 'fail',
      detail:
        flagged.length === 0
          ? 'No credential patterns detected in .mad-scientist/'
          : `Potential secret pattern(s) found in: ${flagged.join(', ')}`,
    });
  } else {
    checks.push({
      name: 'Lab storage (.mad-scientist/)',
      status: 'warn',
      detail: 'Not initialized (optional — pure skill works in session-only mode). Run `mad-scientist init` to enable.',
    });
  }

  // 6. Optional Rust / Python backend engines (pure skill needs neither)
  const backends = detectOptionalBackends(cwd);
  checks.push({
    name: 'Optional Rust engine (mad-scientist-engine)',
    status: backends.rustAvailable ? 'pass' : 'warn',
    detail: backends.rustAvailable
      ? `Detected at ${backends.rustBinaryPath}`
      : 'Not built (optional — pure TypeScript fallback active)',
  });
  checks.push({
    name: 'Optional Python analytics (mad_scientist_analytics)',
    status: backends.pythonAvailable ? 'pass' : 'warn',
    detail: backends.pythonAvailable
      ? `Available via "${backends.pythonCommand}"`
      : 'Not found (optional — pure TypeScript fallback active)',
  });

  const ok = checks.every((c) => c.status !== 'fail');

  if (options.json) {
    console.log(JSON.stringify({ ok, checks }, null, 2));
    return { ok, checks };
  }

  console.log(chalk.bold.cyan('MAD SCIENTIST — Doctor Diagnostics\n'));
  for (const check of checks) {
    const icon =
      check.status === 'pass'
        ? chalk.green('✔')
        : check.status === 'warn'
          ? chalk.yellow('⚠')
          : chalk.red('✖');
    console.log(`  ${icon} ${chalk.bold(check.name)}: ${check.detail}`);
  }
  console.log();
  console.log(ok ? chalk.green('All required checks passed.') : chalk.red('One or more critical checks failed.'));
  return { ok, checks };
}
