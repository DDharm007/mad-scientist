import {
  VerificationCheckSchema,
  type EvidenceKind,
  type VerificationCheck,
} from '../schemas/verification.js';

const EVIDENCE_STRENGTH_SCORE: Record<EvidenceKind, number> = {
  automated_test: 1.0,
  build_and_typecheck: 0.9,
  runtime_observation: 0.85,
  measured_benchmark: 0.95,
  static_validation: 0.7,
  manual_trace: 0.35,
};

export interface VerificationSummary {
  total: number;
  passed: number;
  failed: number;
  evidenceStrength: number;
  reproducibleChecks: number;
  allPassed: boolean;
  strongEnoughForSignOff: boolean;
  warnings: string[];
}

export class VerificationEngine {
  private counter = 0;
  private checks: VerificationCheck[] = [];

  recordCheck(
    input: Omit<VerificationCheck, 'id' | 'verifiedAt'> & { id?: string },
    now: string = new Date().toISOString(),
  ): VerificationCheck {
    this.counter += 1;
    const id = input.id ?? `VER-${String(this.counter).padStart(3, '0')}`;
    const check = VerificationCheckSchema.parse({
      ...input,
      id,
      verifiedAt: now,
    });
    this.checks.push(check);
    return check;
  }

  summarize(): VerificationSummary {
    const total = this.checks.length;
    const passed = this.checks.filter((c) => c.passed).length;
    const failed = total - passed;
    const reproducibleChecks = this.checks.filter((c) => c.reproducibleRunCount >= 2).length;
    const warnings: string[] = [];

    if (total === 0) {
      return {
        total: 0,
        passed: 0,
        failed: 0,
        evidenceStrength: 0,
        reproducibleChecks: 0,
        allPassed: false,
        strongEnoughForSignOff: false,
        warnings: ['No verification checks have been recorded yet.'],
      };
    }

    const avgStrength =
      this.checks.reduce((acc, c) => acc + (c.passed ? EVIDENCE_STRENGTH_SCORE[c.evidenceKind] : 0), 0) /
      total;

    const onlyManual = this.checks.every((c) => c.evidenceKind === 'manual_trace');
    if (onlyManual) {
      warnings.push('Only manual code traces were recorded; add automated or runtime verification.');
    }
    if (failed > 0) {
      warnings.push(`${failed} verification check(s) failed.`);
    }

    return {
      total,
      passed,
      failed,
      evidenceStrength: Number(avgStrength.toFixed(3)),
      reproducibleChecks,
      allPassed: failed === 0,
      strongEnoughForSignOff: failed === 0 && !onlyManual && avgStrength >= 0.7,
      warnings,
    };
  }

  listChecks(): VerificationCheck[] {
    return [...this.checks];
  }
}
