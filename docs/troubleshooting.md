# Troubleshooting

## Skill Not Triggering Automatically
- **Claude Code:** Confirm the folder is `.claude/skills/mad-scientist/SKILL.md` (lowercase hyphenated folder name matches `name:` in frontmatter). Run `/mad-scientist` explicitly or paste the activation prompt.
- **Cursor:** Plain `.md` files inside `.cursor/rules/` are ignored. Ensure the rule file is `.cursor/rules/mad-scientist.mdc` with valid YAML frontmatter (`description`, `alwaysApply`).
- **Windsurf:** Confirm `.windsurf/rules/mad-scientist.md` has `trigger: model_decision` and stays under `12,000` characters.
- **Codex / Antigravity:** Ensure `SKILL.md` lives at `.agents/skills/mad-scientist/SKILL.md` and `AGENTS.md` / `GEMINI.md` contains the pointer block.

## `mad-scientist doctor` Reports Malformed JSONL
One or more lines in `.mad-scientist/*.jsonl` failed JSON or Zod schema validation. The CLI skips malformed lines cleanly instead of crashing. Inspect the flagged file, fix or remove the truncated line, and re-run `mad-scientist doctor`.

## `mad-scientist lab` Doesn't Show Interactive UI
Interactive Ink rendering requires a TTY (`process.stdout.isTTY === true`). In CI pipelines, redirected output, or non-TTY shells, `lab` automatically prints a clean plain-text laboratory summary (same output as `mad-scientist lab --no-interactive`).

## Path Boundary or Secret Warnings
- `report --output` rejects paths containing `..` or escaping the project directory by design.
- `doctor` flags credential-like strings (`sk-...`, `ghp_...`, `AKIA...`, private keys) inside `.mad-scientist/`. Remove any real credential immediately and rotate it if exposed.

## Build Order Error in Monorepo
Always run `npm run build` from the repository root (builds `@mad-scientist/core` → `@mad-scientist/adapters` → `mad-scientist` in topological order).
