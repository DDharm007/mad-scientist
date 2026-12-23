# Contributing to Mad Scientist

Thank you for helping build **MAD SCIENTIST** — a portable, evidence-driven experimental engineering skill for AI coding agents.

## Ways to Contribute

- **Bug Reports:** Report broken adapters, CLI bugs, schema mismatches, or unclear skill instructions via [GitHub Issues](https://github.com/DDharm007/mad-scientist/issues).
- **Platform Adapters:** Add or refine adapters for additional AI coding agents (include official documentation references and capability/limitation notes).
- **Engineering Protocols:** Improve domain protocols under `skills/mad-scientist/protocols/` with concise, high-signal verification gates.
- **Benchmark Replications:** Run controlled comparative trials following `benchmarks/SPECIFICATION.md` and `benchmarks/EVALUATION_RUBRIC.md` — submit honest results including failures.
- **Documentation & Tooling:** Improve guides, examples, CLI ergonomics, or automated checks.

## Local Setup

```bash
git clone https://github.com/DDharm007/mad-scientist.git
cd mad-scientist
npm install
npm run build
npm run typecheck
npm test
npm run validate
```

Requires Node.js `>= 20.0.0`. No Python, Rust, or external API keys are required.

## Development Principles

1. **Skill-First:** Never make `skills/mad-scientist/SKILL.md` depend on the optional CLI or runtime tools.
2. **Progressive Disclosure:** Keep `SKILL.md` strictly under `500` lines. Move deep details into `engines/`, `protocols/`, or `templates/`.
3. **Strict Stack:** No Python, Rust, mandatory cloud backends, or unnecessary dependencies.
4. **Honesty:** Never fabricate tests, benchmark scores, screenshots, or compatibility claims.
5. **Small, Reversible PRs:** One cohesive change per pull request, using Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `security:`, `chore:`).

## Submitting a Pull Request

1. Fork or branch from `main`.
2. Add or update unit/integration tests for code changes.
3. Verify all checks pass locally (`npm run build && npm run typecheck && npm test && npm run validate`).
4. Complete the pull request template clearly describing what changed, what evidence proved it, and any limitations.
