# CLI Performance Benchmarks

> **Environment:** Windows (`win32-x64`), Node.js `v24.21.0`
> **Method:** `node scripts/benchmark-cli-perf.mjs` (5 cold child-process runs per command; median reported)

## Real Optimization Experiment — Lazy-Loading Terminal UI Dependencies

### Hypothesis
Top-level static imports of `ink`, `react`, and `@clack/prompts` added unnecessary startup overhead to non-interactive CLI commands (`--version`, `doctor`, `status`, `experiments list`). Dynamically importing them inside `runLab()` and `runInstall()` only when interactive TTY mode is requested should measurably reduce median cold startup latency.

### Measured Before vs. After (Actual Outputs)

| Command | Before (Median ms) | After (Median ms) | Delta | Min / Max (After) |
| :--- | :---: | :---: | :---: | :---: |
| `mad-scientist --version` | `1750.6` | **`1110.2`** | **−36.6%** | `1087.8 / 1306.5` |
| `mad-scientist doctor --json` | `1653.3` | **`1110.8`** | **−32.8%** | `1094.4 / 1151.3` |
| `mad-scientist status --json` | `1566.2` | **`1103.2`** | **−29.6%** | `1095.9 / 1119.0` |
| `mad-scientist experiments list --json` | `1505.6` | **`1111.5`** | **−26.2%** | `1101.5 / 1151.6` |

- **Benchmark runner RSS:** `50.3 MB` (after) vs. `50.4 MB` (before).
- **Bundle split verified:** `tsup` split `LabDashboard-*.js` (~4.1 KB) out of `bin.js` (dropped from `31.56 KB` to `27.60 KB`).
- **Remaining floor:** ~`1.1s` median cold subprocess time on this Windows host reflects Node.js process startup plus `@mad-scientist/core` / `zod` v4 ESM module loading (and Windows Defender/NTFS file checks).

## Limitations
- Measured on a single Windows workstation (`N=5` runs per command). Linux and macOS startup timings will differ and are not claimed here without separate measurement.
- Pure skill usage (`skills/mad-scientist/SKILL.md`) incurs **0 ms** CLI overhead because it requires no runtime process.
