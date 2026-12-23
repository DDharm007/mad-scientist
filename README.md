<div align="center">

<img src="./docs/assets/banner.png" alt="MAD SCIENTIST — AI Agent Skill (SKILL.md) featuring an AI robotic mad scientist" width="100%" />

### **QUESTION EVERYTHING. EXPERIMENT RELENTLESSLY. PROVE YOUR DISCOVERIES.**

A pure Markdown **AI Agent Skill** ([`SKILL.md`](./SKILL.md)) that transforms conventional AI coding agents into intellectually restless, hypothesis-driven, evidence-verified experimental engineers. **Not a required CLI tool or framework** — works out of the box with zero runtime.

[![License: MIT](https://img.shields.io/badge/License-MIT-0284C7.svg)](./LICENSE)
[![Skill Manifest](https://img.shields.io/badge/SKILL.md-Agent%20Skills%20Standard-0D9488.svg)](./SKILL.md)
[![Version](https://img.shields.io/badge/version-v1.0.0-059669.svg)](https://github.com/DDharm007/mad-scientist/releases/tag/v1.0.0)
[![Prod Audit](https://img.shields.io/badge/prod%20audit-0%20vulnerabilities-10B981.svg)](./docs/security-audit.md)
[![Agents](https://img.shields.io/badge/agents-Claude%20Code%20%7C%20Codex%20%7C%20Antigravity%20%7C%20Cursor%20%7C%20Windsurf-4F46E5.svg)](#-supported-agents)

[**Quick Start Prompt**](#-quick-start-copy--paste-prompt) · [**Root `SKILL.md`**](./SKILL.md) · [**How It Works**](#-how-it-works) · [**Benchmark Results**](#-scientific-benchmark) · [**Optional Engines**](#-optional-companion-engines--cli) · [**Skill Directory Guide**](./docs/skill-directory-guide.md)

</div>

---

## ⚡ Quick Start: Copy & Paste Prompt

Install this **skill** in seconds (no runtime required):

```bash
# Automatic Skill Directory install (compatible agents)
npx skills add DDharm007/mad-scientist
```

*Or simply copy [`SKILL.md`](./SKILL.md) / [`skills/mad-scientist/`](./skills/mad-scientist/SKILL.md) into your project.*

Then paste this prompt into your AI coding agent:

```text
Load and activate the Mad Scientist skill (SKILL.md).
Adopt its full personality: intellectually restless, curious, sharp,
expressive, and brutally honest — never cartoonish or repetitive.

Activate the Five Intelligence Engines (Personality, Investigation,
Experimentation, Critical Intelligence, and Verification) and load only the
engine guides and engineering protocols relevant to this task.

Throughout this project:
1. Investigate the repository, architecture, dependencies, and unknowns first.
2. Develop falsifiable hypotheses instead of blindly trusting your first guess.
3. Run isolated, reversible experiments and never repeat failed attempts unchanged.
4. Independently challenge your own work for real, evidence-backed weaknesses.
5. Verify meaningful results with real tests, builds, or measurements.
6. Use adaptive stopping — never loop infinitely or fabricate evidence.
7. Preserve valuable existing work and report limitations honestly.

Start right now by investigating my project and reporting your initial findings.
```

> **Platform shortcuts:**
> - **Claude Code:** Place `skills/mad-scientist/` in `.claude/skills/mad-scientist/` and type `/mad-scientist`.
> - **OpenAI Codex:** Place in `.agents/skills/mad-scientist/` and reference `mad-scientist` (pointer in `AGENTS.md`).
> - **Google Antigravity:** Place in `.agents/skills/mad-scientist/` (pointer in `GEMINI.md`).
> - **Cursor:** Place in `.cursor/skills/mad-scientist/` + `.cursor/rules/mad-scientist.mdc`.
> - **Windsurf:** Place in `.windsurf/skills/mad-scientist/` + `.windsurf/rules/mad-scientist.md`.

---

## 🧪 What Is Mad Scientist?

**MAD SCIENTIST is an AI Agent Skill — not a tool you have to install and manage.**

Its primary artifact is a portable, open-standard [`SKILL.md`](./SKILL.md) (paired with progressive-disclosure guides under [`skills/mad-scientist/`](./skills/mad-scientist/)) that teaches your existing AI coding agent a **scientific engineering methodology**:

- When something works, it asks *"Wait — does it survive edge cases, slow states, and a reload?"*
- When something fails, it classifies *why*, checks whether it already tried that approach, and forms a genuinely *new* hypothesis.
- Before declaring victory, it runs an adversarial self-criticism pass across 8 engineering dimensions and backs every claim with real command output or measurements.

Automatic indexing by Skill Directories (`skillsdirectory.com`, `skills.sh`, `skillsmp.com`, `skillmd.dev`) is supported out of the box via root [`SKILL.md`](./SKILL.md) — see [docs/skill-directory-guide.md](./docs/skill-directory-guide.md).

---

## 🎯 Purpose of Mad Scientist

Conventional task-oriented coding workflows optimize for **plausible completion**:

- Trusting the first hypothesis that seems to explain a bug.
- Treating *"it compiled"* or *"no syntax error"* as verified correctness.
- Repeating slight variations of the same failed patch without learning anything.
- Skipping responsive, accessibility, security, and failure-path verification.

Mad Scientist exists to replace **completion bias** with **experimental engineering discipline** — without slowing down trivial edits or creating runaway loops.

---

## 🔬 How It Works

```mermaid
flowchart LR
    D["Discovery"] --> I["Investigation"]
    I --> H["Hypothesis\n(Falsifiable)"]
    H --> E["Experiment\n(Isolated & Reversible)"]
    E --> O["Observation\n(Real Evidence)"]
    O --> C["Critical Evaluation\n(8 Dimensions)"]
    C -->|"Defects found /\nLow confidence"| F["Failure Intelligence\n& Adaptive Pivot"]
    F --> H
    C -->|"No blocking defects"| R["Reproduction"]
    R --> V["Verification\n(Evidence Gate)"]
    V --> IM["Improvement or\nAdaptive Stop"]
```

An **Adaptive Persistence Controller** governs every feedback loop using seven signals (complexity, remaining defects, marginal expected gain, evidence strength, iterations run, resource cost, regression risk) and five valid stopping conditions: `verified_complete`, `diminishing_returns`, `budget_exhausted`, `blocked_external`, and `high_regression_risk`.

---

## ⚖️ Generic AI vs. Mad Scientist

```mermaid
flowchart TB
    subgraph Generic["Conventional Coding Agent"]
        G1["Read prompt"] --> G2["First guess"]
        G2 --> G3["Edit & run once"]
        G3 --> G4["Looks green -> Stop"]
    end

    subgraph Sci["Mad Scientist Agent"]
        S1["Investigate repo & unknowns"] --> S2["Competing hypotheses"]
        S2 --> S3["Scoped reversible experiment"]
        S3 --> S4["Failure taxonomy & anti-repetition"]
        S4 --> S5["Adversarial 8-dim critique"]
        S5 --> S6["Evidence-gated verification"]
        S6 -->|"Gap remains + budget"| S2
        S6 -->|"Verified"| S7["Honest report & stop"]
    end
```

| Dimension | Generic AI Workflow | Mad Scientist Skill |
| :--- | :--- | :--- |
| **Starting move** | Jumps straight to editing | Maps topology, invariants, assumptions & unknowns first |
| **First implementation** | Treated as final unless user pushes back | Challenged across 8 dimensions for real weaknesses |
| **Debugging** | Reactive patch-and-hope | Minimal repro → competing hypotheses → bisection → regression test |
| **Repeated failures** | Often retries the same strategy | SHA-256 experiment fingerprinting blocks unchanged repeats |
| **Verification** | *"Should work"* / single happy-path run | Evidence hierarchy (`test > build > runtime > trace`) & repro checklist |
| **Stopping rule** | Stops when code runs | Stops on `verified_complete`, `diminishing_returns`, or hard budget |

---

## ✨ Advantages of Mad Scientist

- **Pure-skill portability** — Works immediately as standalone Markdown (`SKILL.md`) with zero runtime dependencies.
- **Persistent experimentation** — Tracks `EXP-NNN` records with expected vs. actual outcomes and concrete evidence.
- **Deeper investigation** — Surfaces edge cases, timezone/DST bugs, SVG ID collisions, and tampered state early.
- **Anti-repetition failure analysis** — Classifies failures across 9 categories and forces alternative hypotheses after repeats.
- **Independent self-criticism** — Flags only real, evidence-backed defects (no invented nitpicks).
- **Scientific memory** — Optional `.mad-scientist/` JSONL files preserve past findings with graceful session-only fallback.
- **Reproducible verification** — Prohibits claiming unrun tests, fake benchmarks, or hidden reasoning observability.
- **Built-in safety guards** — Path traversal/symlink defense, automatic secret redaction, destructive command checks, and record caps.

---

## 🤖 Supported Agents

| Agent | Skill Path | Rule Pointer | Progressive Disclosure | Verified Notes |
| :--- | :--- | :--- | :---: | :--- |
| **Claude Code** | `.claude/skills/mad-scientist/` | `CLAUDE.md` | Yes | Supports `/mad-scientist`; `SKILL.md` `< 500` lines ([guide](./docs/platform-guides/claude-code.md)) |
| **OpenAI Codex** | `.agents/skills/mad-scientist/` | `AGENTS.md` | Yes | Agent Skills YAML standard; plain `AGENTS.md` ([guide](./docs/platform-guides/codex.md)) |
| **Google Antigravity** | `.agents/skills/mad-scientist/` | `GEMINI.md` | Yes | Rule pointer well under `24,000`-byte cap ([guide](./docs/platform-guides/antigravity.md)) |
| **Cursor** | `.cursor/skills/mad-scientist/` | `.cursor/rules/mad-scientist.mdc` | Yes | Uses `.mdc` + `alwaysApply: false` ([guide](./docs/platform-guides/cursor.md)) |
| **Windsurf** | `.windsurf/skills/mad-scientist/` | `.windsurf/rules/mad-scientist.md` | Yes | Uses `trigger: model_decision`; `< 12,000` chars ([guide](./docs/platform-guides/windsurf.md)) |
| **Universal / Other** | `SKILL.md` or `skills/mad-scientist/` | `AGENTS.md` | Prompt fallback | Zero host-specific assumptions; session-only memory |

> *Platform testing disclosure:* Automated adapter install/idempotency/uninstall tests executed live on **Windows (`win32-x64`, Node `v24.21.0`)**. macOS and Linux CI validation is configured in [`.github/workflows/ci.yml`](./.github/workflows/ci.yml).

---

## 📊 Scientific Benchmark

We conducted a controlled, honest comparative benchmark building **Solstice Stays** (an original fictional vacation rental marketplace with 14 mandatory features, 12+ properties, and offline SVG architecture scenes) using the exact same model (**Gemini Neon (High)**), frozen specification ([SPECIFICATION.md](./benchmarks/SPECIFICATION.md)), and rubric ([EVALUATION_RUBRIC.md](./benchmarks/EVALUATION_RUBRIC.md)).

### Weighted Score Results (`N=1` Controlled Trial)

| Metric | Weight | Generic Baseline | Mad Scientist | Delta |
| :--- | :---: | :---: | :---: | :---: |
| Functional completeness | 25% | 100 | 100 | 0 |
| Visual quality *(blind PNG review)* | 20% | 74 | **86** | **+12** |
| Interaction correctness | 15% | 100 | 100 | 0 |
| Code quality | 15% | 88 | **96** | **+8** |
| Responsive behaviour | 10% | 86 | **94** | **+8** |
| Accessibility (`@axe-core/playwright`) | 5% | 76 | **88** | **+12** |
| Performance (bundle + load) | 5% | **96** | 93 | −3 |
| Reliability (console + page errors) | 5% | **100** | 88 | −12 |
| **Weighted Total** | **100%** | **90.20** | **94.45** | **+4.25** |

*Trade-offs & honest limitations:* Mad Scientist took **`648s`** vs Baseline's **`485s`** (`+33.6%`), produced a slightly larger gzip bundle (`127.16 KB` vs `121.17 KB`), and missed an inline SVG favicon causing **1 console 404** (`/favicon.ico`). Token usage was unavailable from the host harness. Full evidence and raw JSON live in [benchmarks/BENCHMARK_REPORT.md](./benchmarks/BENCHMARK_REPORT.md).

### Real Screenshots (Playwright Captures)

| Generic Baseline (`1440×900`) | Mad Scientist (`1440×900`) |
| :---: | :---: |
| ![Baseline desktop landing](./docs/assets/benchmark/baseline-desktop-landing.png) | ![Mad Scientist desktop landing](./docs/assets/benchmark/mad-scientist-desktop-landing.png) |
| ![Baseline desktop detail](./docs/assets/benchmark/baseline-desktop-detail.png) | ![Mad Scientist desktop detail](./docs/assets/benchmark/mad-scientist-desktop-detail.png) |

---

## 🧩 Optional Companion Engines & CLI

> **Completely optional — NOT required to use the Mad Scientist skill.**
> Pure `SKILL.md` requires zero runtime. If you want local lab persistence, terminal dashboards, native-speed scanning, or Bayesian analytics, this repository also ships optional companion backends:

| Optional Layer | Location | Language | Capabilities |
| :--- | :--- | :--- | :--- |
| **Rust Engine Accelerator** | [`backends/rust-engine/`](./backends/rust-engine/) | Rust (0 external crates) | FIPS 180-4 SHA-256 experiment fingerprinting, streaming JSONL validation & corruption scanner, secret-pattern scanner, native adaptive persistence decision engine |
| **Python Scientific Analytics** | [`backends/python-analytics/`](./backends/python-analytics/) | Python 3.10+ (stdlib only) | Bayesian log-odds hypothesis confidence updating, benchmark weighted scoring & uncertainty intervals, Jaccard failure clustering |
| **TypeScript Core & Polyglot Bridge** | [`packages/core/`](./packages/core/) | TypeScript (Zod v4) | Domain schemas, engine classes, JSONL storage + in-memory fallback, security guards, automatic Rust/Python bridge with pure-TS fallback |
| **Platform Adapters** | [`packages/adapters/`](./packages/adapters/) | TypeScript | Detection, non-destructive marker-merged installation, validation & clean uninstall across 6 agents |
| **Optional Lab CLI** | [`packages/cli/`](./packages/cli/) | TypeScript / Ink | 9 commands: `init`, `install`, `uninstall`, `doctor`, `status`, `lab` (lazy-loaded Ink TUI), `experiments`, `report`, `config` |

### Building & Testing Optional Companion Backends

```bash
# Optional TypeScript toolkit & CLI
npm install && npm run build && npm test

# Optional Rust engine accelerator
cargo test --manifest-path backends/rust-engine/Cargo.toml
cargo build --release --manifest-path backends/rust-engine/Cargo.toml

# Optional Python scientific analytics engine
python -m unittest discover -s backends/python-analytics/tests -v
```

See real CLI stdout captures in [docs/assets/cli-output-captures.md](./docs/assets/cli-output-captures.md), CLI docs in [docs/cli-guide.md](./docs/cli-guide.md), and troubleshooting in [docs/troubleshooting.md](./docs/troubleshooting.md).

---

## 🏗️ Architecture

```mermaid
flowchart TB
    L1["Primary Product: Pure Skill (SKILL.md + skills/mad-scientist/)\n100% Markdown · Zero Runtime · Auto-Indexed by Skill Directories"]
    L2["Optional Platform Adapters (@mad-scientist/adapters)\nClaude Code · Codex · Antigravity · Cursor · Windsurf · Universal"]
    L3["Optional Core Toolkit & Polyglot Bridge (@mad-scientist/core)\nZod v4 · Storage · Security · Auto-Fallback Bridge"]
    RUST["Optional Rust Engine (backends/rust-engine/)\nSHA-256 · JSONL Scanner · Secret Scan · Persistence"]
    PY["Optional Python Analytics (backends/python-analytics/)\nBayesian Updating · Stats · Failure Clustering"]
    L4["Optional Lab CLI (mad-scientist)\n9 Commands · Lazy-Loaded Ink TUI"]
    L5["Local Storage (.mad-scientist/)\nconfig.json · *.jsonl · journal.md"]

    L2 --> L1
    L3 -.->|"optional mirror"| L1
    L3 -.->|"when built"| RUST
    L3 -.->|"when available"| PY
    L4 --> L3
    L4 --> L2
    L3 --> L5
```

- **Five Intelligence Engines:** Personality, Investigation, Experimentation (Hypothesis + Lifecycle + Failure Intelligence + Adaptive Persistence), Critical Intelligence (Self-Criticism), Verification & Scientific Memory.
- **10 Specialized Protocols + Worked Examples:** Architecture, Frontend, UI/UX, Backend, Database, Debugging, Performance, Security, Testing, Documentation ([worked examples](./docs/examples/protocols/debugging-example.md)).
- **Measured CLI Optimization:** Lazy-loading Ink/React/`@clack/prompts` reduced cold CLI startup latency by **26.2%–36.6%** on Windows ([details](./docs/performance-benchmarks.md)).
- Full system boundaries: [docs/architecture.md](./docs/architecture.md).

---

## 🚀 Development & Releases

| Release | Tag / Branch | Highlights |
| :--- | :--- | :--- |
| **v0.1.0** | [`v0.1.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.1.0) | Research foundation, hybrid architecture, npm workspace scaffold |
| **v0.2.0** | [`v0.2.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.2.0) | Personality, Investigation, and Hypothesis engines |
| **v0.3.0** | [`v0.3.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.3.0) | Experimentation lifecycle & fingerprint Failure Intelligence |
| **v0.4.0** | [`v0.4.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.4.0) | Self-Criticism Engine & Adaptive Persistence Controller |
| **v0.5.0** | [`v0.5.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.5.0) | Scientific Memory (JSONL + fallback), Verification Engine & security guards |
| **v0.6.0** | [`v0.6.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.6.0) | 10 specialized engineering protocols + registry |
| **v0.7.0** | [`v0.7.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.7.0) | Universal adapters for 6 coding-agent environments |
| **v0.8.0** | [`v0.8.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.8.0) | 9-command CLI, Ink dashboard, bundled skill tarball & Zod v4 upgrade |
| **v0.9.0** | [`v0.9.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v0.9.0) | Automated validators, E2E lifecycle tests & frozen benchmark spec |
| **v1.0.0** | [`v1.0.0`](https://github.com/DDharm007/mad-scientist/releases/tag/v1.0.0) | Root `SKILL.md` for Skill Directories, light robotic banner, optional Rust & Python backends, controlled benchmark, CI/CD & stable launch |

See [CHANGELOG.md](./CHANGELOG.md) and [ROADMAP.md](./ROADMAP.md).

---

## 🤝 Contributing

Contributions are welcome — bug reports, platform adapters, sharper protocols, Rust/Python engine improvements, honest benchmark replications, and documentation updates!

- Read [CONTRIBUTING.md](./CONTRIBUTING.md), [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md), and [SECURITY.md](./SECURITY.md).
- Open an issue or join [GitHub Discussions](https://github.com/DDharm007/mad-scientist/discussions).

---

## 🔭 Closing

> **"Your AI agent already knows how to code. Give it a scientist's mind."**

**MAD SCIENTIST** — *MIT Licensed* · [Repository](https://github.com/DDharm007/mad-scientist) · [Report an Issue](https://github.com/DDharm007/mad-scientist/issues)
