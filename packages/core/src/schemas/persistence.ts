import { z } from 'zod';

export const TaskComplexitySchema = z.enum(['tiny', 'moderate', 'complex', 'research']);
export type TaskComplexity = z.infer<typeof TaskComplexitySchema>;

export const StoppingReasonSchema = z.enum([
  'verified_complete',
  'diminishing_returns',
  'budget_exhausted',
  'blocked_external',
  'high_regression_risk',
]);
export type StoppingReason = z.infer<typeof StoppingReasonSchema>;

export const PersistenceActionSchema = z.enum(['continue', 'pivot', 'verify', 'stop']);
export type PersistenceAction = z.infer<typeof PersistenceActionSchema>;

export const PersistenceStateSchema = z.object({
  complexity: TaskComplexitySchema,
  experimentsRun: z.number().int().min(0),
  maxExperiments: z.number().int().min(1).max(100),
  consecutiveFailures: z.number().int().min(0),
  openCriticalDefects: z.number().int().min(0),
  openHighDefects: z.number().int().min(0),
  openLowOrMediumDefects: z.number().int().min(0).default(0),
  evidenceStrength: z.number().min(0).max(1),
  expectedMarginalGain: z.number().min(0).max(1),
  regressionRisk: z.number().min(0).max(1),
  externalBlocker: z.string().optional(),
  acceptanceCriteriaMet: z.boolean(),
});
export type PersistenceState = z.infer<typeof PersistenceStateSchema>;

export interface PersistenceDecision {
  action: PersistenceAction;
  stoppingReason?: StoppingReason;
  remainingBudget: number;
  rationale: string;
}
