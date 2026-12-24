# Worked Protocol Example — Software Architecture

- **Scenario:** `npm run build --workspaces` failed because `@mad-scientist/adapters` compiled DTS before `@mad-scientist/core`.
- **Invariant Checked:** Dependencies must flow strictly downward (`core` → `adapters` → `cli`).
- **ADR Hypothesis:** Replacing alphabetical workspace execution with explicit topological build scripts guarantees deterministic builds without adding a build orchestrator.
- **Verification:** Clean `npm run build && npm run typecheck` exited `0`.
