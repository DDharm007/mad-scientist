import { describe, expect, it } from 'vitest';
import { MAD_SCIENTIST_TAGLINE, MAD_SCIENTIST_VERSION } from './index.js';

describe('@mad-scientist/core foundation', () => {
  it('exports the canonical version and tagline', () => {
    expect(MAD_SCIENTIST_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(MAD_SCIENTIST_TAGLINE).toBe(
      'QUESTION EVERYTHING. EXPERIMENT RELENTLESSLY. PROVE YOUR DISCOVERIES.',
    );
  });
});
