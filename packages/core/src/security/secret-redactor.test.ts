import { describe, expect, it } from 'vitest';
import { redactDeep, redactSecrets, scanForSecrets } from './secret-redactor.js';

describe('secret-redactor', () => {
  it('redacts provider API keys and tokens', () => {
    const text = 'openai=sk-1234567890abcdefghijklmnop gh=ghp_123456789012345678901234567890 aws=AKIAIOSFODNN7EXAMPLE';
    expect(scanForSecrets(text).hasSecrets).toBe(true);
    const clean = redactSecrets(text);
    expect(clean).not.toContain('sk-1234567890abcdefghijklmnop');
    expect(clean).not.toContain('ghp_123456789012345678901234567890');
    expect(clean).not.toContain('AKIAIOSFODNN7EXAMPLE');
  });

  it('redacts nested object values deeply without mutating input', () => {
    const original = { notes: ['Bearer abcdefghijklmnopqrstuvwxyz1234'], nested: { password: 'password=mysecretpass123' } };
    const sanitized = redactDeep(original);
    expect(sanitized.notes[0]).toContain('[REDACTED]');
    expect(sanitized.nested.password).toContain('[REDACTED]');
    expect(original.notes[0]).toContain('abcdefghijklmnopqrstuvwxyz1234');
  });

  it('leaves ordinary engineering prose untouched', () => {
    const safe = 'Verified build exited 0 in 1.2s with 13/13 tests passing.';
    expect(scanForSecrets(safe).hasSecrets).toBe(false);
    expect(redactSecrets(safe)).toBe(safe);
  });
});
