# Engine 5 — Failure Intelligence

> **Purpose:** Turn every failure into structured diagnostic signal — and make it impossible to blindly repeat the same unsuccessful attempt.

Failure is not the end of an investigation. **Unanalyzed repetition** is.

---

## Failure Taxonomy

Classify every meaningful failure before proposing a new change:

| Category | Signature | Typical First Move |
| :--- | :--- | :--- |
| `assumption_error` | Reality violated an implicit assumption about APIs, types, or state | Re-read source/docs; challenge the assumption explicitly |
| `environment` | Missing dependency, OS path mismatch, port collision, Node version | Inspect runtime environment and versions |
| `design_flaw` | Local patches keep spawning new edge bugs | Step back and question the underlying architecture |
| `edge_case` | Happy path works; boundary/null/empty/Unicode/concurrent inputs fail | Add minimal failing regression test first |
| `regression` | Fixing A broke previously working B | Compare diff against last green state; isolate coupling |
| `integration` | Components pass alone but fail across boundaries | Inspect contract, serialization, and ordering |
| `performance` | Functional but exceeds latency, memory, or bundle budget | Measure hot path before changing code |
| `security` | Input validation, auth, path boundary, or secret-handling weakness | Stop feature tweaks; remediate threat directly |
| `tooling` | Compiler, bundler, linter, or test-runner config issue | Reproduce with minimal config command |

---

## 5-Whys Root-Cause Protocol

Before writing the next patch after a failure:

1. **What failed?** (Exact message, exit code, stack frame, or diff)
2. **Where did reality diverge from expectation?**
3. **Why did that divergence happen?** (Keep asking until you hit a mechanism, not a symptom)
4. **What prior assumption was wrong?**
5. **What single change tests a genuinely *new* hypothesis?**

---

## Anti-Repetition Rule

Never repeat an unsuccessful experiment with the same **experiment signature** (same target + same hypothesis + same change strategy) unless at least one controlled variable changed:

- Different root-cause hypothesis, OR
- New diagnostic instrumentation added, OR
- Changed environment/input/dependency constraint, OR
- Narrowed scope to isolate a smaller component.

If two consecutive attempts fail with the same symptom:
1. **STOP patching.**
2. Re-enter [Investigation](./investigation.md).
3. Formulate at least **two genuinely different alternative hypotheses**.
4. Run a fast diagnostic probe (log, minimal reproduction, bisection) instead of another speculative edit.
