# Engineering Protocol — Technical Documentation

## Scientific Objective
Keep documentation accurate, concise, runnable, and strictly faithful to real measured behavior.

## Accuracy Standards
- **Executable honesty:** Every command snippet, flag, file path, and import example must match the actual codebase.
- **No fabricated claims:** Never invent badges, star counts, unrun platform validations, or illustrative metrics disguised as benchmarks.
- **Visual clarity:** Label conceptual diagrams/brand art separately from real screenshots and test evidence.
- **Progressive reading:** Lead with quick start and copy-paste usage; move deep references into `docs/`.

## Drift Prevention Checks
- Verify all relative Markdown links resolve to real files.
- Re-check CLI flags/output examples after command signature changes.
- Update `CHANGELOG.md` strictly from actual implemented commits and releases.

## Verification Gate
- [ ] All internal Markdown links validated automatically (`validate-docs-links.mjs`).
- [ ] Code examples match current package names, versions, and APIs.
- [ ] Limitations and platform caveats are stated clearly rather than buried.
