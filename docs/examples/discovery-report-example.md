# Example Discovery Report (Real Lab Case)

> Derived from real engineering findings verified during `mad-scientist` v0.1.0 → v0.9.0 development.

- **Generated from:** Verified local engineering runs
- **Storage Mode:** `persistent (.mad-scientist/)` / repository history

## Key Verified Discoveries

1. **Alphabetical workspace builds break DTS resolution** (`finding`) — Running `npm run build --workspaces` runs `adapters` before `core`, failing DTS compilation. Explicit topological ordering (`core` → `adapters` → `cli`) fixes it deterministically.
2. **Zod v4 strict `.default()` typing** (`finding`) — Upgrading `zod` from `3.x` to `4.6.7` eliminated production advisory `GHSA-mrhx-c7xc-m3w5` (`npm audit --omit=dev` → `0 vulnerabilities`). Nested object defaults require `.prefault({})` instead of `.default({})` in Zod v4.
3. **Standalone CLI packaging** (`architectural_decision`) — Bundling `skills/mad-scientist/` into `packages/cli/skills/` at build time allows `mad-scientist install` and `mad-scientist doctor` to work from an isolated npm tarball outside the monorepo.

## Known Limitations
- Raw model token usage is not exposed by all coding-agent hosts; reports mark unavailable metrics honestly rather than estimating them.
- Interactive Ink dashboard (`mad-scientist lab`) requires a TTY and falls back to plain-text summary in CI/pipes.
