import { z } from 'zod';

export const FailureCategorySchema = z.enum([
  'assumption_error',
  'environment',
  'design_flaw',
  'edge_case',
  'regression',
  'integration',
  'performance',
  'security',
  'tooling',
]);
export type FailureCategory = z.infer<typeof FailureCategorySchema>;

export const FailureRecordSchema = z.object({
  id: z.string().regex(/^FAIL-\d{3,}$/),
  experimentId: z.string().regex(/^EXP-\d{3,}$/).optional(),
  category: FailureCategorySchema,
  symptom: z.string().min(3),
  targetScope: z.string().min(1),
  hypothesisSummary: z.string().min(3),
  changeStrategy: z.string().min(3),
  rootCause: z.string().optional(),
  fingerprint: z.string().min(8),
  recordedAt: z.string().datetime(),
});

export type FailureRecord = z.infer<typeof FailureRecordSchema>;
