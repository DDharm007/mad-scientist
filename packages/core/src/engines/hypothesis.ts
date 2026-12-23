import {
  HypothesisRecordSchema,
  type EvidenceEntry,
  type HypothesisRecord,
  type HypothesisStatus,
} from '../schemas/hypothesis.js';

export interface ProposeHypothesisInput {
  id?: string;
  title: string;
  statement: string;
  falsifiablePrediction: string;
  confidence?: number;
}

const VALID_TRANSITIONS: Record<HypothesisStatus, HypothesisStatus[]> = {
  proposed: ['active', 'superseded'],
  active: ['supported', 'refuted', 'inconclusive', 'superseded'],
  inconclusive: ['active', 'superseded', 'refuted', 'supported'],
  supported: ['superseded', 'refuted'],
  refuted: [],
  superseded: [],
};

export class HypothesisTracker {
  private counter = 0;
  private records = new Map<string, HypothesisRecord>();

  constructor(initial: HypothesisRecord[] = []) {
    for (const record of initial) {
      const parsed = HypothesisRecordSchema.parse(record);
      this.records.set(parsed.id, parsed);
      const num = Number.parseInt(parsed.id.replace('HYP-', ''), 10);
      if (Number.isFinite(num) && num > this.counter) {
        this.counter = num;
      }
    }
  }

  propose(input: ProposeHypothesisInput, now: string = new Date().toISOString()): HypothesisRecord {
    const id = input.id ?? this.nextId();
    const record = HypothesisRecordSchema.parse({
      id,
      title: input.title,
      statement: input.statement,
      falsifiablePrediction: input.falsifiablePrediction,
      status: 'proposed',
      confidence: input.confidence ?? 0.4,
      evidence: [],
      linkedExperiments: [],
      createdAt: now,
      updatedAt: now,
    });
    this.records.set(id, record);
    return record;
  }

  transition(
    id: string,
    nextStatus: HypothesisStatus,
    notes?: string,
    now: string = new Date().toISOString(),
  ): HypothesisRecord {
    const current = this.requireRecord(id);
    if (current.status === nextStatus) {
      return current;
    }
    if (!VALID_TRANSITIONS[current.status].includes(nextStatus)) {
      throw new Error(
        `Invalid hypothesis transition for ${id}: ${current.status} -> ${nextStatus}`,
      );
    }
    const updated = HypothesisRecordSchema.parse({
      ...current,
      status: nextStatus,
      resolutionNotes: notes ?? current.resolutionNotes,
      updatedAt: now,
    });
    this.records.set(id, updated);
    return updated;
  }

  addEvidence(
    id: string,
    entry: Omit<EvidenceEntry, 'recordedAt'>,
    confidenceDelta = 0,
    now: string = new Date().toISOString(),
  ): HypothesisRecord {
    const current = this.requireRecord(id);
    const nextConfidence = Math.min(1, Math.max(0, Number((current.confidence + confidenceDelta).toFixed(3))));
    const updated = HypothesisRecordSchema.parse({
      ...current,
      confidence: nextConfidence,
      evidence: [...current.evidence, { ...entry, recordedAt: now }],
      updatedAt: now,
    });
    this.records.set(id, updated);
    return updated;
  }

  linkExperiment(
    id: string,
    experimentId: string,
    now: string = new Date().toISOString(),
  ): HypothesisRecord {
    const current = this.requireRecord(id);
    if (current.linkedExperiments.includes(experimentId)) {
      return current;
    }
    const updated = HypothesisRecordSchema.parse({
      ...current,
      linkedExperiments: [...current.linkedExperiments, experimentId],
      updatedAt: now,
    });
    this.records.set(id, updated);
    return updated;
  }

  get(id: string): HypothesisRecord | undefined {
    return this.records.get(id);
  }

  list(filterStatus?: HypothesisStatus): HypothesisRecord[] {
    const all = [...this.records.values()];
    return filterStatus ? all.filter((item) => item.status === filterStatus) : all;
  }

  summarizeByStatus(): Record<HypothesisStatus, number> {
    const counts: Record<HypothesisStatus, number> = {
      proposed: 0,
      active: 0,
      supported: 0,
      refuted: 0,
      superseded: 0,
      inconclusive: 0,
    };
    for (const item of this.records.values()) {
      counts[item.status] += 1;
    }
    return counts;
  }

  private nextId(): string {
    this.counter += 1;
    return `HYP-${String(this.counter).padStart(3, '0')}`;
  }

  private requireRecord(id: string): HypothesisRecord {
    const record = this.records.get(id);
    if (!record) {
      throw new Error(`Hypothesis not found: ${id}`);
    }
    return record;
  }
}
