import { DEFAULT_LAB_CONFIG, LabConfigSchema, type LabConfig } from '../schemas/config.js';
import { ExperimentRecordSchema, type ExperimentRecord } from '../schemas/experiment.js';
import { HypothesisRecordSchema, type HypothesisRecord } from '../schemas/hypothesis.js';
import {
  ActivityEventSchema,
  DiscoveryRecordSchema,
  type ActivityEvent,
  type DiscoveryRecord,
} from '../schemas/verification.js';
import { redactDeep, redactSecrets } from '../security/secret-redactor.js';
import type { JsonlReadResult } from './jsonl-store.js';
import type { LabStorage } from './lab-storage.js';

export class InMemoryLabStorage implements LabStorage {
  public readonly mode = 'memory' as const;
  public readonly labDir = ':memory:';
  private initialized = false;
  private config: LabConfig = LabConfigSchema.parse(DEFAULT_LAB_CONFIG);
  private experiments: ExperimentRecord[] = [];
  private hypotheses: HypothesisRecord[] = [];
  private discoveries: DiscoveryRecord[] = [];
  private activity: ActivityEvent[] = [];
  private journal = '';

  isInitialized(): boolean {
    return this.initialized;
  }

  init(options?: { projectName?: string; force?: boolean }): LabConfig {
    if (!this.initialized || options?.force) {
      this.config = LabConfigSchema.parse({
        ...DEFAULT_LAB_CONFIG,
        projectName: options?.projectName ?? 'session-only-lab',
      });
      this.journal = `# Scientific Research Journal — ${this.config.projectName}\n\n> Session-only in-memory storage.\n`;
    }
    this.initialized = true;
    return this.getConfig();
  }

  getConfig(): LabConfig {
    return structuredClone(this.config);
  }

  saveConfig(config: LabConfig): LabConfig {
    this.config = LabConfigSchema.parse(config);
    return this.getConfig();
  }

  appendExperiment(record: ExperimentRecord): ExperimentRecord {
    const validated = ExperimentRecordSchema.parse(redactDeep(record));
    this.experiments.push(validated);
    return validated;
  }

  readExperiments(): JsonlReadResult<ExperimentRecord> {
    return { records: [...this.experiments], corruptedLines: [] };
  }

  appendHypothesis(record: HypothesisRecord): HypothesisRecord {
    const validated = HypothesisRecordSchema.parse(redactDeep(record));
    this.hypotheses.push(validated);
    return validated;
  }

  readHypotheses(): JsonlReadResult<HypothesisRecord> {
    return { records: [...this.hypotheses], corruptedLines: [] };
  }

  appendDiscovery(record: DiscoveryRecord): DiscoveryRecord {
    const validated = DiscoveryRecordSchema.parse(redactDeep(record));
    this.discoveries.push(validated);
    return validated;
  }

  readDiscoveries(): JsonlReadResult<DiscoveryRecord> {
    return { records: [...this.discoveries], corruptedLines: [] };
  }

  appendActivity(event: ActivityEvent): ActivityEvent {
    const validated = ActivityEventSchema.parse(redactDeep(event));
    this.activity.push(validated);
    return validated;
  }

  readActivity(): JsonlReadResult<ActivityEvent> {
    return { records: [...this.activity], corruptedLines: [] };
  }

  readJournal(): string {
    return this.journal;
  }

  appendJournal(entry: string): void {
    this.journal += `${redactSecrets(entry)}\n`;
  }
}
