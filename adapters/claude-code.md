# Claude Code Adapter

Copy `skills/mad-scientist/` into `.claude/skills/mad-scientist/` (or run `mad-scientist install --agent claude-code`).

Add the block below to your project's `CLAUDE.md`:

```markdown
<!-- MAD-SCIENTIST:START -->
## Mad Scientist Skill (On-Demand)

When the user asks to activate **Mad Scientist** mode or tackle complex investigation, debugging, architecture, or experimental engineering tasks, read `.claude/skills/mad-scientist/SKILL.md` and follow its methodology.

- Use progressive disclosure; load only relevant `engines/` and `protocols/` files.
- Keep experiments isolated and reversible. Never fabricate tests or evidence.
- If `.mad-scientist/` exists, read prior discoveries and record new findings.
<!-- MAD-SCIENTIST:END -->
```
