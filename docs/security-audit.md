# Security Audit Report

> **Step 26 — Final Security, Dependency & Integrity Audit**
> Date: `2026-12-24` | Version: `1.0.0` | Platform audited live: Windows (`win32-x64`), Node.js `v24.21.0`

## 1. Automated Security Verification Summary

| Check | Command / Evidence | Result |
| :--- | :--- | :---: |
| Production dependency audit | `npm audit --omit=dev --audit-level=high` | **PASS (0 vulnerabilities)** |
| Live secret scan (repo) | `node scripts/security-check.mjs` | **PASS (0 live secret patterns)** |
| Stack restriction check | `node scripts/security-check.mjs` | **PASS (pure `skills/` remains 100% Markdown; optional engines isolated under `backends/`)** |
| Rust engine secret scanner | `cargo test --manifest-path backends/rust-engine/Cargo.toml` | **PASS (5/5 tests)** |
| Python analytics suite | `python -m unittest discover -s backends/python-analytics/tests -v` | **PASS (6/6 tests)** |
| Path traversal & null-byte guard | `packages/core/src/security/security.test.ts` | **PASS** |
| Secret redaction (API keys, JWT, Bearer, GitHub, AWS, passwords) | `security.test.ts` + `lab-storage.test.ts` + `cli.test.ts` | **PASS** |
| Destructive command detector (`rm -rf /`, `git reset --hard`, `DROP TABLE`) | `security.test.ts` | **PASS** |
| Resource size caps (`64 KB` JSONL record, `10 MB` file read) | `security.test.ts` | **PASS** |
| CLI report `--output` workspace escape rejection | `packages/cli/src/cli.test.ts` | **PASS** |
| Evaluator dependencies (`benchmarks/evaluator`) | `npm --prefix benchmarks/evaluator audit` | **PASS (0 vulnerabilities)** |

## 2. Dependency Hygiene

- **Production dependencies (`@mad-scientist/core`):** Only `zod` (`^4.6.7`). Upgraded from `3.x` during `v0.8.0` specifically to resolve `GHSA-mrhx-c7xc-m3w5` (`CWE-770`, CVSS `7.5`).
- **Production dependencies (`@mad-scientist/adapters`):** `@mad-scientist/core` and `zod` (`^4.6.7`).
- **Production dependencies (`mad-scientist` CLI):** `@clack/prompts`, `@mad-scientist/adapters`, `@mad-scientist/core`, `chalk`, `commander`, `ink`, `ora`, `react`, `zod`.
- **Dev-only advisories (transparent disclosure):** `npm audit` (including devDependencies) reports 6 upstream transitive advisories inside the `tsup` / `vitest` 2.x dev toolchain (`esbuild` / `vitest`). None of these packages ship as runtime dependencies of the pure skill or production `@mad-scientist/core` library.

## 3. Architectural Security Controls

1. **Zero Mandatory Runtime:** The pure skill (`skills/mad-scientist/`) is static Markdown with zero executable scripts, zero network requests, and zero telemetry.
2. **Non-Destructive Installation:** `installer.ts` uses `<!-- MAD-SCIENTIST:START -->` / `<!-- MAD-SCIENTIST:END -->` marker blocks and preserves surrounding user rules in `CLAUDE.md`, `AGENTS.md`, and `GEMINI.md` on both install and uninstall.
3. **Symlink & Boundary Protection:** `path-guard.ts` canonicalizes paths with `realpathSync`, rejects null bytes, and blocks directory traversal and symlink escapes outside the workspace root.
4. **No Hidden Shell Interpolation:** CLI tests and installation tests avoid unsafe shell interpolation where direct argument arrays apply (`execFileSync`).
5. **Local-Only Storage:** All `.mad-scientist/` files stay strictly inside the developer's repository with zero cloud uploads or background daemons.
