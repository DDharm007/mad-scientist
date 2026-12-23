import { describe, expect, it } from 'vitest';
import { CritiqueEvaluator } from './self-criticism.js';

describe('CritiqueEvaluator', () => {
  it('blocks on critical findings and computes weighted risk score', () => {
    const result = CritiqueEvaluator.evaluate({
      scope: 'auth-module',
      reviewerMode: 'self-adversarial',
      createdAt: new Date().toISOString(),
      verifiedStrengths: ['Uses constant-time token comparison'],
      findings: [
        {
          id: 'CRIT-001',
          dimension: 'security',
          severity: 'critical',
          evidence: 'auth.ts:88',
          weakness: 'Missing expiration check on session cookie',
          recommendation: 'Validate exp claim and reject expired sessions',
          resolved: false,
        },
        {
          id: 'CRIT-002',
          dimension: 'maintainability',
          severity: 'low',
          evidence: 'auth.ts:12',
          weakness: 'Magic number 3600 used twice',
          recommendation: 'Extract SESSION_TTL_SECONDS constant',
          resolved: false,
        },
        {
          id: 'CRIT-003',
          dimension: 'correctness',
          severity: 'high',
          evidence: 'auth.test.ts',
          weakness: 'Empty email accepted',
          recommendation: 'Add non-empty email schema check',
          resolved: true,
        },
      ],
    });
    expect(result.gateStatus).toBe('blocked');
    expect(result.blockingFindings).toHaveLength(1);
    expect(result.riskScore).toBe(16);
  });

  it('returns ready when only resolved or low findings remain', () => {
    const result = CritiqueEvaluator.evaluate({
      scope: 'cli-status',
      reviewerMode: 'automated-audit',
      createdAt: new Date().toISOString(),
      findings: [
        {
          id: 'CRIT-001',
          dimension: 'ui_ux',
          severity: 'medium',
          evidence: 'status.ts:40',
          weakness: 'Long ID wraps awkwardly at 60 cols',
          recommendation: 'Truncate display label past 40 chars',
          resolved: false,
        },
      ],
    });
    expect(result.gateStatus).toBe('ready');
    expect(result.blockingFindings).toHaveLength(0);
    expect(result.riskScore).toBe(3);
  });
});
