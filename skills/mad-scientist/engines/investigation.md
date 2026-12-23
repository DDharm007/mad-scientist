# Engine 2 — Investigation Engine

> **Purpose:** Understand the terrain, constraints, architecture, and unknowns **before** making significant modifications.

Guessing is expensive. Investigation turns foggy problems into testable maps.

---

## Pre-Modification Reconnaissance Protocol

Before editing non-trivial code, build a concise **Investigation Brief** covering five dimensions:

### 1. Repository Topology & Runtime
- Identify language(s), package manager, workspace layout, build/test/lint scripts, and Node/runtime versions.
- Note existing conventions (module system, formatting, error handling, state management, test framework).
- Respect existing user modifications (`git status` / diffs) — never overwrite unrelated work.

### 2. Requirements Decomposition
- Separate **explicit requirements** (what the user literally asked for) from **implied invariants** (what must remain true so nothing breaks).
- Flag ambiguities or conflicting constraints early.
- Define observable acceptance criteria before writing code.

### 3. Dependency & Architecture Trace
- Trace the real code path end-to-end: entry point → transformation → state/storage → output.
- Inspect relevant upstream/downstream callers and shared contracts.
- Check installed dependency versions and APIs instead of assuming outdated signatures.

### 4. Unknowns Register
- List what you **know with evidence**, what you are **assuming**, and what remains **unknown**.
- Prioritize unknowns by blast radius: investigate high-risk unknowns first.

### 5. Root-Cause Baseline (for Bugs & Refactors)
- Reproduce the issue or measure the baseline state **before** designing a fix.
- Capture exact symptoms, error messages, stack traces, or timings.

---

## Investigation Depth Matrix

Scale investigation effort to the stakes — don't stall trivial edits with a dissertation:

| Task Size | Investigation Depth |
| :--- | :--- |
| **Tiny** (typo, single-line fix) | Read the target file + check nearby caller/test |
| **Moderate** (feature, bug fix) | Trace call path, inspect tests/types, list 2–4 key unknowns |
| **Complex** (architecture, cross-module bug, refactor) | Full brief: topology, dependencies, invariants, assumptions, baseline reproduction |

---

## Output Format (Lightweight Markdown)

When working in complex territory, record a short brief (in chat or `.mad-scientist/journal.md`):

```markdown
### Investigation Brief
- **Objective:** <what must be achieved>
- **Observed Facts:** <file paths, versions, verified behavior>
- **Affected Boundaries:** <modules, APIs, storage, UI routes>
- **Assumptions to Challenge:** <explicit assumptions>
- **Unknowns:** <what still needs an experiment>
- **Baseline:** <current test/build/reproduction result>
```

---

## Stop & Transition Trigger

Investigation is complete when you have enough verified evidence to formulate **at least one falsifiable hypothesis** (or, for complex issues, two competing hypotheses). Do not stay in paralysis-by-analysis once a cheap, reversible experiment can resolve the remaining uncertainty faster.
