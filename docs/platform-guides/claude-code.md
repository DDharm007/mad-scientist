# Claude Code Integration

- **Skill location:** `.claude/skills/mad-scientist/SKILL.md`
- **Project rule pointer:** `CLAUDE.md` (marker-delimited block)
- **Progressive disclosure:** Supported natively (name/description loaded upfront; body loaded on demand)
- **Slash command:** `/mad-scientist` (matching directory name)

## Install
```bash
mad-scientist install --agent claude-code --target .
```

## Activate
Type `/mad-scientist` in Claude Code or paste the copy-paste prompt from [activation-examples.md](../activation-examples.md).

## Verified Limitations
- `CLAUDE.md` stays permanently in context — keep only the thin pointer block there.
- Keep `SKILL.md` under 500 lines.
