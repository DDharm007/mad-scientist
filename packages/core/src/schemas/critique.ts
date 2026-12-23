import { z } from 'zod';

export const CritiqueDimensionSchema = z.enum([
  'architecture',
  'code_quality',
  'correctness',
  'ui_ux',
  'security',
  'performance',
  'maintainability',
  'user_requirements',
]);
export type CritiqueDimension = z.infer<typeof CritiqueDimensionSchema>;

export const CritiqueSeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);
export type CritiqueSeverity = z.infer<typeof CritiqueSeveritySchema>;

export const CritiqueFindingSchema = z.object({
  id: z.string().regex(/^CRIT-\d{3,}$/),
  dimension: CritiqueDimensionSchema,
  severity: CritiqueSeveritySchema,
  evidence: z.string().min(3),
  weakness: z.string().min(5),
  recommendation: z.string().min(5),
  resolved: z.boolean().default(false),
});
export type CritiqueFinding = z.infer<typeof CritiqueFindingSchema>;

export const CritiqueReportSchema = z.object({
  scope: z.string().min(2),
  reviewerMode: z.enum(['self-adversarial', 'independent-subagent', 'automated-audit']),
  findings: z.array(CritiqueFindingSchema).default([]),
  verifiedStrengths: z.array(z.string().min(1)).default([]),
  createdAt: z.string().datetime(),
});
export type CritiqueReport = z.infer<typeof CritiqueReportSchema>;
