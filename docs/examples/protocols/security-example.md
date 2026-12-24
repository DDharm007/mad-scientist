# Worked Protocol Example — Security Engineering

- **Scenario:** `npm audit --omit=dev` flagged `GHSA-mrhx-c7xc-m3w5` (`CWE-770`, high) in `zod@3.x`.
- **Remediation:** Upgraded `zod` to `^4.6.7`, adjusted nested defaults to `.prefault({})`, and verified path traversal + secret redaction tests.
- **Verification:** `npm audit --omit=dev --audit-level=high` reports **`0 vulnerabilities`**.
