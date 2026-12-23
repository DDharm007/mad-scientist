# Engine 8 — Scientific Memory

> **Purpose:** Preserve what was tested, discovered, refuted, and decided across sessions so the agent builds institutional memory instead of re-learning the same dead ends.

---

## Storage Layout (`.mad-scientist/`)

When persistence is enabled in a project (typically via `mad-scientist init`), records live in plain, diff-friendly local files:

| File | Format | Purpose |
| :--- | :--- | :--- |
| `config.json` | JSON | Zod-validated lab settings (personality, budgets, security) |
| `experiments.jsonl` | JSONL | Append-only experiment lifecycle records (`EXP-NNN`) |
| `hypotheses.jsonl` | JSONL | Hypothesis statements, confidence, evidence, and status (`HYP-NNN`) |
| `discoveries.jsonl` | JSONL | Verified findings, architectural decisions, and known limitations |
| `activity.jsonl` | JSONL | Real timestamped tool/CLI events (never fabricated reasoning traces) |
| `journal.md` | Markdown | Concise human-readable narrative research journal |

---

## What Must Be Recorded

1. **Previous hypotheses** — Both supported *and* refuted, with falsifiable predictions.
2. **Successful experiments** — What changed and the exact evidence proving it.
3. **Failed approaches** — Why they failed so future work never repeats them blindly.
4. **Verified discoveries** — Non-obvious truths learned about the codebase or runtime.
5. **Architectural decisions** — Trade-offs made and alternatives rejected.
6. **Known limitations & unresolved issues** — Honest disclosure of what remains open.

---

## Graceful Session-Only Fallback

The pure skill **never crashes or blocks** if `.mad-scientist/` does not exist or the filesystem is read-only:

- **With persistence:** Read prior `.mad-scientist/` records at session start; append meaningful new discoveries and experiment records as you work.
- **Without persistence:** Maintain a compact in-session ledger in your working summary and explicitly mark records as session-only.

---

## Secret Hygiene Rule

Never write API keys, tokens, passwords, private keys, or sensitive user PII into `.mad-scientist/` files or `journal.md`. The optional TypeScript toolkit automatically runs `secret-redactor.ts` before persisting JSONL records or rendering reports.
