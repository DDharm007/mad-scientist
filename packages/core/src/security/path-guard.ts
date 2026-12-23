import { realpathSync, lstatSync, existsSync } from 'node:fs';
import path from 'node:path';

export interface PathValidationOptions {
  allowNonExistent?: boolean;
}

export class PathBoundaryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PathBoundaryError';
  }
}

export function assertSafeRelativeInput(rawPath: string): void {
  if (!rawPath || rawPath.trim().length === 0) {
    throw new PathBoundaryError('Path must not be empty.');
  }
  if (rawPath.includes('\0')) {
    throw new PathBoundaryError('Path must not contain null bytes.');
  }
}

export function resolveWithinRoot(
  rootDir: string,
  targetPath: string,
  options: PathValidationOptions = { allowNonExistent: true },
): string {
  assertSafeRelativeInput(targetPath);

  const normalizedRoot = path.resolve(rootDir);
  const resolvedCandidate = path.resolve(normalizedRoot, targetPath);

  const relative = path.relative(normalizedRoot, resolvedCandidate);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new PathBoundaryError(
      `Path escapes approved workspace root: "${targetPath}" -> "${resolvedCandidate}"`,
    );
  }

  // Symlink escape defense when target or ancestor exists
  if (existsSync(normalizedRoot)) {
    const realRoot = realpathSync(normalizedRoot);
    let probe = resolvedCandidate;
    while (!existsSync(probe) && probe !== normalizedRoot) {
      const parent = path.dirname(probe);
      if (parent === probe) break;
      probe = parent;
    }

    if (existsSync(probe)) {
      const stats = lstatSync(probe);
      const realProbe = stats.isSymbolicLink() ? realpathSync(probe) : realpathSync(probe);
      const realRel = path.relative(realRoot, realProbe);
      if (realRel.startsWith('..') || path.isAbsolute(realRel)) {
        throw new PathBoundaryError(
          `Symlink target escapes approved workspace root: "${targetPath}"`,
        );
      }
    } else if (!options.allowNonExistent) {
      throw new PathBoundaryError(`Path does not exist: "${resolvedCandidate}"`);
    }
  }

  return resolvedCandidate;
}

export function isPathWithinRoot(rootDir: string, targetPath: string): boolean {
  try {
    resolveWithinRoot(rootDir, targetPath);
    return true;
  } catch {
    return false;
  }
}
