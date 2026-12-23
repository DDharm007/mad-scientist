# Engineering Protocol — Testing & QA

## Scientific Objective
Design tests that genuinely catch broken assumptions and regressions — not vanity coverage that passes even when logic breaks.

## Test Strategy
- **Unit tests:** Pure domain logic, state machines, schemas, edge cases, and failure branches.
- **Integration tests:** Real interactions across modules, storage, CLI commands, and adapters in isolated temp directories.
- **E2E / browser tests:** Critical user journeys, form validation, responsive viewports, and accessibility checks.
- **Regression tests:** Every discovered bug earns a test that reproduces the exact failure mode.

## Anti-Flakiness & Determinism Rules
- Avoid hardcoded sleeps where condition waits or deterministic clocks work.
- Isolate filesystem tests in unique temp directories and clean them up reliably in `afterEach`.
- Test both happy paths and **explicit failure paths** (invalid transitions, missing files, corrupted JSONL, empty inputs).

## Verification Gate
- [ ] Every claimed test result comes from an actual fresh execution in the current working tree.
- [ ] Zero skipped critical assertions without documented justification.
- [ ] Tests verify observable behavior and contracts rather than brittle private implementation details.
