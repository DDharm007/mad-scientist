import { describe, expect, it } from 'vitest';
import { AdaptivePersistenceController } from './persistence.js';

describe('AdaptivePersistenceController', () => {
  const controller = new AdaptivePersistenceController();

  it('stops with verified_complete when criteria met and evidence is strong', () => {
    const decision = controller.decide({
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
    });
    expect(decision.action).toBe('stop');
    expect(decision.stoppingReason).toBe('verified_complete');
  });

  it('pivots after two consecutive failures', () => {
    const decision = controller.decide({
      complexity: 'complex',
      experimentsRun: 3,
      maxExperiments: 16,
      consecutiveFailures: 2,
      openCriticalDefects: 0,
      openHighDefects: 1,
      evidenceStrength: 0.3,
      expectedMarginalGain: 0.7,
      regressionRisk: 0.2,
      acceptanceCriteriaMet: false,
    });
    expect(decision.action).toBe('pivot');
  });

  it('requests verification when criteria seem met but evidence is weak', () => {
    const decision = controller.decide({
      complexity: 'moderate',
      experimentsRun: 2,
      maxExperiments: 8,
      consecutiveFailures: 0,
      openCriticalDefects: 0,
      openHighDefects: 0,
      evidenceStrength: 0.45,
      expectedMarginalGain: 0.4,
      regressionRisk: 0.2,
      acceptanceCriteriaMet: true,
    });
    expect(decision.action).toBe('verify');
  });

  it('enforces hard budget exhaustion stop', () => {
    const decision = controller.decide({
      complexity: 'tiny',
      experimentsRun: 3,
      maxExperiments: 3,
      consecutiveFailures: 1,
      openCriticalDefects: 1,
      openHighDefects: 0,
      evidenceStrength: 0.2,
      expectedMarginalGain: 0.9,
      regressionRisk: 0.1,
      acceptanceCriteriaMet: false,
    });
    expect(decision.action).toBe('stop');
    expect(decision.stoppingReason).toBe('budget_exhausted');
    expect(decision.remainingBudget).toBe(0);
  });
});
