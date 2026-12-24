# Worked Protocol Example — Testing & QA

- **Scenario:** Ensuring pure skill works with zero CLI dependencies.
- **Test Design:** `tests/integration/lifecycle.test.ts` copies ONLY `skills/mad-scientist/` into an empty temp directory with zero `node_modules` and validates frontmatter, line count, and every internal Markdown link.
- **Result:** Standalone skill validation and full 9-command CLI lifecycle tests both pass cleanly.
