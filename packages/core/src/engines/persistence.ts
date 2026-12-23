import {
  PersistenceStateSchema,
  type PersistenceDecision,
  type PersistenceState,
  type TaskComplexity,
} from '../schemas/persistence.js';

export const DEFAULT_MAX_EXPERIMENTS_BY_COMPLEXITY: Record<TaskComplexity, number> = {
  tiny: 3,
  moderate: 8,
  complex: 16,
  research: 24,
};

export class AdaptivePersistenceController {
  decide(stateInput: PersistenceState): PersistenceDecision {
    const state = PersistenceStateSchema.parse(stateInput);
    const remainingBudget = Math.max(0, state.maxExperiments - state.experimentsRun);

    if (state.externalBlocker && state.externalBlocker.trim().length > 0) {
      return {
        action: 'stop',
        stoppingReason: 'blocked_external',
        remainingBudget,
        rationale: `External blocker encountered: ${state.externalBlocker}`,
      };
    }

    if (remainingBudget === 0) {
      return {
        action: 'stop',
        stoppingReason: 'budget_exhausted',
        remainingBudget: 0,
        rationale: `Experiment budget exhausted (${state.experimentsRun}/${state.maxExperiments}). Stop and escalate with current evidence.`,
      };
    }

    const hasBlockingDefects = state.openCriticalDefects > 0 || state.openHighDefects > 0;

    if (!hasBlockingDefects && state.acceptanceCriteriaMet && state.evidenceStrength >= 0.75) {
      if (state.openLowOrMediumDefects === 0 || state.expectedMarginalGain < 0.25) {
        return {
          action: 'stop',
          stoppingReason: state.openLowOrMediumDefects === 0 ? 'verified_complete' : 'diminishing_returns',
          remainingBudget,
          rationale:
            state.openLowOrMediumDefects === 0
              ? 'All acceptance criteria verified with strong evidence and zero blocking defects.'
              : 'Acceptance criteria verified; remaining minor items offer low marginal gain.',
        };
      }
    }

    if (state.regressionRisk >= 0.8 && !hasBlockingDefects) {
      return {
        action: 'stop',
        stoppingReason: 'high_regression_risk',
        remainingBudget,
        rationale: `Regression risk (${state.regressionRisk}) exceeds safe threshold for non-blocking changes.`,
      };
    }

    if (state.consecutiveFailures >= 2) {
      return {
        action: 'pivot',
        remainingBudget,
        rationale: `${state.consecutiveFailures} consecutive failures detected. Re-investigate and formulate alternative hypotheses before patching again.`,
      };
    }

    if (!hasBlockingDefects && state.acceptanceCriteriaMet && state.evidenceStrength < 0.75) {
      return {
        action: 'verify',
        remainingBudget,
        rationale: `No blocking defects remain, but evidence strength (${state.evidenceStrength}) is below 0.75. Execute verification and reproduction checks.`,
      };
    }

    if (!hasBlockingDefects && state.expectedMarginalGain < 0.2) {
      return {
        action: 'stop',
        stoppingReason: 'diminishing_returns',
        remainingBudget,
        rationale: `Expected marginal gain (${state.expectedMarginalGain}) does not justify another experiment cycle.`,
      };
    }

    return {
      action: 'continue',
      remainingBudget,
      rationale: hasBlockingDefects
        ? `Open blocking defects (${state.openCriticalDefects} critical, ${state.openHighDefects} high) justify another scoped experiment (${remainingBudget} left).`
        : `Meaningful improvement expected (gain=${state.expectedMarginalGain}); proceed within budget (${remainingBudget} left).`,
    };
  }
}
