# Universal Architecture

> **STEP 02 — System Architecture & Layer Boundaries**

## 1. Hybrid Skill-First Architecture

MAD SCIENTIST separates its **zero-dependency core methodology** from its **optional TypeScript tooling**. A developer can stop at Layer 1 (Pure Skill) and still receive the full behavioral transformation.

```mermaid
flowchart TB
    subgraph L1["Layer 1: Pure Skill (Zero Runtime Required)"]
        SKILL["skills/mad-scientist/SKILL.md"]
        ENG["engines/*.md (9 Engine Guides)"]
        PROTO["protocols/*.md (10 Domain Protocols)"]
        TMPL["templates/*.md (4 Record Templates)"]
        SKILL --> ENG
        SKILL --> PROTO
        SKILL --> TMPL
    end

    subgraph L2["Layer 2: Platform Adapters"]
        ADP_REG["@mad-scientist/adapters"]
        CC["Claude Code (.claude/skills + CLAUDE.md)"]
        CX["OpenAI Codex (.agents/skills + AGENTS.md)"]
        AG["Antigravity (.agents/skills + GEMINI.md)"]
        CU["Cursor (.cursor/skills + .cursor/rules/*.mdc)"]
        WS["Windsurf (.windsurf/skills + .windsurf/rules/*.md)"]
        UN["Universal (AGENTS.md + portable bundle)"]
        ADP_REG --> CC
        ADP_REG --> CX
        ADP_REG --> AG
        ADP_REG --> CU
        ADP_REG --> WS
        ADP_REG --> UN
    end

    subgraph L3["Layer 3: Optional Core Toolkit (@mad-scientist/core)"]
        SCHEMAS["Zod Schemas & Domain Types"]
        ENG_TS["Deterministic Engine Logic"]
        SEC["Security Guards (Path, Secret, Destructive, Limits)"]
        STORE["JSONL + Markdown Storage & In-Memory Fallback"]
        REP["Report Generator"]
        SCHEMAS --> ENG_TS
        SEC --> STORE
        ENG_TS --> STORE
        STORE --> REP
    end

    subgraph L4["Layer 4: Optional CLI (mad-scientist)"]
        CLI["Commander.js Entrypoint"]
        INK["Ink Lab Dashboard (TTY) / Plain Fallback"]
        CMDS["init | install | doctor | status | lab | experiments | report | config | uninstall"]
        CLI --> CMDS
        CMDS --> INK
    end

    subgraph L5["Layer 5: Local Project Storage (.mad-scientist/)"]
        CFG["config.json"]
        EXP["experiments.jsonl"]
        HYP["hypotheses.jsonl"]
        DISC["discoveries.jsonl"]
        ACT["activity.jsonl"]
        JRN["journal.md"]
    end

    L2 --> L1
    L3 -.->|"mirrors"| L1
    L4 --> L3
    L4 --> L2
    L3 --> L5
```

---

## 2. Dependency Direction Rules

Dependencies flow strictly **downward** to preserve modularity and prevent circular coupling:

1. `skills/mad-scientist/` depends on **nothing**. Pure Markdown + YAML frontmatter.
2. `packages/core` (`@mad-scientist/core`) depends only on `zod` and Node.js built-ins. It has zero CLI or UI dependencies.
3. `packages/adapters` (`@mad-scientist/adapters`) depends on `@mad-scientist/core`, `zod`, and Node.js built-ins. It owns platform detection, installation, validation, and uninstallation.
4. `packages/cli` (`mad-scientist`) depends on `@mad-scientist/core`, `@mad-scientist/adapters`, and terminal UI libraries (`commander`, `@clack/prompts`, `chalk`, `ora`, `ink`, `react`, `zod`).

---

## 3. Directory Layout

```text
mad-scientist/
├── skills/
│   └── mad-scientist/              # Standalone portable skill bundle
│       ├── SKILL.md                # Entrypoint (< 500 lines, YAML frontmatter)
│       ├── engines/                # Progressive-disclosure engine guides
│       ├── protocols/              # 10 specialized engineering protocols
│       └── templates/              # Markdown record & report templates
├── adapters/                       # Reference static adapter templates
├── packages/
│   ├── core/                       # @mad-scientist/core (schemas, engines, storage, security)
│   ├── adapters/                   # @mad-scientist/adapters (detector, installer, validator)
│   └── cli/                        # mad-scientist CLI (9 commands + Ink dashboard)
├── benchmarks/                     # Controlled comparative benchmark suite
│   ├── SPECIFICATION.md            # Frozen Solstice Stays specification
│   ├── EVALUATION_RUBRIC.md        # Weighted scoring rubric
│   ├── solstice-stays/             # baseline/ and mad-scientist/ apps
│   ├── evaluator/                  # Automated Playwright + axe-core evaluator
│   └── evidence/                   # Raw JSON logs & real screenshots
├── docs/                           # Architecture, guides, reports, visual assets
├── scripts/                        # Validation, security, and perf scripts
└── tests/                          # Cross-package integration & install validation
```

---

## 4. Storage Design

MAD SCIENTIST starts with **plain-text local files** under `.mad-scientist/`:

- `config.json` — Zod-validated lab configuration (personality intensity, persistence budget, security settings).
- `experiments.jsonl` — Append-only experiment records (`EXP-NNN`).
- `hypotheses.jsonl` — Append-only hypothesis records and state transitions (`HYP-NNN`).
- `discoveries.jsonl` — Verified findings, architectural decisions, and known limitations.
- `activity.jsonl` — Real CLI and agent-recorded activity events (never fabricated reasoning traces).
- `journal.md` — Human-readable narrative research log.

### Why JSONL instead of SQLite?
- Zero native binaries or platform-specific compilation issues on Windows, macOS, and Linux.
- Human-readable, diff-friendly, grep-friendly, and trivially recoverable if a single line is malformed.
- Adequate performance for project-scale experiment histories (thousands of records). SQLite is deferred until measured requirements justify it.

### Graceful Session-Only Fallback
If the filesystem is read-only or the user chooses not to initialize `.mad-scientist/`, the core skill continues in session memory and `@mad-scientist/core` exposes `InMemoryLabStorage` implementing the exact same interface as `FileLabStorage`.

---

## 6. Optional Polyglot Backend Engines (`backends/`)

While **the primary product (`SKILL.md` + `skills/mad-scientist/`) stays 100% pure Markdown**, developers may optionally enable two zero-external-dependency backend engines bridged automatically via `packages/core/src/backends/bridge.ts`:

- **Rust Engine Accelerator (`backends/rust-engine/`)** — Zero-crate Rust binary providing FIPS 180-4 SHA-256 experiment fingerprinting, streaming JSONL validation/corruption scanning, secret-pattern scanning, and native adaptive persistence decisions.
- **Python Scientific Analytics (`backends/python-analytics/`)** — Stdlib-only Python 3.10+ package providing Bayesian log-odds hypothesis confidence updating, benchmark weighted scoring with uncertainty reporting, and Jaccard failure clustering.

If neither Rust nor Python is installed/built, `@mad-scientist/core` falls back cleanly to pure TypeScript — and the pure `SKILL.md` skill requires none of them.

## 5. Honest Observability Contract

The CLI and toolkit **never claim to inspect hidden model chain-of-thought**. All displayed metrics come strictly from:
1. Actual records written to `.mad-scientist/*.jsonl`.
2. Actual config files and skill/adapter files on disk.
3. Actual test, build, or security check outputs executed by the user or agent.
