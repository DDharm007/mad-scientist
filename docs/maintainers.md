# Maintainer Guide

## Release Process (`v0.X.0` → `v1.Y.Z`)

1. Verify all acceptance criteria and Definition of Done items are genuinely complete.
2. Run the full verification sweep:
   ```bash
   npm run build && npm run typecheck && npm test && npm run validate
   ```
3. Audit production dependencies:
   ```bash
   npm audit --omit=dev --audit-level=high
   ```
4. Bump versions consistently across `package.json`, `packages/*/package.json`, `packages/core/src/index.ts`, and `skills/mad-scientist/SKILL.md`.
5. Update `CHANGELOG.md` and commit with Conventional Commits (`chore(release): prepare vX.Y.Z`).
6. Create matching release branch (`release/vX.Y.Z`) and annotated tag (`git tag -a vX.Y.Z -m "..."`).
7. Push `main`, release branch, and tag to `origin` (`https://github.com/DDharm007/mad-scientist`).

## Adapter Review Checklist

- Official platform documentation URL cited and verified.
- Format constraints encoded in `packages/adapters/src/registry.ts` and validated by tests.
- Non-destructive merge uses `<!-- MAD-SCIENTIST:START -->` / `END` markers when modifying shared rule files.
- Clean uninstall preserves surrounding user rules.

## Benchmark Replication Protocol

Anyone replicating Phase II benchmarks must freeze `benchmarks/SPECIFICATION.md` and `benchmarks/EVALUATION_RUBRIC.md` beforehand, record exact model/environment metadata, keep evaluators blind to condition labels, and publish raw JSON evidence including negative results.
