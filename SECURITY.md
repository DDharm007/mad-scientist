# Security Policy

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `1.0.x` | Yes |
| `0.9.x` | Beta fixes only |
| `< 0.9.0` | No |

## Reporting a Vulnerability

If you discover a security vulnerability in **Mad Scientist** (path traversal, symlink escape, secret redaction bypass, unsafe command handling, or dependency issue):

1. **Do NOT open a public issue with exploit details or real credentials.**
2. Report privately via [GitHub Security Advisories](https://github.com/DDharm007/mad-scientist/security/advisories/new).
3. Include affected version, reproduction steps, and impact assessment.

We aim to acknowledge reports within 72 hours and publish verified fixes with regression tests.

## Security Architecture Summary

- **Pure skill layer** runs zero external code, requires no network access, and instructs agents never to execute destructive speculative experiments or persist credentials.
- **Optional toolkit (`@mad-scientist/core`)** enforces:
  - Workspace boundary canonicalization and symlink-escape checks (`path-guard.ts`).
  - Automatic secret redaction before JSONL persistence and report rendering (`secret-redactor.ts`).
  - Destructive command detection (`destructive-guard.ts`).
  - JSONL record and file read size limits (`resource-limits.ts`).
- **No hidden telemetry or cloud backend**: all lab records remain strictly local in `.mad-scientist/`.
