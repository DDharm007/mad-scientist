import path from 'node:path';
import chalk from 'chalk';
import { DEFAULT_LAB_CONFIG, FileLabStorage, LabConfigSchema } from '@mad-scientist/core';

function getByDotPath(obj: Record<string, unknown>, dotPath: string): unknown {
  return dotPath.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function setByDotPath(obj: Record<string, unknown>, dotPath: string, value: unknown): void {
  const parts = dotPath.split('.');
  let current: Record<string, unknown> = obj;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const part = parts[i]!;
    if (!current[part] || typeof current[part] !== 'object') {
      current[part] = {};
    }
    current = current[part] as Record<string, unknown>;
  }
  current[parts[parts.length - 1]!] = value;
}

function parseValue(raw: string): unknown {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  return raw;
}

export function runConfigList(options: { dir?: string; json?: boolean } = {}): void {
  const storage = new FileLabStorage(path.resolve(options.dir ?? process.cwd()));
  const cfg = storage.getConfig();
  if (options.json) {
    console.log(JSON.stringify(cfg, null, 2));
    return;
  }
  console.log(chalk.bold.cyan('MAD SCIENTIST — Lab Configuration\n'));
  console.log(JSON.stringify(cfg, null, 2));
}

export function runConfigGet(key: string, options: { dir?: string } = {}): void {
  const storage = new FileLabStorage(path.resolve(options.dir ?? process.cwd()));
  const value = getByDotPath(storage.getConfig() as unknown as Record<string, unknown>, key);
  if (value === undefined) {
    throw new Error(`Configuration key not found: ${key}`);
  }
  console.log(typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value));
}

export function runConfigSet(key: string, rawValue: string, options: { dir?: string } = {}): void {
  const storage = new FileLabStorage(path.resolve(options.dir ?? process.cwd()));
  const clone = structuredClone(storage.getConfig()) as unknown as Record<string, unknown>;
  setByDotPath(clone, key, parseValue(rawValue));
  const validated = LabConfigSchema.parse(clone);
  storage.saveConfig(validated);
  console.log(chalk.green(`✔ Updated ${key} = ${rawValue}`));
}

export function runConfigReset(options: { dir?: string } = {}): void {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const storage = new FileLabStorage(cwd);
  const reset = LabConfigSchema.parse({
    ...DEFAULT_LAB_CONFIG,
    projectName: path.basename(cwd),
  });
  storage.saveConfig(reset);
  console.log(chalk.green('✔ Lab configuration reset to defaults.'));
}
