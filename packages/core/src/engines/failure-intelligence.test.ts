import { describe, expect, it } from 'vitest';
import { FailureAnalyzer } from './failure-intelligence.js';

describe('FailureAnalyzer', () => {
  it('detects duplicate experiment signatures and recommends pivoting', () => {
    const analyzer = new FailureAnalyzer();
    analyzer.recordFailure({
      experimentId: 'EXP-001',
      category: 'assumption_error',
      symptom: 'DTS missing module @mad-scientist/core',
      targetScope: 'packages/adapters',
      hypothesisSummary: 'Rename import extension',
      changeStrategy: 'Switch .js to .ts',
    });

    const dup = analyzer.checkBeforeAttempt({
      targetScope: '  PACKAGES/ADAPTERS ',
      hypothesisSummary: 'rename import extension',
      changeStrategy: 'switch  .js to .ts',
    });
    expect(dup.isDuplicate).toBe(true);
    expect(dup.pivotRequired).toBe(true);
    expect(dup.previousMatch?.id).toBe('FAIL-001');

    const fresh = analyzer.checkBeforeAttempt({
      targetScope: 'package.json',
      hypothesisSummary: 'Topological build order',
      changeStrategy: 'Build core before adapters',
    });
    expect(fresh.isDuplicate).toBe(false);
    expect(fresh.pivotRequired).toBe(false);
  });

  it('requires pivot after two prior failures with same symptom', () => {
    const analyzer = new FailureAnalyzer();
    analyzer.recordFailure({
      category: 'edge_case',
      symptom: 'NaN total price',
      targetScope: 'booking-calc',
      hypothesisSummary: 'Missing parse',
      changeStrategy: 'Add Number() cast',
    });
    analyzer.recordFailure({
      category: 'edge_case',
      symptom: 'NaN total price',
      targetScope: 'booking-calc',
      hypothesisSummary: 'Empty date string',
      changeStrategy: 'Add fallback 0',
    });
    const check = analyzer.checkBeforeAttempt({
      targetScope: 'date-picker',
      hypothesisSummary: 'Invalid range ordering',
      changeStrategy: 'Validate checkout > checkin',
      symptom: 'NaN total price',
      category: 'edge_case',
    });
    expect(check.isDuplicate).toBe(false);
    expect(check.pivotRequired).toBe(true);
    expect(check.similarSymptomCount).toBe(2);
  });
});
