# Worked Protocol Example — Technical Documentation

- **Scenario:** Preventing broken links and unverified claims as the repo evolves.
- **Automation:** `node scripts/validate-docs-links.mjs` scans every Markdown file across root, `docs/`, `skills/`, `adapters/`, and `benchmarks/` and exits non-zero on any dead relative link.
- **Result:** Automated link checks passed with zero broken links across all documentation files.
