import { z } from 'zod';

export const EvidenceKindSchema = z.enum([
  'automated_test',
  'build_and_typecheck',
  'runtime_observation',
  'measured_benchmark',
  'static_validation',
  'manual_trace',
]);
export type EvidenceKind = z.infer<typeof EvidenceKindSchema>;

export const VerificationCheckSchema = z.object({
  id: z.string().regex(/^VER-\d{3,}$/),
  criterion: z.string().min(3),
  evidenceKind: EvidenceKindSchema,
  commandOrMethod: z.string().min(2),
  observedResult: z.string().min(2),
  passed: z.boolean(),
  reproducibleRunCount: z.number().int().min(1).default(1),
  verifiedAt: z.string().datetime(),
});
export type VerificationCheck = z.infer<typeof VerificationCheckSchema>;

export const DiscoveryCategorySchema = z.enum([
  'finding',
  'architectural_decision',
  'limitation',
  'unresolved_issue',
  'failed_approach',
]);
export type DiscoveryCategory = z.infer<typeof DiscoveryCategorySchema>;

export const DiscoveryRecordSchema = z.object({
  id: z.string().regex(/^DISC-\d{3,}$/),
  category: DiscoveryCategorySchema,
  title: z.string().min(3),
  summary: z.string().min(5),
  evidence: z.string().min(2),
  recordedAt: z.string().datetime(),
});
export type DiscoveryRecord = z.infer<typeof DiscoveryRecordSchema>;

export const ActivityEventSchema = z.object({
  timestamp: z.string().datetime(),
  actor: z.enum(['cli', 'agent', 'user', 'test']),
  eventType: z.string().min(2),
  summary: z.string().min(2),
  refId: z.string().optional(),
});
export type ActivityEvent = z.infer<typeof ActivityEventSchema>;
