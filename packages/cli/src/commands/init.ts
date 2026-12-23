import path from 'node:path';
import chalk from 'chalk';
import { FileLabStorage } from '@mad-scientist/core';

export interface InitOptions {
  dir?: string;
  name?: string;
  force?: boolean;
  json?: boolean;
}

export function runInit(options: InitOptions = {}): void {
  const targetDir = path.resolve(options.dir ?? process.cwd());
  const storage = new FileLabStorage(targetDir);
  const alreadyExists = storage.isInitialized();

  const config = storage.init({
    projectName: options.name ?? path.basename(targetDir),
    force: Boolean(options.force),
  });

  if (alreadyExists && !options.force) {
    if (options.json) {
      console.log(JSON.stringify({ status: 'already_initialized', labDir: storage.labDir, config }, null, 2));
      return;
    }
    console.log(chalk.yellow(`Lab already initialized at ${storage.labDir}. Use --force to reset config/journal.`));
    return;
  }

  storage.appendActivity({
    timestamp: new Date().toISOString(),
    actor: 'cli',
    eventType: alreadyExists ? 'lab_reset' : 'lab_initialized',
    summary: `Initialized Mad Scientist lab for "${config.projectName}"`,
  });

  if (options.json) {
    console.log(JSON.stringify({ status: 'initialized', labDir: storage.labDir, config }, null, 2));
    return;
  }

  console.log(chalk.green(`✔ Initialized Mad Scientist lab at ${storage.labDir}`));
  console.log(chalk.dim('  Files: config.json, experiments.jsonl, hypotheses.jsonl, discoveries.jsonl, activity.jsonl, journal.md'));
  console.log(chalk.dim('  Note: CLI records actual laboratory artifacts only — never hidden model reasoning.'));
}
