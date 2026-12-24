# Windsurf Integration

- **Skill location:** `.windsurf/skills/mad-scientist/SKILL.md`
- **Workspace rule:** `.windsurf/rules/mad-scientist.md` (`trigger: model_decision`)
- **Legacy fallback:** `.windsurfrules` (unstructured plain text)

## Install
```bash
mad-scientist install --agent windsurf --target .
```

## Activate
Mention Mad Scientist mode in Cascade chat or paste the Quick Start prompt from [activation-examples.md](../activation-examples.md).

## Verified Limitations
- Workspace rule files are capped at `12,000` characters (`6,000` chars for global rules).
