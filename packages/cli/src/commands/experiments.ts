import path from 'node:path';
import chalk from 'chalk';
import {
  FileLabStorage,
  ExperimentRecordSchema,
  type ExperimentConclusion,
  type ExperimentStatus,
} from '@mad-scientist/core';

export interface ExperimentListOptions {
  dir?: string;
  status?: ExperimentStatus;
  json?: boolean;
}

export interface ExperimentAddOptions {
  dir?: string;
  title: string;
  problem: string;
  hypothesis: string;
  change: string;
  expected: string;
  actual?: string;
  evidence?: string;
  conclusion?: ExperimentConclusion;
  hypothesisId?: string;
  json?: boolean;
}

export function runExperimentsList(options: ExperimentListOptions = {}): void {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const storage = new FileLabStorage(cwd);
  if (!storage.isInitialized()) {
    console.log(chalk.yellow('No `.mad-scientist/` lab found. Run `mad-scientist init` first.'));
    return;
  }
  const { records, corruptedLines } = storage.readExperiments();
  const filtered = options.status ? records.filter((r) => r.status === options.status) : records;

  if (options.json) {
    console.log(JSON.stringify({ experiments: filtered, corruptedLines }, null, 2));
    return;
  }

  if (filtered.length === 0) {
    console.log(chalk.dim('No experiments recorded yet.'));
    return;
  }

  console.log(chalk.bold.cyan(`Experiments (${filtered.length})\n`));
  for (const exp of filtered) {
    const badge =
      exp.conclusion === 'confirmed'
        ? chalk.green('[confirmed]')
        : exp.conclusion === 'refuted'
          ? chalk.red('[refuted]')
          : chalk.yellow(`[${exp.conclusion ?? exp.status}]`);
    console.log(`  ${chalk.bold(exp.id)} ${badge} ${exp.title}`);
    console.log(chalk.dim(`    Hypothesis: ${exp.hypothesis}`));
    console.log(chalk.dim(`    Evidence: ${exp.evidence.length} item(s)`));
  }
}

export function runExperimentsShow(id: string, options: { dir?: string; json?: boolean } = {}): void {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const storage = new FileLabStorage(cwd);
  const found = storage.readExperiments().records.find((r) => r.id === id);
  if (!found) {
    throw new Error(`Experiment not found: ${id}`);
  }
  if (options.json) {
    console.log(JSON.stringify(found, null, 2));
    return;
  }
  console.log(chalk.bold.cyan(`${found.id} — ${found.title}`));
  console.log(`  Status    : ${found.status}`);
  console.log(`  Conclusion: ${found.conclusion ?? 'pending'}`);
  console.log(`  Problem   : ${found.problem}`);
  console.log(`  Hypothesis: ${found.hypothesis}`);
  console.log(`  Change    : ${found.proposedChange}`);
  console.log(`  Expected  : ${found.expectedOutcome}`);
  console.log(`  Actual    : ${found.actualOutcome ?? '(not yet observed)'}`);
  console.log(`  Evidence  : ${found.evidence.length > 0 ? found.evidence.join(' | ') : '(none)'}`);
}

export function runExperimentsAdd(options: ExperimentAddOptions): void {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const storage = new FileLabStorage(cwd);
  if (!storage.isInitialized()) {
    storage.init({ projectName: path.basename(cwd) });
  }
  const existing = storage.readExperiments().records;
  const maxNum = existing.reduce((max, rec) => {
    const n = Number.parseInt(rec.id.replace('EXP-', ''), 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  const id = `EXP-${String(maxNum + 1).padStart(3, '0')}`;
  const now = new Date().toISOString();
  const hasObservation = Boolean(options.actual);
  const evidence = options.evidence ? [options.evidence] : [];

  const status: ExperimentStatus =
    options.conclusion && evidence.length > 0
      ? 'evaluated'
      : hasObservation
        ? 'observed'
        : 'designed';

  const record = ExperimentRecordSchema.parse({
    id,
    title: options.title,
    problem: options.problem,
    hypothesisId: options.hypothesisId,
    hypothesis: options.hypothesis,
    proposedChange: options.change,
    expectedOutcome: options.expected,
    actualOutcome: options.actual,
    evidence,
    conclusion: status === 'evaluated' ? options.conclusion : undefined,
    status,
    tags: [],
    createdAt: now,
    updatedAt: now,
  });

  const saved = storage.appendExperiment(record);
  storage.appendActivity({
    timestamp: now,
    actor: 'cli',
    eventType: 'experiment_recorded',
    summary: `Recorded ${saved.id}: ${saved.title} (${saved.status})`,
    refId: saved.id,
  });

  if (options.json) {
    console.log(JSON.stringify(saved, null, 2));
    return;
  }
  console.log(chalk.green(`✔ Recorded ${saved.id}: ${saved.title} [${saved.conclusion ?? saved.status}]`));
}
