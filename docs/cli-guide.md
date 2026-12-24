# CLI Reference Guide

The optional `mad-scientist` CLI manages local `.mad-scientist/` records and non-destructive skill installation.

> **Honest Observability:** The CLI reads real `.mad-scientist/` JSONL files, config files, and disk state only. It never claims to observe hidden model chain-of-thought.

## Commands

| Command | Purpose |
| :--- | :--- |
| `mad-scientist init` | Create `.mad-scientist/` (`config.json`, JSONL stores, `journal.md`). Safe on existing labs unless `--force`. |
| `mad-scientist install` | Install `skills/mad-scientist/` and marker-delimited adapter rule pointers (`--agent <ids\|all>`, `--target <dir>`). |
| `mad-scientist uninstall` | Remove installed skill folders and strip pointer blocks while preserving surrounding user rules. |
| `mad-scientist doctor` | Verify Node version, `SKILL.md` frontmatter/links, detected agents, JSONL integrity, and secret hygiene. |
| `mad-scientist status` | Print summary of hypotheses, experiments (confirmed/refuted/active), discoveries, and last recorded event. |
| `mad-scientist lab` | Launch the interactive Ink dashboard (`1-4`/`Tab` tabs, `q` quit); auto-falls back to plain summary when non-TTY or `--no-interactive`. |
| `mad-scientist experiments list` | List recorded experiments (`--status`, `--json`). |
| `mad-scientist experiments show <id>` | Inspect full details for one experiment (e.g., `EXP-001`). |
| `mad-scientist experiments add` | Append a validated experiment record (auto-redacts secret patterns before write). |
| `mad-scientist report` | Generate a Discovery Report in Markdown or JSON (`--format md\|json`, `--output <path>`). |
| `mad-scientist config list\|get\|set\|reset` | Inspect or mutate Zod-validated `.mad-scientist/config.json`. |

## Examples

```bash
# Initialize lab records in a project
mad-scientist init --name my-app

# Record a real experiment
mad-scientist experiments add \
  --title "Topological workspace build order" \
  --problem "adapters DTS build failed before core" \
  --hypothesis "Building core before adapters resolves missing types" \
  --change "Ordered build script core -> adapters -> cli" \
  --expected "All three builds exit 0" \
  --actual "core, adapters, cli built cleanly" \
  --evidence "npm run build exit 0" \
  --conclusion confirmed

# Inspect status, interactive dashboard, and export report
mad-scientist status
mad-scientist lab --no-interactive
mad-scientist report --format md --output docs/discovery-report.md

# Tune personality intensity
mad-scientist config set personality.intensity subtle
```

## Security Guarantees

- `--output` in `report` is strictly bounded to the project root (`path-guard.ts`).
- `experiments add` and all JSONL writes pass through `secret-redactor.ts`.
- Oversized records (`> 64 KB`) and files (`> 10 MB`) are rejected safely.
