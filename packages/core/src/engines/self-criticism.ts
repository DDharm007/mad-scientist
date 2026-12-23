import {
  CritiqueReportSchema,
  type CritiqueFinding,
  type CritiqueReport,
  type CritiqueSeverity,
} from '../schemas/critique.js';

const SEVERITY_WEIGHTS: Record<CritiqueSeverity, number> = {
  low: 1,
  medium: 3,
  high: 7,
  critical: 15,
};

export interface CritiqueEvaluation {
  blockingFindings: CritiqueFinding[];
  openCounts: Record<CritiqueSeverity, number>;
  riskScore: number;
  gateStatus: 'ready' | 'needs_fixes' | 'blocked';
}

export class CritiqueEvaluator {
  static evaluate(reportInput: CritiqueReport): CritiqueEvaluation {
    const report = CritiqueReportSchema.parse(reportInput);
    const openCounts: Record<CritiqueSeverity, number> = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    };

    const blockingFindings: CritiqueFinding[] = [];
    let riskScore = 0;

    for (const finding of report.findings) {
      if (finding.resolved) continue;
      openCounts[finding.severity] += 1;
      riskScore += SEVERITY_WEIGHTS[finding.severity];
      if (finding.severity === 'critical' || finding.severity === 'high') {
        blockingFindings.push(finding);
      }
    }

    let gateStatus: CritiqueEvaluation['gateStatus'] = 'ready';
    if (openCounts.critical > 0) {
      gateStatus = 'blocked';
    } else if (openCounts.high > 0) {
      gateStatus = 'needs_fixes';
    }

    return {
      blockingFindings,
      openCounts,
      riskScore,
      gateStatus,
    };
  }
}
