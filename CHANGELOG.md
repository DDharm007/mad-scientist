# Changelog

All notable changes to **MAD SCIENTIST** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.0.0] — 2026-12-24 (Stable Release)

### Added
- Root [`SKILL.md`](./SKILL.md) and [`docs/skill-directory-guide.md`](./docs/skill-directory-guide.md) enabling automatic Skill Directory indexing (`skillsdirectory.com`, `skills.sh`, `skillsmp.com`, `agentskills.io`).
- Light-theme AI robotic mad scientist header banner (`docs/assets/banner.png`, 2400×680, no pill badge, no dark background) replacing the dark SVG banner.
- Optional zero-crate Rust engine accelerator (`backends/rust-engine/`: SHA-256 fingerprinting, JSONL scanner, secret scanner, persistence decision engine) and optional stdlib-only Python scientific analytics engine (`backends/python-analytics/`: Bayesian confidence updating, benchmark stats, Jaccard failure clustering), bridged cleanly from `@mad-scientist/core` with pure-TypeScript fallback.
- Granular per-module unit tests for security guards, all 6 platform adapters, all 9 CLI commands, and 10 worked engineering protocol examples (`docs/examples/protocols/`).
- Completed controlled comparative benchmark (`Solstice Stays`): Generic AI Baseline (`90.20/100`, `485s`) vs. Mad Scientist (`94.45/100`, `648s`, **`+4.25`** weighted score; blind visual quality `86` vs `74`, `axe-core` serious violations `1` vs `2`). Full raw JSON evidence, screenshots, and honest limitations published in `benchmarks/BENCHMARK_REPORT.md`.
- Showpiece `README.md` covering all 14 sections (branding, copy-paste activation prompt, Mermaid diagrams, real benchmarks, platform matrix, CLI reference, release timeline, contributing).
- Full documentation suite (`docs/installation.md`, `activation-examples.md`, `cli-guide.md`, `troubleshooting.md`, `maintainers.md`, `discussions-guide.md`, 5 platform guides, real example reports, real CLI stdout captures, `docs/assets/banner.svg`, `docs/security-audit.md`, `docs/releases/v1.0.0.md`).
- Community governance (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `ROADMAP.md`, GitHub issue/PR templates) and GitHub Actions CI & release workflows (`.github/workflows/ci.yml`, `release.yml`).
- Distribution & clean-environment installation validation (`tests/install-validation/validate-install.test.ts`).

### Performance
- Lazy-loaded `ink`, `react`, `LabDashboard`, and `@clack/prompts` in `mad-scientist` CLI, reducing median cold startup latency on Windows by **26.2%–36.6%** (`1.75s` → `1.11s` for `--version`; `bin.js` split from `31.56 KB` to `27.60 KB`).

### Fixed
- Eliminated Node `DEP0190` shell-argument deprecation warning in `tests/install-validation/validate-install.test.ts`.

## [0.9.0] — 2026-12-24 (Beta Readiness)

### Added
- Standalone skill, docs-link, and security validation scripts (`scripts/validate-skill.mjs`, `scripts/validate-docs-links.mjs`, `scripts/security-check.mjs`).
- Integration test suite (`tests/integration/lifecycle.test.ts`) verifying zero-CLI pure-skill isolation and full 9-command CLI lifecycle.
- Frozen Solstice Stays benchmark specification (`benchmarks/SPECIFICATION.md`) and evaluation rubric (`benchmarks/EVALUATION_RUBRIC.md`).

### Changed
- Upgraded `zod` to `^4.6.7` across all packages, eliminating the `GHSA-mrhx-c7xc-m3w5` advisory in production dependencies (`npm audit --omit=dev` now reports 0 vulnerabilities).
- Bundled `skills/mad-scientist/` into `packages/cli` on build so standalone npm tarball installations work outside the monorepo.

## [0.8.0] — 2026-12-24

### Added
- Complete optional CLI (`mad-scientist`) with 9 real commands: `init`, `install`, `uninstall`, `doctor`, `status`, `lab` (Ink TUI + non-TTY fallback), `experiments` (`list`, `show`, `add`), `report`, and `config` (`list`, `get`, `set`, `reset`).
- End-to-end CLI test suite (`packages/cli/src/cli.test.ts`) and CLI startup/memory benchmark script (`scripts/benchmark-cli-perf.mjs`).

## [0.7.0] — 2026-12-24

### Added
- `@mad-scientist/adapters` supporting Claude Code, OpenAI Codex, Google Antigravity, Cursor, Windsurf, and universal compatible agents.
- Non-destructive marker-delimited rule merging (`<!-- MAD-SCIENTIST:START -->` / `END`), platform detector, idempotent installer/uninstaller, and `SKILL.md` validator.
- Static portable reference templates in `adapters/`.

## [0.6.0] — 2026-12-24

### Added
- All 10 specialized engineering protocols under `skills/mad-scientist/protocols/`: architecture, frontend, ui-ux, backend, database, debugging, performance, security, testing, and documentation.
- Protocol registry and loader in `@mad-scientist/core` with tests.

## [0.5.0] — 2026-12-24

### Added
- Scientific Memory storage (`FileLabStorage`, resilient `JsonlStore`, session-only `InMemoryLabStorage`) and Discovery Report generator.
- Verification & Reproducibility Engine with evidence hierarchy and sign-off gate.
- Core security guards: `path-guard`, `secret-redactor`, `destructive-guard`, and `resource-limits`.
- Complete `skills/mad-scientist/SKILL.md` (<500 lines) linking all engines, protocols, and templates.

## [0.4.0] — 2026-12-24

### Added
- Self-Criticism Engine (8 dimensions, severity-weighted blocking gate) and critique report template.
- Adaptive Persistence Controller (deterministic `continue | pivot | verify | stop` decisions and anti-infinite-loop guard).

## [0.3.0] — 2026-12-24

### Added
- Experimentation Engine (`EXP-NNN` lifecycle) and experiment record template.
- Failure Intelligence engine (9-category taxonomy, 5-Whys protocol, SHA-256 fingerprint anti-repetition detection).

## [0.2.0] — 2026-12-24

### Added
- Personality Engine guide and Zod voice-profile schema (`subtle | balanced | full`).
- Investigation Engine guide and `InvestigationTracker`.
- Hypothesis Engine guide, template, and `HypothesisTracker`.

## [0.1.0] — 2026-12-24

### Added
- Repository foundation, MIT License, `docs/research-foundation.md`, and `docs/architecture.md`.
- npm workspace monorepo (`@mad-scientist/core`, `@mad-scientist/adapters`, `mad-scientist`) with TypeScript, tsup, and Vitest.
- Initial `skills/mad-scientist/SKILL.md` scaffold.

[1.0.0]: https://github.com/DDharm007/mad-scientist/compare/v0.9.0...v1.0.0
[0.9.0]: https://github.com/DDharm007/mad-scientist/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/DDharm007/mad-scientist/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/DDharm007/mad-scientist/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/DDharm007/mad-scientist/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/DDharm007/mad-scientist/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/DDharm007/mad-scientist/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/DDharm007/mad-scientist/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/DDharm007/mad-scientist/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/DDharm007/mad-scientist/releases/tag/v0.1.0
