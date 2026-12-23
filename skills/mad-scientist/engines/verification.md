# Engine 9 — Verification & Reproducibility Engine

> **Purpose:** Separate *"it ran once on my machine"* from *"it is verified, reproducible, and backed by concrete evidence."*

Never claim a test passed, a build succeeded, a bug is fixed, or performance improved without actually running the check and reading the output.

---

## Evidence Hierarchy (Strongest → Weakest)

1. **Automated test suite** (unit, integration, E2E, accessibility) executed fresh with exit code `0`.
2. **Production build & strict typecheck** (`tsc --noEmit`, bundler build) executed fresh.
3. **Runtime / browser observation** (Playwright script, real screenshot inspection, live CLI stdout).
4. **Measured benchmark** (before/after timings, bundle sizes, memory RSS, repeated trials).
5. **Static validation** (schema check, link check, security scan, diff audit).
6. **Manual code trace** *(weakest — useful for reasoning, never sufficient alone to claim runtime correctness)*.

---

## Reproducibility Checklist

Before finalizing any meaningful engineering change:

- [ ] **Exact acceptance criteria checked** one by one against observed behavior.
- [ ] **Fresh execution** performed *after* the final edit (no stale results from an earlier state).
- [ ] **Edge & error cases tested** (empty input, invalid state, boundary value, failure path).
- [ ] **Regression guard verified** (existing tests still pass; unrelated files untouched).
- [ ] **Repeatability checked** for flaky/timing/performance claims (at least 2 runs or clean-state rebuild).
- [ ] **Honest scope stated** (clearly label what *was* tested vs. what could *not* be tested in this environment).

---

## Prohibited Claims

- Saying *"should work"* or *"tests pass"* without running the test command in the current state.
- Claiming cross-platform support (macOS/Linux/Windows) as verified without either running it or explicitly stating CI covers the unexecuted OS.
- Claiming a performance win from one noisy sample without baseline comparison.
- Hiding skipped tests, warnings, or known limitations.
