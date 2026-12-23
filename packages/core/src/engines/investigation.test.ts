import { describe, expect, it } from 'vitest';
import { InvestigationTracker } from './investigation.js';

describe('InvestigationTracker', () => {
  it('creates sequential briefs and manages unknowns', () => {
    const tracker = new InvestigationTracker();
    const brief = tracker.createBrief({
      objective: 'Find intermittent auth failure',
      depth: 'complex',
      observedFacts: ['401 appears on parallel refresh calls'],
    });
    expect(brief.id).toBe('INV-001');

    const withUnknown = tracker.addUnknown(
      brief.id,
      'Are refresh tokens rotated without locking?',
      'critical',
    );
    expect(withUnknown.unknowns).toHaveLength(1);
    expect(tracker.getHighPriorityUnresolved(brief.id)).toHaveLength(1);

    const unknownId = withUnknown.unknowns[0]!.id;
    tracker.resolveUnknown(brief.id, unknownId, 'Verified no mutex in auth/refresh.ts:44');
    expect(tracker.getHighPriorityUnresolved(brief.id)).toHaveLength(0);
  });

  it('rejects empty resolution evidence', () => {
    const tracker = new InvestigationTracker();
    const brief = tracker.createBrief({ objective: 'Check build script' });
    const updated = tracker.addUnknown(brief.id, 'Does clean remove dist?', 'low');
    expect(() =>
      tracker.resolveUnknown(brief.id, updated.unknowns[0]!.id, '   '),
    ).toThrow();
  });
});
