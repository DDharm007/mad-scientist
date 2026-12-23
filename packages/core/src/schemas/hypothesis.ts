import { z } from 'zod';

export const HypothesisStatusSchema = z.enum([
  'proposed',
  'active',
  'supported',
  'refuted',
  'superseded',
  'inconclusive',
]);
export type HypothesisStatus = z.infer<typeof HypothesisStatusSchema>;

export const EvidenceEntrySchema = z.object({
  kind: z.enum(['supporting', 'contradictory']),
  summary: z.string().min(1),
  source: z.string().min(1),
  recordedAt: z.string().datetime(),
});
export type EvidenceEntry = z.infer<typeof EvidenceEntrySchema>;

export const HypothesisRecordSchema = z.object({
  id: z.string().regex(/^HYP-\d{3,}$/),
  title: z.string().min(3),
  statement: z.string().min(5),
  falsifiablePrediction: z.string().min(5),
  status: HypothesisStatusSchema.default('proposed'),
  confidence: z.number().min(0).max(1).default(0.4),
  evidence: z.array(EvidenceEntrySchema).default([]),
  linkedExperiments: z.array(z.string().regex(/^EXP-\d{3,}$/)).default([]),
  resolutionNotes: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type HypothesisRecord = z.infer<typeof HypothesisRecordSchema>;
