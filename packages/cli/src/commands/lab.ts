import path from 'node:path';
import chalk from 'chalk';
import { FileLabStorage } from '@mad-scientist/core';

export interface LabOptions {
  dir?: string;
  interactive?: boolean;
  json?: boolean;
}

export async function runLab(options: LabOptions = {}): Promise<void> {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const storage = new FileLabStorage(cwd);
  const config = storage.getConfig();
  const hypotheses = storage.readHypotheses().records;
  const experiments = storage.readExperiments().records;
  const activity = storage.readActivity().records;

  if (options.json) {
    console.log(
      JSON.stringify(
        {
          initialized: storage.isInitialized(),
          config,
          hypotheses,
          experiments,
          activity,
        },
        null,
        2,
      ),
    );
    return;
  }

  const useInteractive = options.interactive !== false && process.stdout.isTTY;
  if (!useInteractive) {
    console.log(chalk.bold.cyan(`MAD SCIENTIST — Laboratory View (${config.projectName})`));
    console.log(chalk.dim('Source: local .mad-scientist/ artifacts only (never hidden model reasoning)\n'));
    console.log(`  Initialized : ${storage.isInitialized() ? 'yes' : 'no (session-only)'}`);
    console.log(`  Voice       : ${config.personality.intensity}`);
    console.log(`  Hypotheses  : ${hypotheses.length}`);
    console.log(`  Experiments : ${experiments.length}`);
    console.log(`  Activity    : ${activity.length} event(s)`);
    if (experiments.length > 0) {
      console.log(chalk.bold('\nRecent Experiments:'));
      for (const e of experiments.slice(-5)) {
        console.log(`  - ${e.id} [${e.conclusion ?? e.status}] ${e.title}`);
      }
    }
    if (activity.length > 0) {
      console.log(chalk.bold('\nRecent Activity:'));
      for (const a of activity.slice(-5)) {
        console.log(`  - ${a.timestamp} [${a.actor}] ${a.summary}`);
      }
    }
    return;
  }

  // Lazy-load React, Ink, and LabDashboard only when interactive TUI is needed
  const [{ default: React }, { render }, { LabDashboard }] = await Promise.all([
    import('react'),
    import('ink'),
    import('../ui/LabDashboard.js'),
  ]);
  const instance = render(
    React.createElement(LabDashboard, { config, hypotheses, experiments, activity }),
  );
  await instance.waitUntilExit();
}
