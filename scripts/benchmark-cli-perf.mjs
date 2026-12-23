import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_BIN = path.resolve(__dirname, '..', 'packages', 'cli', 'dist', 'bin.js');

const runs = 5;
const commands = [
  ['--version'],
  ['doctor', '--json'],
  ['status', '--json'],
  ['experiments', 'list', '--json'],
];

const tempDir = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-perf-'));
try {
  execFileSync(process.execPath, [CLI_BIN, 'init', '--dir', tempDir, '--name', 'perf-lab'], {
    cwd: tempDir,
    stdio: 'pipe',
  });

  const results = [];
  for (const args of commands) {
    const timings = [];
    for (let i = 0; i < runs; i += 1) {
      const start = performance.now();
      execFileSync(process.execPath, [CLI_BIN, ...args], {
        cwd: tempDir,
        stdio: 'pipe',
      });
      timings.push(Number((performance.now() - start).toFixed(1)));
    }
    const sorted = [...timings].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    results.push({ command: `mad-scientist ${args.join(' ')}`, runs, minMs: min, medianMs: median, maxMs: max, samplesMs: timings });
  }

  const memMb = Number((process.memoryUsage().rss / (1024 * 1024)).toFixed(1));
  console.log(
    JSON.stringify(
      {
        measuredAt: new Date().toISOString(),
        nodeVersion: process.version,
        platform: `${process.platform}-${process.arch}`,
        runnerRssMb: memMb,
        results,
      },
      null,
      2,
    ),
  );
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
