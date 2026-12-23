import { describe, expect, it } from 'vitest';
import { ExperimentManager } from './experiment.js';

describe('ExperimentManager', () => {
  it('runs a full experiment lifecycle with evidence', () => {
    const mgr = new ExperimentManager();
    const exp = mgr.design({
      title: 'Check topological build order',
      problem: 'Adapters failed DTS build before core',
      hypothesisId: 'HYP-001',
      hypothesis: 'Running core build before adapters resolves missing types',
      proposedChange: 'Order build script core -> adapters -> cli',
      expectedOutcome: 'All three workspace builds succeed with exit code 0',
    });
    expect(exp.id).toBe('EXP-001');
    expect(exp.status).toBe('designed');

    mgr.start(exp.id);
    mgr.observe(exp.id, 'All 3 builds exited 0', ['npm run build: core, adapters, cli green']);
    const evaluated = mgr.evaluate(exp.id, 'confirmed', 'Keep topological script');
    expect(evaluated.conclusion).toBe('confirmed');
    expect(evaluated.status).toBe('evaluated');
    expect(mgr.summarize().confirmed).toBe(1);
  });

  it('refuses evaluation without observation or evidence', () => {
    const mgr = new ExperimentManager();
    const exp = mgr.design({
      title: 'Probe empty evidence',
      problem: 'Prevent unverified claims',
      hypothesis: 'Gate rejects empty evidence',
      proposedChange: 'Call evaluate directly',
      expectedOutcome: 'Throws validation error',
    });
    expect(() => mgr.evaluate(exp.id, 'confirmed')).toThrow();
    mgr.start(exp.id);
    mgr.observe(exp.id, 'No logs captured', []);
    expect(() => mgr.evaluate(exp.id, 'confirmed')).toThrow(/evidence/);
  });
});
