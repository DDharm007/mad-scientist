# Cursor Integration

- **Skill location:** `.cursor/skills/mad-scientist/SKILL.md`
- **Project rule:** `.cursor/rules/mad-scientist.mdc` (`alwaysApply: false` + `description`)
- **Universal fallback:** `AGENTS.md`

## Install
```bash
mad-scientist install --agent cursor --target .
```

## Activate
Reference the `mad-scientist` rule/skill in Agent Chat or paste the activation prompt.

## Verified Limitations
- Files inside `.cursor/rules/` **must** use the `.mdc` extension with YAML frontmatter; plain `.md` files are ignored.
