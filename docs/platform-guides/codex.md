# OpenAI Codex Integration

- **Skill location:** `.agents/skills/mad-scientist/SKILL.md`
- **Project rule pointer:** `AGENTS.md` (plain Markdown, no YAML frontmatter)
- **Progressive disclosure:** Supported via Agent Skills standard (`name`, `description`)

## Install
```bash
mad-scientist install --agent codex --target .
```

## Activate
Ask Codex: *"Activate the `mad-scientist` skill from `.agents/skills/mad-scientist/SKILL.md` and start by investigating my project."*

## Verified Limitations
- `name` must be lowercase alphanumeric + hyphens (`<= 64` chars).
- `AGENTS.md` carries no frontmatter trigger modes.
