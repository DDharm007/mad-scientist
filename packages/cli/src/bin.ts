import { Command } from 'commander';
import chalk from 'chalk';
import {
  MAD_SCIENTIST_VERSION,
  MAD_SCIENTIST_TAGLINE,
  type ExperimentConclusion,
  type ExperimentStatus,
} from '@mad-scientist/core';
import { runInit } from './commands/init.js';
import { runInstall } from './commands/install.js';
import { runUninstall } from './commands/uninstall.js';
import { runDoctor } from './commands/doctor.js';
import { runStatus } from './commands/status.js';
import { runLab } from './commands/lab.js';
import {
  runExperimentsAdd,
  runExperimentsList,
  runExperimentsShow,
} from './commands/experiments.js';
import { runReport } from './commands/report.js';
import {
  runConfigGet,
  runConfigList,
  runConfigReset,
  runConfigSet,
} from './commands/config.js';

const program = new Command();

program
  .name('mad-scientist')
  .description(`MAD SCIENTIST — ${MAD_SCIENTIST_TAGLINE}`)
  .version(MAD_SCIENTIST_VERSION);

program
  .command('init')
  .description('Initialize local `.mad-scientist/` laboratory storage in this project')
  .option('-d, --dir <path>', 'Target project directory')
  .option('-n, --name <name>', 'Project name')
  .option('--force', 'Overwrite existing config.json and journal.md')
  .option('--json', 'Output JSON')
  .action((opts) => runInit(opts));

program
  .command('install')
  .description('Install the Mad Scientist skill and platform adapter(s)')
  .option('-a, --agent <platforms>', 'Target agent(s): claude-code,codex,antigravity,cursor,windsurf,universal,all')
  .option('-t, --target <path>', 'Target workspace directory')
  .option('--skill-source <path>', 'Path to skills/mad-scientist directory')
  .option('-y, --yes', 'Skip interactive prompts')
  .option('--json', 'Output JSON')
  .action(async (opts) => {
    await runInstall(opts);
  });

program
  .command('uninstall')
  .description('Cleanly remove Mad Scientist skill files and pointer blocks (preserves user rules)')
  .option('-a, --agent <platforms>', 'Target agent(s) or all')
  .option('-t, --target <path>', 'Target workspace directory')
  .option('--json', 'Output JSON')
  .action((opts) => runUninstall(opts));

program
  .command('doctor')
  .description('Validate Node version, skill integrity, detected agents, storage health, and secret hygiene')
  .option('-d, --dir <path>', 'Project directory')
  .option('--skill-source <path>', 'Path to skills/mad-scientist directory')
  .option('--json', 'Output JSON')
  .action((opts) => {
    const res = runDoctor(opts);
    if (!res.ok) process.exitCode = 1;
  });

program
  .command('status')
  .description('Display real project laboratory status from `.mad-scientist/`')
  .option('-d, --dir <path>', 'Project directory')
  .option('--json', 'Output JSON')
  .action((opts) => runStatus(opts));

program
  .command('lab')
  .description('Launch the interactive Ink laboratory dashboard (or plain summary in non-TTY)')
  .option('-d, --dir <path>', 'Project directory')
  .option('--no-interactive', 'Print non-interactive summary instead of Ink TUI')
  .option('--json', 'Output JSON')
  .action(async (opts) => {
    await runLab(opts);
  });

const experiments = program
  .command('experiments')
  .description('Inspect or record real experiments in `.mad-scientist/experiments.jsonl`');

experiments
  .command('list')
  .description('List recorded experiments')
  .option('-d, --dir <path>', 'Project directory')
  .option('-s, --status <status>', 'Filter by status (designed|running|observed|evaluated|archived)')
  .option('--json', 'Output JSON')
  .action((opts) =>
    runExperimentsList({ dir: opts.dir, status: opts.status as ExperimentStatus | undefined, json: opts.json }),
  );

experiments
  .command('show <id>')
  .description('Show details for a specific experiment ID (e.g., EXP-001)')
  .option('-d, --dir <path>', 'Project directory')
  .option('--json', 'Output JSON')
  .action((id, opts) => runExperimentsShow(id, opts));

experiments
  .command('add')
  .description('Record a new experiment')
  .requiredOption('--title <title>', 'Short experiment title')
  .requiredOption('--problem <problem>', 'Problem being investigated')
  .requiredOption('--hypothesis <hypothesis>', 'Falsifiable hypothesis')
  .requiredOption('--change <change>', 'Proposed/applied change')
  .requiredOption('--expected <expected>', 'Expected outcome')
  .option('--actual <actual>', 'Actual observed outcome')
  .option('--evidence <evidence>', 'Concrete evidence string')
  .option('--conclusion <conclusion>', 'confirmed|refuted|inconclusive|partial')
  .option('--hypothesis-id <id>', 'Linked HYP-NNN id')
  .option('-d, --dir <path>', 'Project directory')
  .option('--json', 'Output JSON')
  .action((opts) =>
    runExperimentsAdd({
      dir: opts.dir,
      title: opts.title,
      problem: opts.problem,
      hypothesis: opts.hypothesis,
      change: opts.change,
      expected: opts.expected,
      actual: opts.actual,
      evidence: opts.evidence,
      conclusion: opts.conclusion as ExperimentConclusion | undefined,
      hypothesisId: opts.hypothesisId,
      json: opts.json,
    }),
  );

program
  .command('report')
  .description('Generate a Discovery Report from actual `.mad-scientist/` records')
  .option('-d, --dir <path>', 'Project directory')
  .option('-f, --format <format>', 'Output format: md or json', 'md')
  .option('-o, --output <path>', 'Optional output file inside project directory')
  .action((opts) => {
    runReport(opts);
  });

const config = program
  .command('config')
  .description('Inspect or update Zod-validated `.mad-scientist/config.json`');

config
  .command('list')
  .option('-d, --dir <path>', 'Project directory')
  .option('--json', 'Output JSON')
  .action((opts) => runConfigList(opts));

config
  .command('get <key>')
  .option('-d, --dir <path>', 'Project directory')
  .action((key, opts) => runConfigGet(key, opts));

config
  .command('set <key> <value>')
  .option('-d, --dir <path>', 'Project directory')
  .action((key, value, opts) => runConfigSet(key, value, opts));

config
  .command('reset')
  .option('-d, --dir <path>', 'Project directory')
  .action((opts) => runConfigReset(opts));

program.parseAsync(process.argv).catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(chalk.red(`Error: ${message}`));
  process.exitCode = 1;
});
