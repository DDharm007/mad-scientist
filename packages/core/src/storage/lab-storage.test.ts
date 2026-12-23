import { mkdtempSync, rmSync, appendFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, afterEach } from 'vitest';
import { FileLabStorage } from './lab-storage.js';
import { InMemoryLabStorage } from './memory-fallback.js';
import {
  buildDiscoveryReportData,
  renderDiscoveryReportMarkdown,
} from '../reporting/report-generator.js';

describe('LabStorage and reporting', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      rmSync(tempDirs.pop()!, { recursive: true, force: true });
    }
  });

  it('persists records, redacts secrets, survives corrupt JSONL lines, and generates reports', () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'mad-sci-store-'));
    tempDirs.push(dir);
    const storage = new FileLabStorage(dir);
    storage.init({ projectName: 'test-lab' });
    expect(storage.isInitialized()).toBe(true);

    const now = new Date().toISOString();
    storage.appendHypothesis({
      id: 'HYP-001',
      title: 'Test redaction',
      statement: 'Secrets must not persist to JSONL',
      falsifiablePrediction: 'Redactor scrubs API keys before write',
      status: 'supported',
      confidence: 0.9,
      evidence: [],
      linkedExperiments: ['EXP-001'],
      createdAt: now,
      updatedAt: now,
    });

    storage.appendExperiment({
      id: 'EXP-001',
      title: 'Secret leak probe',
      problem: 'Prevent secret leaks',
      hypothesisId: 'HYP-001',
      hypothesis: 'Redactor masks tokens',
      proposedChange: 'Append fake key string',
      reversibility: 'Temp dir deleted',
      expectedOutcome: 'Stored JSONL omits key value',
      actualOutcome: 'Stored token sk-TESTFAKEKEY12345678901234567890 redacted',
      evidence: ['Checked JSONL output'],
      conclusion: 'confirmed',
      status: 'evaluated',
      tags: ['security'],
      createdAt: now,
      updatedAt: now,
    });

    // Inject corrupt line
    appendFileSync(path.join(dir, '.mad-scientist', 'experiments.jsonl'), '{broken json\n', 'utf8');

    const expRead = storage.readExperiments();
    expect(expRead.records).toHaveLength(1);
    expect(expRead.corruptedLines).toEqual([2]);
    expect(expRead.records[0]!.actualOutcome).not.toContain('sk-TESTFAKEKEY12345678901234567890');
    expect(expRead.records[0]!.actualOutcome).toContain('[REDACTED_API_KEY]');

    const data = buildDiscoveryReportData(storage, now);
    expect(data.totals.corruptedRecords).toBe(1);
    const md = renderDiscoveryReportMarkdown(data);
    expect(md).toContain('# Discovery Report — test-lab');
    expect(md).toContain('EXP-001');
    expect(md).toContain('HYP-001');
  });

  it('supports session-only InMemoryLabStorage with identical interface', () => {
    const mem = new InMemoryLabStorage();
    mem.init({ projectName: 'ephemeral' });
    expect(mem.mode).toBe('memory');
    expect(mem.isInitialized()).toBe(true);
    mem.appendJournal('password="supersecretvalue123"');
    expect(mem.readJournal()).not.toContain('supersecretvalue123');
    expect(mem.readJournal()).toContain('[REDACTED]');
  });
});
