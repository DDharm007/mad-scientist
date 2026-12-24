import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { computeExperimentFingerprint } from '../engines/failure-intelligence.js';
import { AdaptivePersistenceController } from '../engines/persistence.js';
import type { PersistenceDecision, PersistenceState } from '../schemas/persistence.js';

export interface BackendCapabilities {
  rustBinaryPath: string | null;
  rustAvailable: boolean;
  pythonCommand: string | null;
  pythonAvailable: boolean;
}

export interface BayesianUpdateResult {
  prior: number;
  posterior: number;
  delta: number;
  evidenceCount: number;
  calibrationTier: string;
  backend: 'python' | 'typescript-fallback';
}

export function resolveRustBinaryPath(repoRoot: string = process.cwd()): string | null {
  const exe = process.platform === 'win32' ? 'mad-scientist-engine.exe' : 'mad-scientist-engine';
  const candidates = [
    path.join(repoRoot, 'backends', 'rust-engine', 'target', 'release', exe),
    path.join(repoRoot, 'backends', 'rust-engine', 'target', 'debug', exe),
  ];
  return candidates.find((p) => existsSync(p)) ?? null;
}

export function detectPythonCommand(): string | null {
  for (const cmd of ['python', 'python3', 'py']) {
    try {
      execFileSync(cmd, ['--version'], { stdio: 'ignore', timeout: 3000 });
      return cmd;
    } catch {
      // try next candidate
    }
  }
  return null;
}

export function detectOptionalBackends(repoRoot: string = process.cwd()): BackendCapabilities {
  const rustBinaryPath = resolveRustBinaryPath(repoRoot);
  const pythonCommand = detectPythonCommand();
  return {
    rustBinaryPath,
    rustAvailable: Boolean(rustBinaryPath),
    pythonCommand,
    pythonAvailable: Boolean(pythonCommand),
  };
}

/** Compute normalized SHA-256 fingerprint via Rust engine when available, else TypeScript fallback. */
export function fingerprintWithBestBackend(
  targetScope: string,
  hypothesisSummary: string,
  changeStrategy: string,
  repoRoot: string = process.cwd(),
): { fingerprint: string; backend: 'rust' | 'typescript-fallback' } {
  const bin = resolveRustBinaryPath(repoRoot);
  if (bin) {
    try {
      const raw = execFileSync(bin, ['fingerprint', targetScope, hypothesisSummary, changeStrategy], {
        encoding: 'utf8',
        timeout: 5000,
      });
      const parsed = JSON.parse(raw) as { fingerprint: string };
      return { fingerprint: parsed.fingerprint, backend: 'rust' };
    } catch {
      // fall through cleanly to TypeScript implementation
    }
  }
  return {
    fingerprint: computeExperimentFingerprint(targetScope, hypothesisSummary, changeStrategy),
    backend: 'typescript-fallback',
  };
}

/** Compute adaptive persistence decision via Rust engine when available, else TypeScript fallback. */
export function decidePersistenceWithBestBackend(
  state: PersistenceState,
  repoRoot: string = process.cwd(),
): PersistenceDecision & { backend: 'rust' | 'typescript-fallback' } {
  const bin = resolveRustBinaryPath(repoRoot);
  if (bin && !state.externalBlocker) {
    try {
      const raw = execFileSync(
        bin,
        [
          'decide',
          String(state.experimentsRun),
          String(state.maxExperiments),
          String(state.consecutiveFailures),
          String(state.openCriticalDefects),
          String(state.openHighDefects),
          String(state.openLowOrMediumDefects),
          String(state.evidenceStrength),
          String(state.expectedMarginalGain),
          String(state.regressionRisk),
          String(state.acceptanceCriteriaMet),
        ],
        { encoding: 'utf8', timeout: 5000 },
      );
      const parsed = JSON.parse(raw) as PersistenceDecision;
      return { ...parsed, stoppingReason: parsed.stoppingReason ?? undefined, backend: 'rust' };
    } catch {
      // fall through cleanly
    }
  }
  const fallback = new AdaptivePersistenceController().decide(state);
  return { ...fallback, backend: 'typescript-fallback' };
}

/** Bayesian log-odds confidence update via Python analytics engine when available, else TS fallback. */
export function updateConfidenceWithBestBackend(
  prior: number,
  likelihoodRatios: number[],
  repoRoot: string = process.cwd(),
): BayesianUpdateResult {
  const pyCmd = detectPythonCommand();
  const analyticsDir = path.join(repoRoot, 'backends', 'python-analytics');
  if (pyCmd && existsSync(path.join(analyticsDir, 'mad_scientist_analytics', 'cli.py'))) {
    try {
      const raw = execFileSync(
        pyCmd,
        ['-m', 'mad_scientist_analytics', 'bayesian', '--prior', String(prior), '--lr', ...likelihoodRatios.map(String)],
        {
          cwd: analyticsDir,
          encoding: 'utf8',
          timeout: 5000,
        },
      );
      const parsed = JSON.parse(raw) as Omit<BayesianUpdateResult, 'backend'>;
      return { ...parsed, backend: 'python' };
    } catch {
      // fall through cleanly
    }
  }

  // Pure TypeScript Bayesian log-odds fallback
  const p0 = Math.min(0.9999, Math.max(0.0001, prior));
  let logOdds = Math.log(p0 / (1 - p0));
  for (const lr of likelihoodRatios) {
    if (lr <= 0) throw new Error(`Likelihood ratio must be > 0, got ${lr}`);
    logOdds += Math.log(lr);
  }
  const posterior = Number(
    (logOdds >= 0 ? 1 / (1 + Math.exp(-logOdds)) : Math.exp(logOdds) / (1 + Math.exp(logOdds))).toFixed(4),
  );
  const calibrationTier =
    posterior <= 0.25
      ? 'speculative'
      : posterior <= 0.5
        ? 'plausible'
        : posterior <= 0.75
          ? 'strong_circumstantial'
          : posterior <= 0.9
            ? 'experimentally_supported'
            : 'independently_reproduced';

  return {
    prior: Number(prior.toFixed(4)),
    posterior,
    delta: Number((posterior - prior).toFixed(4)),
    evidenceCount: likelihoodRatios.length,
    calibrationTier,
    backend: 'typescript-fallback',
  };
}
