import type { LabStorage } from '../storage/lab-storage.js';
import { redactSecrets } from '../security/secret-redactor.js';

export interface DiscoveryReportData {
  generatedAt: string;
  projectName: string;
  storageMode: 'persistent' | 'memory';
  totals: {
    hypotheses: number;
    experiments: number;
    confirmedExperiments: number;
    refutedExperiments: number;
    discoveries: number;
    activityEvents: number;
    corruptedRecords: number;
  };
  hypotheses: ReturnType<LabStorage['readHypotheses']>['records'];
  experiments: ReturnType<LabStorage['readExperiments']>['records'];
  discoveries: ReturnType<LabStorage['readDiscoveries']>['records'];
  recentActivity: ReturnType<LabStorage['readActivity']>['records'];
}

export function buildDiscoveryReportData(
  storage: LabStorage,
  generatedAt: string = new Date().toISOString(),
): DiscoveryReportData {
  const config = storage.getConfig();
  const hyp = storage.readHypotheses();
  const exp = storage.readExperiments();
  const disc = storage.readDiscoveries();
  const act = storage.readActivity();

  return {
    generatedAt,
    projectName: config.projectName,
    storageMode: storage.mode,
    totals: {
      hypotheses: hyp.records.length,
      experiments: exp.records.length,
      confirmedExperiments: exp.records.filter((e) => e.conclusion === 'confirmed').length,
      refutedExperiments: exp.records.filter((e) => e.conclusion === 'refuted').length,
      discoveries: disc.records.length,
      activityEvents: act.records.length,
      corruptedRecords:
        hyp.corruptedLines.length +
        exp.corruptedLines.length +
        disc.corruptedLines.length +
        act.corruptedLines.length,
    },
    hypotheses: hyp.records,
    experiments: exp.records,
    discoveries: disc.records,
    recentActivity: act.records.slice(-20),
  };
}

export function renderDiscoveryReportMarkdown(data: DiscoveryReportData): string {
  const lines: string[] = [
    `# Discovery Report — ${data.projectName}`,
    '',
    `- **Generated:** \`${data.generatedAt}\``,
    `- **Storage Mode:** \`${data.storageMode}\``,
    `- **Hypotheses:** ${data.totals.hypotheses}`,
    `- **Experiments:** ${data.totals.experiments} (${data.totals.confirmedExperiments} confirmed, ${data.totals.refutedExperiments} refuted)`,
    `- **Discoveries:** ${data.totals.discoveries}`,
    `- **Recorded Activity Events:** ${data.totals.activityEvents}`,
    '',
    '> This report reflects only actual recorded laboratory artifacts — never inferred or hidden model reasoning.',
    '',
  ];

  if (data.totals.corruptedRecords > 0) {
    lines.push(
      `> **Warning:** ${data.totals.corruptedRecords} corrupted JSONL line(s) were skipped during loading.`,
      '',
    );
  }

  lines.push('## Discoveries & Decisions', '');
  if (data.discoveries.length === 0) {
    lines.push('_No discoveries recorded yet._', '');
  } else {
    for (const d of data.discoveries) {
      lines.push(`- **${d.id}** (\`${d.category}\`) — **${d.title}**: ${d.summary} *(Evidence: ${d.evidence})*`);
    }
    lines.push('');
  }

  lines.push('## Hypotheses', '');
  if (data.hypotheses.length === 0) {
    lines.push('_No hypotheses recorded yet._', '');
  } else {
    lines.push('| ID | Title | Status | Confidence |', '| :--- | :--- | :--- | :---: |');
    for (const h of data.hypotheses) {
      lines.push(`| \`${h.id}\` | ${h.title.replace(/\|/g, '\\|')} | \`${h.status}\` | ${h.confidence.toFixed(2)} |`);
    }
    lines.push('');
  }

  lines.push('## Experiments', '');
  if (data.experiments.length === 0) {
    lines.push('_No experiments recorded yet._', '');
  } else {
    lines.push('| ID | Title | Status | Conclusion | Evidence Count |', '| :--- | :--- | :--- | :--- | :---: |');
    for (const e of data.experiments) {
      lines.push(
        `| \`${e.id}\` | ${e.title.replace(/\|/g, '\\|')} | \`${e.status}\` | \`${e.conclusion ?? 'pending'}\` | ${e.evidence.length} |`,
      );
    }
    lines.push('');
  }

  return redactSecrets(lines.join('\n'));
}
