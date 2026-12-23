import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import {
  FileLabStorage,
  buildDiscoveryReportData,
  renderDiscoveryReportMarkdown,
  resolveWithinRoot,
} from '@mad-scientist/core';

export interface ReportOptions {
  dir?: string;
  format?: 'md' | 'json';
  output?: string;
}

export function runReport(options: ReportOptions = {}): string {
  const cwd = path.resolve(options.dir ?? process.cwd());
  const format = options.format ?? 'md';
  const storage = new FileLabStorage(cwd);
  const data = buildDiscoveryReportData(storage);
  const rendered =
    format === 'json'
      ? JSON.stringify(data, null, 2)
      : renderDiscoveryReportMarkdown(data);

  if (options.output) {
    const outPath = resolveWithinRoot(cwd, options.output);
    mkdirSync(path.dirname(outPath), { recursive: true });
    writeFileSync(outPath, `${rendered}\n`, 'utf8');
    console.log(chalk.green(`✔ Discovery report written to ${outPath}`));
    return rendered;
  }

  console.log(rendered);
  return rendered;
}
