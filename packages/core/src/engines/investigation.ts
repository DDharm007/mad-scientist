import {
  InvestigationBriefSchema,
  type InvestigationBrief,
  type InvestigationDepth,
  type UnknownPriority,
} from '../schemas/investigation.js';

export interface CreateInvestigationInput {
  objective: string;
  depth?: InvestigationDepth;
  observedFacts?: string[];
  affectedBoundaries?: string[];
  assumptionsToChallenge?: string[];
  baseline?: string;
}

export class InvestigationTracker {
  private counter = 0;
  private unknownCounter = 0;
  private briefs = new Map<string, InvestigationBrief>();

  createBrief(input: CreateInvestigationInput, now: string = new Date().toISOString()): InvestigationBrief {
    this.counter += 1;
    const id = `INV-${String(this.counter).padStart(3, '0')}`;
    const brief = InvestigationBriefSchema.parse({
      id,
      objective: input.objective,
      depth: input.depth ?? 'moderate',
      observedFacts: input.observedFacts ?? [],
      affectedBoundaries: input.affectedBoundaries ?? [],
      assumptionsToChallenge: input.assumptionsToChallenge ?? [],
      unknowns: [],
      baseline: input.baseline,
      createdAt: now,
      updatedAt: now,
    });
    this.briefs.set(id, brief);
    return brief;
  }

  addUnknown(
    briefId: string,
    question: string,
    priority: UnknownPriority = 'medium',
    now: string = new Date().toISOString(),
  ): InvestigationBrief {
    const brief = this.requireBrief(briefId);
    this.unknownCounter += 1;
    const unknownId = `UNK-${String(this.unknownCounter).padStart(3, '0')}`;
    const updated = InvestigationBriefSchema.parse({
      ...brief,
      unknowns: [
        ...brief.unknowns,
        { id: unknownId, question, priority, resolved: false },
      ],
      updatedAt: now,
    });
    this.briefs.set(briefId, updated);
    return updated;
  }

  resolveUnknown(
    briefId: string,
    unknownId: string,
    evidence: string,
    now: string = new Date().toISOString(),
  ): InvestigationBrief {
    const brief = this.requireBrief(briefId);
    if (!evidence.trim()) {
      throw new Error('Resolution evidence cannot be empty.');
    }
    let found = false;
    const unknowns = brief.unknowns.map((item) => {
      if (item.id === unknownId) {
        found = true;
        return { ...item, resolved: true, resolutionEvidence: evidence };
      }
      return item;
    });
    if (!found) {
      throw new Error(`Unknown item not found: ${unknownId}`);
    }
    const updated = InvestigationBriefSchema.parse({
      ...brief,
      unknowns,
      updatedAt: now,
    });
    this.briefs.set(briefId, updated);
    return updated;
  }

  getHighPriorityUnresolved(briefId: string) {
    const brief = this.requireBrief(briefId);
    return brief.unknowns.filter(
      (item) => !item.resolved && (item.priority === 'high' || item.priority === 'critical'),
    );
  }

  getBrief(briefId: string): InvestigationBrief | undefined {
    return this.briefs.get(briefId);
  }

  listBriefs(): InvestigationBrief[] {
    return [...this.briefs.values()];
  }

  private requireBrief(briefId: string): InvestigationBrief {
    const brief = this.briefs.get(briefId);
    if (!brief) {
      throw new Error(`Investigation brief not found: ${briefId}`);
    }
    return brief;
  }
}
