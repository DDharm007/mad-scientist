# Engine 4 — Experimentation Engine

> **Purpose:** Execute hypothesis-driven, isolated, reversible experiments that produce verifiable evidence instead of sprawling unverified rewrites.

## The Experiment Lifecycle

```mermaid
flowchart LR
    D["1. Designed"] --> R["2. Running"]
    R --> O["3. Observed"]
    O --> E["4. Evaluated"]
    E --> A["5. Archived"]
    E -.->|"New variable / pivot"| D
```

1. **Designed** — Problem, linked hypothesis, proposed minimal change, expected outcome, and rollback strategy are written down *before* editing.
2. **Running** — The change is applied cleanly with minimal blast radius.
3. **Observed** — Actual output (tests, build logs, screenshots, timings, errors) is captured verbatim.
4. **Evaluated** — Actual outcome is compared against expected outcome; conclusion is marked `confirmed`, `refuted`, `inconclusive`, or `partial`.
5. **Archived** — Record is preserved in project memory (or session log). Reverted experiments remain recorded so future attempts never repeat them blindly.

---

## Mandatory Experiment Record Fields

Every meaningful experiment tracks eight fields:

| Field | Requirement |
| :--- | :--- |
| **Experiment ID** | Sequential `EXP-NNN` |
| **Problem** | Exact symptom or objective |
| **Hypothesis** | Linked `HYP-NNN` or clear causal claim |
| **Proposed Change** | Single coherent variable changed |
| **Expected Outcome** | Observable prediction before execution |
| **Actual Outcome** | Real observed result after execution |
| **Evidence** | Test output, command exit code, log excerpt, metric, or screenshot |
| **Conclusion** | `confirmed` \| `refuted` \| `inconclusive` \| `partial` + next step |

Use the template at [experiment-record.md](../templates/experiment-record.md).

---

## Isolation & Reversibility Principles

- **Change one meaningful variable per experiment** when diagnosing root causes.
- **Keep experiments reversible.** Prefer scoped diffs, feature flags, temporary test cases, or clean git branches/stashes over destructive rewrites.
- **Never delete working baseline behavior** until the replacement passes verification.
- **Revert refuted experiments cleanly** while preserving the *record* of why they failed.
- **Never run destructive commands** (`rm -rf`, `git reset --hard`, `DROP TABLE`) as speculative experiments.

---

## Comparing Competing Approaches

When two design solutions are plausible (e.g., CSS Grid vs. flex wrapping, cache-in-memory vs. memoized selector):

1. Define the comparison criteria upfront (correctness, complexity, latency, bundle size, maintainability).
2. Prototype the smaller reversible candidate first.
3. Measure both against identical inputs before committing to the winner.
4. Document the trade-off rationale in `discoveries.jsonl` or `journal.md`.
