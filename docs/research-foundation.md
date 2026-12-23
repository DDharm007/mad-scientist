# Research and Product Foundation

> **STEP 01 — Product Foundation & Ecosystem Analysis**
> Version baseline: `v0.1.0` | Last verified: 2026-12-24

## 1. Executive Summary

**MAD SCIENTIST** is a hybrid, skill-first engineering methodology and optional TypeScript toolkit that transforms conventional AI coding agents into disciplined experimental engineers. Its primary artifact is a portable Markdown skill (`skills/mad-scientist/SKILL.md`) requiring zero external runtimes, Python, Rust, or cloud backends.

**Official Tagline:** *QUESTION EVERYTHING. EXPERIMENT RELENTLESSLY. PROVE YOUR DISCOVERIES.*

---

## 2. AI Coding Agent Ecosystem Research

Official instruction and skill formats were reviewed across major coding-agent platforms to ensure the universal core remains portable without assuming identical host capabilities.

| Platform | Native Skill Format | Project Rules Format | Progressive Disclosure | Verified Constraints |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude/skills/<name>/SKILL.md` (YAML `name`, `description`) | `CLAUDE.md` (ambient) & path-scoped rules | Yes (name/description loaded upfront; body on demand) | `SKILL.md` recommended `< 500` lines; folder name matches `name` |
| **OpenAI Codex** | `.agents/skills/<name>/SKILL.md` (Agent Skills standard) | `AGENTS.md` (plain Markdown, no frontmatter) | Yes (YAML metadata discovered first) | `name` <= 64 chars lowercase/hyphens; `description` <= 1024 chars |
| **Google Antigravity** | `.agents/skills/<name>/SKILL.md` (plus `references/`, `scripts/`) | `GEMINI.md`, `AGENTS.md`, `.agents/rules/*.md` | Yes (skills on-demand; rules support triggers) | Rule files capped at `24,000` bytes; aggregate rules budget `20,000` tokens |
| **Cursor** | `.cursor/skills/<name>/SKILL.md` | `.cursor/rules/*.mdc` (`description`, `globs`, `alwaysApply`) + `AGENTS.md` | Yes (skills on-demand; `.mdc` glob/description) | Plain `.md` inside `.cursor/rules/` is ignored; must use `.mdc` |
| **Windsurf** | `.windsurf/skills/<name>/SKILL.md` | `.windsurf/rules/*.md` (`trigger`: `always_on`/`glob`/`model_decision`/`manual`) + `.windsurfrules` | Yes | `12,000` chars per workspace rule; `6,000` chars global rules |
| **Universal / Other** | `skills/mad-scientist/SKILL.md` | `AGENTS.md` | Prompt-driven fallback | Zero assumptions about slash commands or hooks |

### Key Ecosystem Findings

1. **Convergence on `SKILL.md`**: Claude Code, Codex, Antigravity, Cursor, and Windsurf all support the open Agent Skills directory pattern (`<skill-name>/SKILL.md` with YAML frontmatter `name` and `description`).
2. **Divergence on Always-On Rules**: Every platform uses a different rule location and trigger syntax (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.mdc`, `.windsurf/rules/*.md`). Therefore, adapters MUST install thin, non-destructive pointers rather than duplicating the full methodology.
3. **Context Budget Sensitivity**: Loading an entire 10-protocol engineering manual into every prompt degrades context efficiency. Progressive disclosure—keeping `SKILL.md` under 500 lines and linking to `engines/*.md`, `protocols/*.md`, and `templates/*.md`—is essential.
4. **Zero-Runtime Advantage**: Many developer machines lack Python virtual environments or Rust toolchains. Pure Markdown works everywhere instantly; an optional Node.js LTS TypeScript CLI adds structured persistence and inspection without gating core usage.

---

## 3. Product Scope

### In Scope
- Portable standalone skill (`skills/mad-scientist/`) implementing all Five Intelligence Engines and 10 specialized engineering protocols.
- Natural, non-cartoonish Mad Scientist personality rules integrated with strict technical clarity.
- Optional TypeScript core toolkit (`@mad-scientist/core`) with Zod schemas, state trackers, JSONL storage, session-only fallback, security guards, and report generation.
- Optional platform adapter package (`@mad-scientist/adapters`) for Claude Code, Codex, Antigravity, Cursor, Windsurf, and universal agents.
- Optional CLI (`mad-scientist`) providing 9 real commands backed strictly by local files and records.
- Controlled scientific comparative benchmark (Solstice Stays) comparing generic AI vs. Mad Scientist.

### Out of Scope
- Observing or streaming hidden chain-of-thought reasoning inside proprietary AI models.
- Mandatory background daemons, telemetry servers, cloud backends, or external LLM API keys.
- Python or Rust runtimes.
- Guaranteeing improvement on every conceivable prompt without empirical evaluation.

---

## 4. Functional Requirements

1. **FR-01 — Standalone Skill Activation**: A developer can activate Mad Scientist in any compatible agent using only `SKILL.md` and a copy-paste prompt.
2. **FR-02 — Five Intelligence Engines**: Personality, Investigation, Experimentation (with Hypothesis, Failure Intelligence, Adaptive Persistence), Critical Intelligence (Self-Criticism), and Verification (with Scientific Memory).
3. **FR-03 — Specialized Engineering Protocols**: 10 domain protocols loaded on demand (architecture, frontend, UI/UX, backend, database, debugging, performance, security, testing, documentation).
4. **FR-04 — Reversible Experiment Tracking**: Structured experiment records (`EXP-NNN`) with hypothesis, expected/actual outcome, evidence, and conclusion.
5. **FR-05 — Anti-Repetition & Adaptive Stopping**: Duplicate failure detection and deterministic budget-aware stopping decisions.
6. **FR-06 — Local Scientific Memory**: Append-only JSONL records and Markdown journal under `.mad-scientist/` with graceful session-only fallback.
7. **FR-07 — Non-Destructive Platform Installation**: Idempotent installation using delimited marker blocks (`<!-- MAD-SCIENTIST:START -->` / `END`) so existing user rules are never overwritten.
8. **FR-08 — Honest CLI Inspection**: Real local inspection (`init`, `install`, `doctor`, `status`, `lab`, `experiments`, `report`, `config`, `uninstall`) reading actual recorded artifacts only.

---

## 5. Non-Functional Requirements

- **Portability**: Windows, macOS, and Linux compatible; normalize CRLF/LF and use `node:path`.
- **Context Efficiency**: `SKILL.md` strictly `< 500` lines; rule pointers strictly under each platform's smallest cap (`< 6,000` chars).
- **Performance**: Minimal dependency tree; CLI cold startup under ~500 ms for non-interactive commands.
- **Reliability**: Resilient JSONL parsing (skip/report malformed lines without crashing); atomic or safe file handling; comprehensive Vitest suite.
- **Maintainability**: Strict TypeScript ESM across npm workspaces; Zod validation at every persistence and config boundary.

---

## 6. Security Threat Model & Safeguards

| Threat | Vector | Mitigation |
| :--- | :--- | :--- |
| Path traversal | Malicious `--target` or relative `..` paths | `path-guard.ts` canonicalizes paths, rejects null bytes, and blocks escapes outside approved roots |
| Symlink escape | Symlink inside `.mad-scientist/` or target pointing outside workspace | `realpath` boundary verification before reads/writes/deletes |
| Secret exposure | Agent pastes API key, token, or private key into experiment evidence | `secret-redactor.ts` scrubs known key/JWT/Bearer/password patterns before JSONL persistence or report output |
| Destructive experiments | Unsafe `rm -rf /`, `git reset --hard`, `DROP TABLE` during iteration | `destructive-guard.ts` flags/blocks high-risk operations in toolkits and explicitly forbids them in skill protocols |
| Resource exhaustion | Oversized JSONL payloads or runaway experiment loops | `resource-limits.ts` caps record/file sizes; `AdaptivePersistenceController` enforces hard iteration budgets |
| Overwriting user configs | Installing into existing `CLAUDE.md`, `AGENTS.md`, or `GEMINI.md` | Delimited marker blocks preserve all surrounding user content |

---

## 7. Known Limitations

1. **Host Model Dependence**: A skill shapes methodology and behavior, not underlying model weights; weaker models may follow complex protocols less consistently.
2. **No Hidden Reasoning Access**: The optional CLI cannot observe internal tokens or chain-of-thought; it reflects only explicit recorded artifacts and filesystem state.
3. **Platform Feature Asymmetry**: Not all agents support automatic skill discovery, slash commands, or persistent file hooks; adapters document and fall back cleanly.
4. **Benchmark Scope**: Single-domain controlled experiments (`N=1` or small `N`) measure direction and failure modes rather than universal statistical superiority.

---

## 8. Product Differentiation

Unlike generic "be thorough" system prompts or heavyweight multi-agent frameworks:

- **Zero infrastructure tax** — works immediately as pure Markdown.
- **Closed scientific loop** — separates hypothesis, experiment, failure taxonomy, adversarial self-criticism, adaptive stopping, and reproducible verification.
- **Honest engineering ethics** — forbids fabricated evidence, hidden-reasoning theater, and endless perfection loops.
- **Real optional observability** — local JSONL laboratory records and terminal UI without vendor lock-in.
