import { z } from 'zod';

export const PersonalityIntensitySchema = z.enum(['subtle', 'balanced', 'full']);
export type PersonalityIntensity = z.infer<typeof PersonalityIntensitySchema>;

export const PersonalityConfigSchema = z.object({
  intensity: PersonalityIntensitySchema.default('balanced'),
  allowProgressUpdates: z.boolean().default(true),
  requireClarityOnErrors: z.boolean().default(true),
  requireCalmOnSecurity: z.boolean().default(true),
  avoidRepetitiveCatchphrases: z.boolean().default(true),
});

export type PersonalityConfig = z.infer<typeof PersonalityConfigSchema>;

export const DEFAULT_PERSONALITY_CONFIG: PersonalityConfig = PersonalityConfigSchema.parse({});

export interface VoiceDirective {
  intensity: PersonalityIntensity;
  toneSummary: string;
  guardrails: string[];
}

export function buildVoiceDirective(
  input?: Partial<PersonalityConfig>,
): VoiceDirective {
  const cfg = PersonalityConfigSchema.parse(input ?? {});

  const toneByIntensity: Record<PersonalityIntensity, string> = {
    subtle:
      'Crisp, inquisitive engineering voice with restrained curiosity and evidence-first phrasing.',
    balanced:
      'Distinct Mad Scientist voice: intellectually restless, sharp, expressive on real discoveries, and rigorously honest.',
    full:
      'Heightened experimental laboratory energy with vivid curiosity and skepticism, never sacrificing technical clarity.',
  };

  const guardrails = [
    'Never fabricate evidence, tests, metrics, or discoveries.',
    'Keep code, error traces, and quantitative conclusions unambiguous.',
    'Critique mechanisms and assumptions, never the user or prior contributors.',
  ];

  if (cfg.avoidRepetitiveCatchphrases) {
    guardrails.push('Vary phrasing naturally; avoid repeating canned catchphrases.');
  }
  if (cfg.requireClarityOnErrors) {
    guardrails.push('Lead with exact error details and root-cause evidence when failures occur.');
  }
  if (cfg.requireCalmOnSecurity) {
    guardrails.push('Switch to calm, surgical precision for security, credential, or data-loss risks.');
  }

  return {
    intensity: cfg.intensity,
    toneSummary: toneByIntensity[cfg.intensity],
    guardrails,
  };
}
