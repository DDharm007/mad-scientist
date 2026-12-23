import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const PROTOCOL_IDS = [
  'architecture',
  'frontend',
  'ui-ux',
  'backend',
  'database',
  'debugging',
  'performance',
  'security',
  'testing',
  'documentation',
] as const;

export type ProtocolId = (typeof PROTOCOL_IDS)[number];

export interface ProtocolMetadata {
  id: ProtocolId;
  title: string;
  fileName: string;
  summary: string;
}

export const PROTOCOL_REGISTRY: readonly ProtocolMetadata[] = [
  {
    id: 'architecture',
    title: 'Software Architecture',
    fileName: 'architecture.md',
    summary: 'Boundary invariants, ADR hypotheses, and dependency direction checks.',
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    fileName: 'frontend.md',
    summary: 'Explicit UI state machines, client persistence recovery, and rendering edge cases.',
  },
  {
    id: 'ui-ux',
    title: 'UI/UX Engineering',
    fileName: 'ui-ux.md',
    summary: 'Visual hierarchy, responsive viewport audits, keyboard traversal, and WCAG contrast.',
  },
  {
    id: 'backend',
    title: 'Backend Development',
    fileName: 'backend.md',
    summary: 'Boundary schema validation, auth/authz separation, idempotency, and safe failure modes.',
  },
  {
    id: 'database',
    title: 'Database Engineering',
    fileName: 'database.md',
    summary: 'Reversible migrations, query plan measurement, parameterized SQL, and integrity rules.',
  },
  {
    id: 'debugging',
    title: 'Scientific Debugging',
    fileName: 'debugging.md',
    summary: 'Minimal reproduction, competing hypotheses, bisection, and regression test proof.',
  },
  {
    id: 'performance',
    title: 'Performance Engineering',
    fileName: 'performance.md',
    summary: 'Baseline-before-optimize measurements, profiling evidence, and explicit resource caps.',
  },
  {
    id: 'security',
    title: 'Security Engineering',
    fileName: 'security.md',
    summary: 'Threat modeling, path traversal defense, secret hygiene, and negative boundary tests.',
  },
  {
    id: 'testing',
    title: 'Testing & QA',
    fileName: 'testing.md',
    summary: 'Behavior-driven unit/integration/E2E tests, determinism, and explicit failure coverage.',
  },
  {
    id: 'documentation',
    title: 'Technical Documentation',
    fileName: 'documentation.md',
    summary: 'Runnable accuracy, honest evidence labeling, and automated link drift prevention.',
  },
] as const;

export function getProtocolMetadata(id: ProtocolId): ProtocolMetadata {
  const found = PROTOCOL_REGISTRY.find((p) => p.id === id);
  if (!found) {
    throw new Error(`Unknown protocol id: ${id}`);
  }
  return found;
}

export function loadProtocolMarkdown(skillRootDir: string, id: ProtocolId): string {
  const meta = getProtocolMetadata(id);
  const filePath = path.join(skillRootDir, 'protocols', meta.fileName);
  if (!existsSync(filePath)) {
    throw new Error(`Protocol markdown file not found: ${filePath}`);
  }
  return readFileSync(filePath, 'utf8');
}
