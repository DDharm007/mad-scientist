# Engine 7 — Adaptive Persistence Controller

> **Purpose:** Decide *scientifically* when to keep experimenting, when to pivot, when to verify, and when to stop — preventing both premature surrender and uncontrolled infinite loops.

Persistence without judgment wastes resources and risks breaking working code. Stopping without evidence ships weak software.

---

## Factors Guiding Persistence Intensity

Evaluate seven concrete signals before starting another iteration:

1. **Task Complexity** — Trivial fixes need tight budgets; multi-module systems warrant deeper exploration.
2. **Remaining Defects** — Are there open `critical` or `high` findings?
3. **Expected Improvement** — Is the next experiment likely to produce a material gain, or diminishing polish?
4. **Evidence Strength** — Are key claims actually proven, or still assumed?
5. **Elapsed Time / Iterations** — How many experiment cycles have run relative to budget?
6. **Resource Consumption** — Are context/time/build costs escalating disproportionately?
7. **Regression Risk** — How likely is another edit to destabilize already-verified functionality?

---

## Decision Outcomes

| Decision | Trigger | Next Move |
| :--- | :--- | :--- |
| `continue` | Open `critical`/`high` defect, budget remaining, meaningful hypothesis | Run next scoped experiment |
| `pivot` | Repeated failure or low confidence on current direction | Step back, investigate, form alternative hypotheses |
| `verify` | No critical/high defects known, but verification evidence is incomplete | Run tests, build, browser checks, or reproduction pass |
| `stop` | Stopping condition reached | Report verified results and any disclosed limitations |

---

## Five Valid Stopping Conditions

1. **`verified_complete`** — Acceptance criteria met, zero open `critical`/`high` defects, evidence collected.
2. **`diminishing_returns`** — Only `low` polish items remain and further churn adds risk exceeding expected value.
3. **`budget_exhausted`** — Adaptive experiment budget reached; escalate honestly with current state and next options.
4. **`blocked_external`** — Progress requires user credentials, external service access, hardware, or ambiguous product decision.
5. **`high_regression_risk`** — Next speculative change threatens verified core functionality without isolated rollback protection.

---

## Hard Anti-Infinite-Loop Guard

- **Never** exceed `maxExperiments` (default: `12` for moderate tasks, configurable in `.mad-scientist/config.json`).
- **Never** run more than `2` consecutive failed experiments on the same symptom without pivoting.
- **Stop and report honestly** when a stopping condition triggers — never spin silently.
