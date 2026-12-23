import { describe, expect, it } from 'vitest';
import { HypothesisTracker } from './hypothesis.js';

describe('HypothesisTracker', () => {
  it('tracks lifecycle transitions, evidence, and confidence bounds', () => {
    const tracker = new HypothesisTracker();
    const hyp = tracker.propose({
      title: 'Race condition in token refresh',
      statement: 'Concurrent requests invalidate the shared refresh token.',
      falsifiablePrediction: 'Adding a single-flight lock removes 401 spikes under 10x concurrency.',
      confidence: 0.45,
    });
    expect(hyp.id).toBe('HYP-001');
    expect(hyp.status).toBe('proposed');

    tracker.transition(hyp.id, 'active');
    tracker.addEvidence(
      hyp.id,
      {
        kind: 'supporting',
        summary: 'Zero 401s across 50 parallel test calls with mutex',
        source: 'vitest auth-race.test.ts',
      },
      0.8,
    );
    tracker.linkExperiment(hyp.id, 'EXP-001');
    tracker.transition(hyp.id, 'supported', 'Confirmed under concurrent stress test');

    const final = tracker.get(hyp.id)!;
    expect(final.status).toBe('supported');
    expect(final.confidence).toBe(1);
    expect(final.linkedExperiments).toEqual(['EXP-001']);
    expect(tracker.summarizeByStatus().supported).toBe(1);
  });

  it('prevents invalid transitions from refuted state', () => {
    const tracker = new HypothesisTracker();
    const hyp = tracker.propose({
      title: 'CSS z-index bug',
      statement: 'Modal sits behind navbar due to z-index.',
      falsifiablePrediction: 'Raising z-index above 999 restores clickability.',
    });
    tracker.transition(hyp.id, 'active');
    tracker.transition(hyp.id, 'refuted', 'Navbar has pointer-events overlay on portal root');
    expect(() => tracker.transition(hyp.id, 'supported')).toThrow(/Invalid hypothesis transition/);
  });
});
