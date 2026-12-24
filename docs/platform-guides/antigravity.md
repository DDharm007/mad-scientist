# Google Antigravity Integration

- **Skill location:** `.agents/skills/mad-scientist/SKILL.md`
- **Project rule pointer:** `GEMINI.md` (well under the 24,000-byte per-file rule limit)
- **Progressive disclosure:** Supported natively (workspace `.agents/skills/` discovered automatically)

## Install
```bash
mad-scientist install --agent antigravity --target .
```

## Activate
Reference `mad-scientist` in your prompt or paste the Quick Start prompt from [activation-examples.md](../activation-examples.md).

## Verified Limitations
- Each rule file is capped at `24,000` bytes.
- Always-on and global rules share a `20,000`-token rules budget.
