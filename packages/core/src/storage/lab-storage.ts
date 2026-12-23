import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DEFAULT_LAB_CONFIG, LabConfigSchema, type LabConfig } from '../schemas/config.js';
import { ExperimentRecordSchema, type ExperimentRecord } from '../schemas/experiment.js';
import { HypothesisRecordSchema, type HypothesisRecord } from '../schemas/hypothesis.js';
import {
  ActivityEventSchema,
  DiscoveryRecordSchema,
  type ActivityEvent,
  type DiscoveryRecord,
} from '../schemas/verification.js';
import { resolveWithinRoot } from '../security/path-guard.js';
import { assertFileReadSize } from '../security/resource-limits.js';
import { redactSecrets } from '../security/secret-redactor.js';
import { JsonlStore, type JsonlReadResult } from './jsonl-store.js';

export const LAB_DIR_NAME = '.mad-scientist';

export interface LabStorage {
  readonly mode: 'persistent' | 'memory';
  readonly labDir: string;
  isInitialized(): boolean;
  init(options?: { projectName?: string; force?: boolean }): LabConfig;
  getConfig(): LabConfig;
  saveConfig(config: LabConfig): LabConfig;
  appendExperiment(record: ExperimentRecord): ExperimentRecord;
  readExperiments(): JsonlReadResult<ExperimentRecord>;
  appendHypothesis(record: HypothesisRecord): HypothesisRecord;
  readHypotheses(): JsonlReadResult<HypothesisRecord>;
  appendDiscovery(record: DiscoveryRecord): DiscoveryRecord;
  readDiscoveries(): JsonlReadResult<DiscoveryRecord>;
  appendActivity(event: ActivityEvent): ActivityEvent;
  readActivity(): JsonlReadResult<ActivityEvent>;
  readJournal(): string;
  appendJournal(entry: string): void;
}

export class FileLabStorage implements LabStorage {
  public readonly mode = 'persistent' as const;
  public readonly labDir: string;
  private readonly configPath: string;
  private readonly journalPath: string;
  private readonly experiments: JsonlStore<ExperimentRecord>;
  private readonly hypotheses: JsonlStore<HypothesisRecord>;
  private readonly discoveries: JsonlStore<DiscoveryRecord>;
  private readonly activity: JsonlStore<ActivityEvent>;

  constructor(private readonly projectRoot: string) {
    this.labDir = resolveWithinRoot(projectRoot, LAB_DIR_NAME);
    this.configPath = path.join(this.labDir, 'config.json');
    this.journalPath = path.join(this.labDir, 'journal.md');

    const redact = true;
    this.experiments = new JsonlStore(
      path.join(this.labDir, 'experiments.jsonl'),
      ExperimentRecordSchema,
      redact,
    );
    this.hypotheses = new JsonlStore(
      path.join(this.labDir, 'hypotheses.jsonl'),
      HypothesisRecordSchema,
      redact,
    );
    this.discoveries = new JsonlStore(
      path.join(this.labDir, 'discoveries.jsonl'),
      DiscoveryRecordSchema,
      redact,
    );
    this.activity = new JsonlStore(
      path.join(this.labDir, 'activity.jsonl'),
      ActivityEventSchema,
      redact,
    );
  }

  isInitialized(): boolean {
    return existsSync(this.configPath);
  }

  init(options?: { projectName?: string; force?: boolean }): LabConfig {
    if (!existsSync(this.labDir)) {
      mkdirSync(this.labDir, { recursive: true });
    }
    const config = LabConfigSchema.parse({
      ...DEFAULT_LAB_CONFIG,
      projectName: options?.projectName ?? path.basename(path.resolve(this.projectRoot)),
    });

    if (!existsSync(this.configPath) || options?.force) {
      writeFileSync(this.configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
    }

    this.experiments.ensureExists();
    this.hypotheses.ensureExists();
    this.discoveries.ensureExists();
    this.activity.ensureExists();

    if (!existsSync(this.journalPath) || options?.force) {
      const header = [
        `# Scientific Research Journal — ${config.projectName}`,
        '',
        '> Managed by Mad Scientist local storage (`.mad-scientist/`).',
        '> Records reflect actual experiments, hypotheses, and observed evidence.',
        '',
      ].join('\n');
      writeFileSync(this.journalPath, header, 'utf8');
    }

    return this.getConfig();
  }

  getConfig(): LabConfig {
    if (!existsSync(this.configPath)) {
      return LabConfigSchema.parse({
        ...DEFAULT_LAB_CONFIG,
        projectName: path.basename(path.resolve(this.projectRoot)),
      });
    }
    const raw = JSON.parse(readFileSync(this.configPath, 'utf8'));
    return LabConfigSchema.parse(raw);
  }

  saveConfig(config: LabConfig): LabConfig {
    if (!existsSync(this.labDir)) {
      mkdirSync(this.labDir, { recursive: true });
    }
    const parsed = LabConfigSchema.parse(config);
    writeFileSync(this.configPath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
    return parsed;
  }

  appendExperiment(record: ExperimentRecord): ExperimentRecord {
    return this.experiments.append(record);
  }

  readExperiments(): JsonlReadResult<ExperimentRecord> {
    return this.experiments.readAll();
  }

  appendHypothesis(record: HypothesisRecord): HypothesisRecord {
    return this.hypotheses.append(record);
  }

  readHypotheses(): JsonlReadResult<HypothesisRecord> {
    return this.hypotheses.readAll();
  }

  appendDiscovery(record: DiscoveryRecord): DiscoveryRecord {
    return this.discoveries.append(record);
  }

  readDiscoveries(): JsonlReadResult<DiscoveryRecord> {
    return this.discoveries.readAll();
  }

  appendActivity(event: ActivityEvent): ActivityEvent {
    return this.activity.append(event);
  }

  readActivity(): JsonlReadResult<ActivityEvent> {
    return this.activity.readAll();
  }

  readJournal(): string {
    if (!existsSync(this.journalPath)) {
      return '';
    }
    const stats = statSync(this.journalPath);
    assertFileReadSize(stats.size, 2 * 1024 * 1024);
    return readFileSync(this.journalPath, 'utf8');
  }

  appendJournal(entry: string): void {
    const safe = redactSecrets(entry);
    const existing = this.readJournal();
    if (!existsSync(this.labDir)) {
      mkdirSync(this.labDir, { recursive: true });
    }
    const prefix = existing && !existing.endsWith('\n') ? '\n' : '';
    writeFileSync(this.journalPath, `${existing}${prefix}${safe}\n`, 'utf8');
  }
}
