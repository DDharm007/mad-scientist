import { describe, expect, it } from 'vitest';
import { VerificationEngine } from './verification.js';

describe('VerificationEngine', () => {
  it('scores automated verification strongly enough for sign-off', () => {
    const engine = new VerificationEngine();
    engine.recordCheck({
      criterion: 'Unit tests pass',
      evidenceKind: 'automated_test',
      commandOrMethod: 'vitest run',
      observedResult: '20 passed, 0 failed',
      passed: true,
      reproducibleRunCount: 2,
    });
    engine.recordCheck({
      criterion: 'Production build passes',
      evidenceKind: 'build_and_typecheck',
      commandOrMethod: 'npm run build && npm run typecheck',
      observedResult: 'Exit 0',
      passed: true,
      reproducibleRunCount: 2,
    });
    const summary = engine.summarize();
    expect(summary.allPassed).toBe(true);
    expect(summary.strongEnoughForSignOff).toBe(true);
    expect(summary.reproducibleChecks).toBe(2);
    expect(summary.evidenceStrength).toBeGreaterThanOrEqual(0.9);
  });

  it('refuses sign-off when only manual trace exists', () => {
    const engine = new VerificationEngine();
    engine.recordCheck({
      criterion: 'Logic looks right',
      evidenceKind: 'manual_trace',
      commandOrMethod: 'read code',
      observedResult: 'No obvious bugs',
      passed: true,
      reproducibleRunCount: 1,
    });
    const summary = engine.summarize();
    expect(summary.strongEnoughForSignOff).toBe(false);
    expect(summary.warnings.some((w) => w.includes('manual'))).toBe(true);
  });
});
