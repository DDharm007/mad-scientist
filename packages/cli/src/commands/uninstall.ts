import path from 'node:path';
import chalk from 'chalk';
import {
  SUPPORTED_PLATFORMS,
  uninstallPlatformAdapter,
  PLATFORM_CAPABILITIES,
  type PlatformId,
} from '@mad-scientist/adapters';

export interface UninstallOptions {
  agent?: string;
  target?: string;
  json?: boolean;
}

export function runUninstall(options: UninstallOptions = {}): void {
  const targetWorkspace = path.resolve(options.target ?? process.cwd());
  let platforms: PlatformId[];

  if (!options.agent || options.agent === 'all') {
    platforms = [...SUPPORTED_PLATFORMS];
  } else {
    const requested = options.agent.split(',').map((s) => s.trim()) as PlatformId[];
    for (const id of requested) {
      if (!SUPPORTED_PLATFORMS.includes(id)) {
        throw new Error(`Unknown platform "${id}". Supported: ${SUPPORTED_PLATFORMS.join(', ')}, all`);
      }
    }
    platforms = requested;
  }

  const results = platforms.map((platform) =>
    uninstallPlatformAdapter({ platform, targetWorkspace }),
  );

  if (options.json) {
    console.log(JSON.stringify({ targetWorkspace, results }, null, 2));
    return;
  }

  const touched = results.filter((r) => r.removedSkillDir || r.updatedRuleFile || r.deletedRuleFile);
  if (touched.length === 0) {
    console.log(chalk.yellow('No Mad Scientist skill or adapter files were found to remove.'));
    return;
  }

  for (const r of touched) {
    const cap = PLATFORM_CAPABILITIES[r.platform];
    const details = [
      r.removedSkillDir ? 'removed skill folder' : '',
      r.updatedRuleFile ? 'stripped pointer block (kept user rules)' : '',
      r.deletedRuleFile ? 'deleted adapter rule file' : '',
    ]
      .filter(Boolean)
      .join(', ');
    console.log(chalk.green(`✔ ${cap.displayName}: ${details}`));
  }
}
