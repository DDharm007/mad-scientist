import {
  ExperimentRecordSchema,
  type ExperimentConclusion,
  type ExperimentRecord,
  type ExperimentStatus,
} from '../schemas/experiment.js';

export interface DesignExperimentInput {
  id?: string;
  title: string;
  problem: string;
  hypothesisId?: string;
  hypothesis: string;
  proposedChange: string;
  reversibility?: string;
  expectedOutcome: string;
  tags?: string[];
}

const VALID_TRANSITIONS: Record<ExperimentStatus, ExperimentStatus[]> = {
  designed: ['running', 'archived'],
  running: ['observed', 'archived'],
  observed: ['evaluated', 'archived'],
  evaluated: ['archived'],
  archived: [],
};

export class ExperimentManager {
  private counter = 0;
  private records = new Map<string, ExperimentRecord>();

  constructor(initial: ExperimentRecord[] = []) {
    for (const record of initial) {
      const parsed = ExperimentRecordSchema.parse(record);
      this.records.set(parsed.id, parsed);
      const num = Number.parseInt(parsed.id.replace('EXP-', ''), 10);
      if (Number.isFinite(num) && num > this.counter) {
        this.counter = num;
      }
    }
  }

  design(input: DesignExperimentInput, now: string = new Date().toISOString()): ExperimentRecord {
    const id = input.id ?? this.nextId();
    const record = ExperimentRecordSchema.parse({
      id,
      title: input.title,
      problem: input.problem,
      hypothesisId: input.hypothesisId,
      hypothesis: input.hypothesis,
      proposedChange: input.proposedChange,
      reversibility: input.reversibility ?? 'Scoped reversible edit or git revert',
      expectedOutcome: input.expectedOutcome,
      status: 'designed',
      evidence: [],
      tags: input.tags ?? [],
      createdAt: now,
      updatedAt: now,
    });
    this.records.set(id, record);
    return record;
  }

  start(id: string, now: string = new Date().toISOString()): ExperimentRecord {
    return this.transitionStatus(id, 'running', now);
  }

  observe(
    id: string,
    actualOutcome: string,
    evidence: string[],
    now: string = new Date().toISOString(),
  ): ExperimentRecord {
    const current = this.requireRecord(id);
    if (current.status === 'designed') {
      throw new Error(`Experiment ${id} must be started before recording observations.`);
    }
    if (!VALID_TRANSITIONS[current.status].includes('observed') && current.status !== 'observed') {
      throw new Error(`Cannot observe experiment ${id} in status ${current.status}.`);
    }
    const updated = ExperimentRecordSchema.parse({
      ...current,
      status: 'observed',
      actualOutcome,
      evidence: [...current.evidence, ...evidence],
      updatedAt: now,
    });
    this.records.set(id, updated);
    return updated;
  }

  evaluate(
    id: string,
    conclusion: ExperimentConclusion,
    nextAction?: string,
    now: string = new Date().toISOString(),
  ): ExperimentRecord {
    const current = this.requireRecord(id);
    if (current.status !== 'observed') {
      throw new Error(`Experiment ${id} must be observed before evaluation.`);
    }
    if (current.evidence.length === 0) {
      throw new Error(`Experiment ${id} requires at least one piece of evidence to evaluate.`);
    }
    const updated = ExperimentRecordSchema.parse({
      ...current,
      status: 'evaluated',
      conclusion,
      nextAction,
      updatedAt: now,
    });
    this.records.set(id, updated);
    return updated;
  }

  archive(id: string, now: string = new Date().toISOString()): ExperimentRecord {
    return this.transitionStatus(id, 'archived', now);
  }

  get(id: string): ExperimentRecord | undefined {
    return this.records.get(id);
  }

  list(filter?: { status?: ExperimentStatus; conclusion?: ExperimentConclusion }): ExperimentRecord[] {
    let items = [...this.records.values()];
    if (filter?.status) {
      items = items.filter((item) => item.status === filter.status);
    }
    if (filter?.conclusion) {
      items = items.filter((item) => item.conclusion === filter.conclusion);
    }
    return items;
  }

  summarize() {
    const all = [...this.records.values()];
    return {
      total: all.length,
      confirmed: all.filter((e) => e.conclusion === 'confirmed').length,
      refuted: all.filter((e) => e.conclusion === 'refuted').length,
      inconclusive: all.filter((e) => e.conclusion === 'inconclusive').length,
      partial: all.filter((e) => e.conclusion === 'partial').length,
      active: all.filter((e) => e.status === 'designed' || e.status === 'running' || e.status === 'observed').length,
    };
  }

  private transitionStatus(id: string, next: ExperimentStatus, now: string): ExperimentRecord {
    const current = this.requireRecord(id);
    if (!VALID_TRANSITIONS[current.status].includes(next)) {
      throw new Error(`Invalid experiment transition for ${id}: ${current.status} -> ${next}`);
    }
    const updated = ExperimentRecordSchema.parse({
      ...current,
      status: next,
      updatedAt: now,
    });
    this.records.set(id, updated);
    return updated;
  }

  private nextId(): string {
    this.counter += 1;
    return `EXP-${String(this.counter).padStart(3, '0')}`;
  }

  private requireRecord(id: string): ExperimentRecord {
    const record = this.records.get(id);
    if (!record) {
      throw new Error(`Experiment not found: ${id}`);
    }
    return record;
  }
}
