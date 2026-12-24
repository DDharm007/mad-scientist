# Skill Directory Indexing Guide

**MAD SCIENTIST** is primarily an **AI Agent Skill (`SKILL.md`)** — not a CLI tool. It conforms directly to the open **Agent Skills specification** (`agentskills.io`) so public skill directories (`skillsdirectory.com`, `skills.sh`, `skillsmp.com`, `skillmd.dev`) can automatically discover and index it from GitHub.

## Why Both Root `SKILL.md` and `skills/mad-scientist/SKILL.md` Exist

| File Path | Purpose |
| :--- | :--- |
| [`SKILL.md`](../SKILL.md) | Repository-root manifest for automatic Skill Directory scrapers and single-repo skill installs (`npx skills add DDharm007/mad-scientist`). |
| [`skills/mad-scientist/SKILL.md`](../skills/mad-scientist/SKILL.md) | Self-contained folder-per-skill bundle ready to copy into `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, or `.windsurf/skills/`. |

Both files are validated automatically on every build by `node scripts/validate-skill.mjs` to guarantee:

- Valid YAML frontmatter (`name: mad-scientist`, concise `description` under 200 characters, `version`, `license`, `metadata`).
- Strictly under the `500`-line progressive-disclosure budget.
- Zero broken relative links to `engines/`, `protocols/`, and `templates/`.
- Zero mandatory runtime, Python, Rust, or CLI dependencies.

## One-Line Skill Install (Compatible Directories)

```bash
npx skills add DDharm007/mad-scientist
```

Or copy `skills/mad-scientist/` directly into your agent's skills folder — no packages or runtime required.
