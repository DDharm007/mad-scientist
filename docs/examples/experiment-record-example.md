# Example Experiment Record (Real Lab Case)

> Derived from a real build failure encountered while developing `mad-scientist` v0.1.0.

## EXP-001 — Topological workspace build order

- **Status:** `evaluated`
- **Problem:** `npm run build --workspaces` failed in `@mad-scientist/adapters` with `error TS2307: Cannot find module '@mad-scientist/core' or its corresponding type declarations.`
- **Hypothesis:** `HYP-001` — npm executes `--workspaces` alphabetically (`adapters` → `cli` → `core`), so `@mad-scientist/adapters` runs `tsup` DTS compilation before `@mad-scientist/core/dist/index.d.ts` exists.
- **Proposed Change:** Replace `npm run build --workspaces --if-present` in root `package.json` with explicit topological order: `core` → `adapters` → `cli` (for both `build` and `typecheck`).
- **Reversibility:** Single-line revert in root `package.json`.
- **Expected Outcome:** All three workspace builds and typechecks exit `0` from a clean build.
- **Actual Outcome:** `@mad-scientist/core`, `@mad-scientist/adapters`, and `mad-scientist` all built ESM + DTS cleanly and passed `tsc --noEmit`.
- **Evidence:**
  - Command: `npm run build; npm run typecheck`
  - Result: Exit code `0` across all 3 packages.
- **Conclusion:** `confirmed`
- **Next Action:** Keep explicit topological order in `package.json` and document it in `docs/troubleshooting.md`.
