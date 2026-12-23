import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PERSONALITY_CONFIG,
  PersonalityConfigSchema,
  buildVoiceDirective,
} from './personality.js';

describe('Personality engine schema', () => {
  it('provides balanced default configuration', () => {
    expect(DEFAULT_PERSONALITY_CONFIG.intensity).toBe('balanced');
    expect(DEFAULT_PERSONALITY_CONFIG.requireCalmOnSecurity).toBe(true);
  });

  it('rejects invalid intensity levels', () => {
    expect(() => PersonalityConfigSchema.parse({ intensity: 'cartoon' })).toThrow();
  });

  it('builds guardrails aligned with configured safety flags', () => {
    const directive = buildVoiceDirective({ intensity: 'full', requireCalmOnSecurity: true });
    expect(directive.intensity).toBe('full');
    expect(directive.guardrails.some((g) => g.includes('security'))).toBe(true);
    expect(directive.guardrails.some((g) => g.includes('fabricate'))).toBe(true);
  });
});
