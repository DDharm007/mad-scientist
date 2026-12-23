import { z } from 'zod';

export const InvestigationDepthSchema = z.enum(['tiny', 'moderate', 'complex']);
export type InvestigationDepth = z.infer<typeof InvestigationDepthSchema>;

export const UnknownPrioritySchema = z.enum(['low', 'medium', 'high', 'critical']);
export type UnknownPriority = z.infer<typeof UnknownPrioritySchema>;

export const UnknownItemSchema = z.object({
  id: z.string().regex(/^UNK-\d{3,}$/),
  question: z.string().min(3),
  priority: UnknownPrioritySchema,
  resolved: z.boolean().default(false),
  resolutionEvidence: z.string().optional(),
});

export type UnknownItem = z.infer<typeof UnknownItemSchema>;

export const InvestigationBriefSchema = z.object({
  id: z.string().regex(/^INV-\d{3,}$/),
  objective: z.string().min(3),
  depth: InvestigationDepthSchema.default('moderate'),
  observedFacts: z.array(z.string().min(1)).default([]),
  affectedBoundaries: z.array(z.string().min(1)).default([]),
  assumptionsToChallenge: z.array(z.string().min(1)).default([]),
  unknowns: z.array(UnknownItemSchema).default([]),
  baseline: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type InvestigationBrief = z.infer<typeof InvestigationBriefSchema>;
