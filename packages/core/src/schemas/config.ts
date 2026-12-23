import { z } from 'zod';
import { PersonalityConfigSchema } from './personality.js';

export const LabConfigSchema = z.object({
  version: z.literal('1').default('1'),
  projectName: z.string().min(1).default('unnamed-project'),
  personality: PersonalityConfigSchema.prefault({}),
  persistence: z
    .object({
      defaultMaxExperiments: z.number().int().min(1).max(100).default(12),
      maxConsecutiveFailuresBeforePivot: z.number().int().min(1).max(10).default(2),
    })
    .prefault({}),
  security: z
    .object({
      redactSecrets: z.boolean().default(true),
      enforceWorkspaceBoundary: z.boolean().default(true),
      blockDestructiveCommands: z.boolean().default(true),
    })
    .prefault({}),
});

export type LabConfig = z.infer<typeof LabConfigSchema>;

export const DEFAULT_LAB_CONFIG: LabConfig = LabConfigSchema.parse({});
