import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function resolveDefaultSkillSourceDir(cwd: string = process.cwd()): string {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(here, '..', 'skills', 'mad-scientist'), // bundled inside published CLI tarball (dist/../skills)
    path.resolve(cwd, 'skills', 'mad-scientist'),
    path.resolve(here, '..', '..', '..', '..', 'skills', 'mad-scientist'),
    path.resolve(here, '..', '..', '..', 'skills', 'mad-scientist'),
    path.resolve(here, '..', '..', 'skills', 'mad-scientist'),
  ];

  for (const candidate of candidates) {
    if (existsSync(path.join(candidate, 'SKILL.md'))) {
      return candidate;
    }
  }
  return candidates[0]!;
}
