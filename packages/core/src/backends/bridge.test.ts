import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { computeExperimentFingerprint } from '../engines/failure-intelligence.js';
import {
  decidePersistenceWithBestBackend,
  detectOptionalBackends,
  fingerprintWithBestBackend,
  updateConfidenceWithBestBackend,
} from './bridge.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..', '..', '..', '..');

describe('Polyglot optional backend bridge (Rust + Python + TS fallback)', () => {
  it('matches TypeScript SHA-256 fingerprint identically via Rust or fallback', () => {
    const expected = computeExperimentFingerprint('packages/core', 'Fix race', 'Add mutex');
    const result = fingerprintWithBestBackend('packages/core', 'Fix race', 'Add mutex', REPO_ROOT);
    expect(result.fingerprint).toBe(expected);
  });

  it('produces identical adaptive persistence decisions across backends', () => {
    const caps = detectOptionalBackends(REPO_ROOT);
    const res = decidePersistenceWithBestBackend(
      {
        complexity: 'moderate',
        experimentsRun: 3,
        maxExperiments: 8,
        consecutiveFailures: 0,
        openCriticalDefects: 0,
        openHighDefects: 0,
        openLowOrMediumDefects: 0,
        evidenceStrength: 0.9,
        expectedMarginalGain: 0.1,
        regressionRisk: 0.1,
        acceptanceCriteriaMet: true,
      },
      REPO_ROOT,
    );
    expect(res.action).toBe('stop');
    expect(res.stoppingReason).toBe('verified_complete');
    if (caps.rustAvailable) {
      expect(res.backend).toBe('rust');
    }
  });

  it('updates Bayesian hypothesis confidence via Python or TS fallback', () => {
    const res = updateConfidenceWithBestBackend(0.4, [3.0, 2.0], REPO_ROOT);
    expect(res.posterior).toBeGreaterThan(0.75);
    expect(res.delta).toBeGreaterThan(0);
    expect(res.evidenceCount).toBe(2);
  });

  it('falls back gracefully to TypeScript when backends directory does not exist', () => {
    const fp = fingerprintWithBestBackend('scope', 'hyp', 'change', path.join(REPO_ROOT, '__no_such_root__'));
    expect(fp.backend).toBe('typescript-fallback');
    const bay = updateConfidenceWithBestBackend(0.5, [2.0], path.join(REPO_ROOT, '__no_such_root__'));
    expect(bay.backend).toBe('typescript-fallback');
    expect(bay.posterior).toBeCloseTo(0.6667, 3);
  });
});
