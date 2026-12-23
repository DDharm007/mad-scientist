export const MAD_SCIENTIST_VERSION = '1.0.0';
export const MAD_SCIENTIST_TAGLINE =
  'QUESTION EVERYTHING. EXPERIMENT RELENTLESSLY. PROVE YOUR DISCOVERIES.';

// Schemas
export * from './schemas/personality.js';
export * from './schemas/investigation.js';
export * from './schemas/hypothesis.js';
export * from './schemas/experiment.js';
export * from './schemas/failure.js';
export * from './schemas/critique.js';
export * from './schemas/persistence.js';
export * from './schemas/verification.js';
export * from './schemas/config.js';

// Engines
export * from './engines/investigation.js';
export * from './engines/hypothesis.js';
export * from './engines/experiment.js';
export * from './engines/failure-intelligence.js';
export * from './engines/self-criticism.js';
export * from './engines/persistence.js';
export * from './engines/verification.js';

// Protocols
export * from './protocols/registry.js';

// Storage & Reporting
export * from './storage/jsonl-store.js';
export * from './storage/lab-storage.js';
export * from './storage/memory-fallback.js';
export * from './reporting/report-generator.js';

// Optional Rust/Python Backend Bridge
export * from './backends/bridge.js';

// Security
export * from './security/path-guard.js';
export * from './security/secret-redactor.js';
export * from './security/destructive-guard.js';
export * from './security/resource-limits.js';
