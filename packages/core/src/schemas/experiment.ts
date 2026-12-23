import { z } from 'zod';

export const ExperimentStatusSchema = z.enum([
  'designed',
  'running',
  'observed',
  'evaluated',
  'archived',
]);
export type ExperimentStatus = z.infer<typeof ExperimentStatusSchema>;

export const ExperimentConclusionSchema = z.enum([
  'confirmed',
  'refuted',
  'inconclusive',
  'partial',
]);
export type ExperimentConclusion = z.infer<typeof ExperimentConclusionSchema>;

export const ExperimentRecordSchema = z.object({
  id: z.string().regex(/^EXP-\d{3,}$/),
  title: z.string().min(3),
  problem: z.string().min(3),
  hypothesisId: z.string().regex(/^HYP-\d{3,}$/).optional(),
  hypothesis: z.string().min(3),
  proposedChange: z.string().min(3),
  reversibility: z.string().min(3).default('Scoped reversible edit or git revert'),
  expectedOutcome: z.string().min(3),
  actualOutcome: z.string().optional(),
  evidence: z.array(z.string().min(1)).default([]),
  conclusion: ExperimentConclusionSchema.optional(),
  status: ExperimentStatusSchema.default('designed'),
  tags: z.array(z.string().min(1)).default([]),
  nextAction: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type ExperimentRecord = z.infer<typeof ExperimentRecordSchema>;
