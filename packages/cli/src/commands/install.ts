import path from 'node:path';
import chalk from 'chalk';
import {
  SUPPORTED_PLATFORMS,
  detectPlatforms,
  installPlatformAdapter,
  PLATFORM_CAPABILITIES,
  type PlatformId,
} from '@mad-scientist/adapters';
import { resolveDefaultSkillSourceDir } from '../lib/skill-path.js';

export interface InstallCommandOptions {
  agent?: string;
  target?: string;
  skillSource?: string;
  yes?: boolean;
  json?: boolean;
}

export async function runInstall(options: InstallCommandOptions = {}): Promise<void> {
  const targetWorkspace = path.resolve(options.target ?? process.cwd());
  const skillSourceDir = path.resolve(options.skillSource ?? resolveDefaultSkillSourceDir(targetWorkspace));

  let selectedPlatforms: PlatformId[] = [];

  if (options.agent) {
    if (options.agent === 'all') {
      selectedPlatforms = [...SUPPORTED_PLATFORMS];
    } else {
      const requested = options.agent.split(',').map((s) => s.trim()) as PlatformId[];
      for (const id of requested) {
        if (!SUPPORTED_PLATFORMS.includes(id)) {
          throw new Error(
            `Unknown platform "${id}". Supported: ${SUPPORTED_PLATFORMS.join(', ')}, all`,
          );
        }
      }
      selectedPlatforms = requested;
    }
  } else if (process.stdout.isTTY && !options.yes && !options.json) {
    const p = await import('@clack/prompts');
    const detected = detectPlatforms(targetWorkspace).map((d) => d.id);
    p.intro(chalk.bold.cyan('MAD SCIENTIST — Skill & Adapter Installer'));
    const chosen = await p.multiselect({
      message: 'Select target AI coding agent(s) to install the skill for:',
      options: SUPPORTED_PLATFORMS.map((id) => ({
        value: id,
        label: PLATFORM_CAPABILITIES[id].displayName,
        hint: detected.includes(id) ? 'detected in workspace' : PLATFORM_CAPABILITIES[id].skillInstallRelPath,
      })),
      initialValues: detected.length > 0 ? detected : ['universal'],
      required: true,
    });
    if (p.isCancel(chosen)) {
      p.cancel('Installation cancelled.');
      return;
    }
    selectedPlatforms = chosen as PlatformId[];
  } else {
    const detected = detectPlatforms(targetWorkspace).map((d) => d.id);
    selectedPlatforms = detected.length > 0 ? detected : ['universal'];
  }

  const results = selectedPlatforms.map((platform) =>
    installPlatformAdapter({ platform, skillSourceDir, targetWorkspace }),
  );

  if (options.json) {
    console.log(JSON.stringify({ targetWorkspace, skillSourceDir, results }, null, 2));
    return;
  }

  for (const res of results) {
    const cap = PLATFORM_CAPABILITIES[res.platform];
    console.log(chalk.green(`✔ ${cap.displayName} (${res.action})`));
    console.log(chalk.dim(`  Skill: ${path.relative(targetWorkspace, res.skillTargetDir) || res.skillTargetDir}`));
    console.log(chalk.dim(`  Rule:  ${path.relative(targetWorkspace, res.ruleFilePath) || res.ruleFilePath}`));
    console.log(chalk.dim(`  Activate: ${cap.activationTip}`));
  }
}
