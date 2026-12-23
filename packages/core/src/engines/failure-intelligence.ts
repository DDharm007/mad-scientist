import { createHash } from 'node:crypto';
import {
  FailureRecordSchema,
  type FailureCategory,
  type FailureRecord,
} from '../schemas/failure.js';

export interface AnalyzeFailureInput {
  experimentId?: string;
  category: FailureCategory;
  symptom: string;
  targetScope: string;
  hypothesisSummary: string;
  changeStrategy: string;
  rootCause?: string;
}

export interface RepetitionCheck {
  isDuplicate: boolean;
  previousMatch?: FailureRecord;
  similarSymptomCount: number;
  pivotRequired: boolean;
  recommendation: string;
}

export function computeExperimentFingerprint(
  targetScope: string,
  hypothesisSummary: string,
  changeStrategy: string,
): string {
  const normalized = [targetScope, hypothesisSummary, changeStrategy]
    .map((part) => part.trim().toLowerCase().replace(/\s+/g, ' '))
    .join('||');
  return createHash('sha256').update(normalized).digest('hex').slice(0, 16);
}

const PIVOT_GUIDANCE: Record<FailureCategory, string> = {
  assumption_error: 'Re-read the underlying source or official docs and list every unverified assumption.',
  environment: 'Inspect runtime versions, paths, env flags, and platform differences before retrying.',
  design_flaw: 'Stop local patching. Step back to architecture boundaries and test a simpler design.',
  edge_case: 'Isolate a minimal failing regression test covering the boundary input before fixing.',
  regression: 'Diff against the last green state to find hidden coupling; consider reverting first.',
  integration: 'Inspect serialization, ordering, and interface contracts at the boundary between modules.',
  performance: 'Capture baseline profile measurements before proposing another optimization.',
  security: 'Stop feature iteration and remediate the threat vector directly with adversarial tests.',
  tooling: 'Reproduce using a minimal isolated command to separate config bugs from code bugs.',
};

export class FailureAnalyzer {
  private counter = 0;
  private records: FailureRecord[] = [];

  recordFailure(input: AnalyzeFailureInput, now: string = new Date().toISOString()): FailureRecord {
    this.counter += 1;
    const id = `FAIL-${String(this.counter).padStart(3, '0')}`;
    const fingerprint = computeExperimentFingerprint(
      input.targetScope,
      input.hypothesisSummary,
      input.changeStrategy,
    );
    const record = FailureRecordSchema.parse({
      id,
      experimentId: input.experimentId,
      category: input.category,
      symptom: input.symptom,
      targetScope: input.targetScope,
      hypothesisSummary: input.hypothesisSummary,
      changeStrategy: input.changeStrategy,
      rootCause: input.rootCause,
      fingerprint,
      recordedAt: now,
    });
    this.records.push(record);
    return record;
  }

  checkBeforeAttempt(candidate: {
    targetScope: string;
    hypothesisSummary: string;
    changeStrategy: string;
    symptom?: string;
    category?: FailureCategory;
  }): RepetitionCheck {
    const fp = computeExperimentFingerprint(
      candidate.targetScope,
      candidate.hypothesisSummary,
      candidate.changeStrategy,
    );
    const match = this.records.find((r) => r.fingerprint === fp);
    const normalizedSymptom = candidate.symptom?.trim().toLowerCase();
    const similarSymptomCount = normalizedSymptom
      ? this.records.filter((r) => r.symptom.trim().toLowerCase() === normalizedSymptom).length
      : 0;

    if (match) {
      return {
        isDuplicate: true,
        previousMatch: match,
        similarSymptomCount,
        pivotRequired: true,
        recommendation: `Blocked duplicate attempt matching ${match.id}. Change hypothesis, instrumentation, or scope. ${PIVOT_GUIDANCE[match.category]}`,
      };
    }

    if (similarSymptomCount >= 2) {
      const cat = candidate.category ?? this.records[this.records.length - 1]?.category ?? 'assumption_error';
      return {
        isDuplicate: false,
        similarSymptomCount,
        pivotRequired: true,
        recommendation: `Repeated symptom (${similarSymptomCount} prior failures). Stop patching and generate two alternative hypotheses. ${PIVOT_GUIDANCE[cat]}`,
      };
    }

    return {
      isDuplicate: false,
      similarSymptomCount,
      pivotRequired: false,
      recommendation: 'Attempt introduces a new experiment signature; proceed with scoped observation.',
    };
  }

  listFailures(): FailureRecord[] {
    return [...this.records];
  }
}
