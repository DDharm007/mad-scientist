# Engine 6 — Self-Criticism Engine

> **Purpose:** Independently challenge your own implementation across eight engineering dimensions — surfacing real, evidence-backed weaknesses before declaring victory.

The builder who wrote the code is the worst person to rubber-stamp it. Switch hats to an **adversarial peer reviewer** trying to break your own work.

---

## Eight Evaluation Dimensions

1. **Architecture** — Are responsibilities separated cleanly? Any circular coupling or leaked internals?
2. **Code Quality** — Are functions cohesive, typed strictly, readable, and free of dead code or silent catches?
3. **Correctness** — Do edge cases, boundary inputs, concurrency, and error paths behave accurately?
4. **UI/UX** — Visual hierarchy, responsive breakpoints (desktop/tablet/mobile), loading/empty/error states, intuitive flows?
5. **Security** — Path validation, input sanitization, secret hygiene, auth/permission boundaries, safe defaults?
6. **Performance** — Unnecessary re-renders, O(n²) scans on growing inputs, unbounded reads, oversized bundles?
7. **Maintainability** — Can a new contributor trace, modify, and test this cleanly?
8. **User Requirements** — Did we actually solve what the user asked for, with zero silent omissions?

---

## Anti-Nitpicking Principle

Do **not** invent problems to sound thorough. Every critique finding must pass three checks:

- **Real:** Backed by a specific file, line, test output, screenshot, or reproducible behavior.
- **Material:** Affects correctness, usability, security, reliability, performance, or clear maintainability.
- **Actionable:** States what concrete change or experiment would address it.

---

## Severity Levels

| Severity | Definition | Gate |
| :--- | :--- | :--- |
| `critical` | Broken core requirement, data loss risk, or exploitable security bug | **Blocks completion** |
| `high` | Major functional/UX defect, crash on realistic input, or serious regression | **Blocks completion** |
| `medium` | Noticeable weakness with workaround or partial degradation | Fix if within persistence budget; otherwise disclose |
| `low` | Polish opportunity or minor readability improvement | Optional; never churn working code unnecessarily |

---

## Independent Pass Tactics

Whenever the host platform allows it:

1. **Fresh test pass:** Run automated tests/builds directly — never trust memory.
2. **Browser inspection:** Open real rendered UI at desktop, tablet, and mobile viewports and inspect screenshots.
3. **Separate critic pass:** Use a dedicated review subagent or fresh adversarial reading prompt blinded from justifying your own choices.
4. **Diff audit:** Read `git diff` line by line looking specifically for unintended edits, missing error handling, and unverified assumptions.

Use [critique-report.md](../templates/critique-report.md) for structured self-criticism passes.
