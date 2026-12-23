import path from 'node:path';
import chalk from 'chalk';
import { FileLabStorage } from '@mad-scientist/core';

export interface StatusOptions {
  dir?: string;
  json?: boolean;
}

export function runStatus(options: StatusOptions = {}): void {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const storage = new FileLabStorage(cwd);

  if (!storage.isInitialized()) {
    const payload = { initialized: false, labDir: storage.labDir };
    if (options.json) {
      console.log(JSON.stringify(payload, null, 2));
      return;
    }
    console.log(chalk.yellow('No `.mad-scientist/` lab found in this project.'));
    console.log(chalk.dim('Run `mad-scientist init` to enable persistent local records.'));
    return;
  }

  const config = storage.getConfig();
  const hyp = storage.readHypotheses();
  const exp = storage.readExperiments();
  const disc = storage.readDiscoveries();
  const act = storage.readActivity();

  const hypothesesByStatus: Record<string, number> = {};
  for (const h of hyp.records) {
    hypothesesByStatus[h.status] = (hypothesesByStatus[h.status] ?? 0) + 1;
  }

  const summary = {
    initialized: true,
    projectName: config.projectName,
    personalityIntensity: config.personality.intensity,
    budget: config.persistence.defaultMaxExperiments,
    hypotheses: {
      total: hyp.records.length,
      byStatus: hypothesesByStatus,
    },
    experiments: {
      total: exp.records.length,
      confirmed: exp.records.filter((e) => e.conclusion === 'confirmed').length,
      refuted: exp.records.filter((e) => e.conclusion === 'refuted').length,
      partial: exp.records.filter((e) => e.conclusion === 'partial').length,
      inconclusive: exp.records.filter((e) => e.conclusion === 'inconclusive').length,
      active: exp.records.filter((e) => e.status === 'designed' || e.status === 'running' || e.status === 'observed').length,
    },
    discoveries: disc.records.length,
    lastActivity: act.records.length > 0 ? act.records[act.records.length - 1]!.timestamp : null,
  };

  if (options.json) {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  console.log(chalk.bold.cyan(`MAD SCIENTIST — Lab Status (${config.projectName})`));
  console.log(chalk.dim(`Voice: ${config.personality.intensity} | Default budget: ${config.persistence.defaultMaxExperiments} experiments\n`));
  console.log(`  Hypotheses : ${summary.hypotheses.total}`);
  console.log(
    `  Experiments: ${summary.experiments.total} (${chalk.green(`${summary.experiments.confirmed} confirmed`)}, ${chalk.red(`${summary.experiments.refuted} refuted`)}, ${summary.experiments.active} active)`,
  );
  console.log(`  Discoveries: ${summary.discoveries}`);
  console.log(`  Last event : ${summary.lastActivity ?? 'none recorded'}`);
}
