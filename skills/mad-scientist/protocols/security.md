# Engineering Protocol — Security Engineering

## Scientific Objective
Threat-model real attack surfaces, validate boundaries adversarially, and eliminate unsafe defaults before release.

## Core Threat Checklist
1. **Workspace & path boundaries:** Canonicalize paths, reject null bytes, block `..` traversal and symlink escapes outside approved roots.
2. **Input validation:** Validate untrusted inputs at every boundary using strict schemas (e.g., Zod) and explicit size limits.
3. **Secret hygiene:** Never hardcode credentials, log raw tokens, or persist secrets into JSONL/reports/git history. Redact proactively.
4. **Injection defense:** Parameterize SQL, escape HTML/DOM output, avoid shell string interpolation (`execFile` with arg arrays over shell strings).
5. **Least privilege & destructive guards:** Avoid broad destructive commands; confirm or guard irreversible operations.
6. **Supply chain:** Keep dependencies minimal and review audit advisories honestly.

## Experimental Tactics
- Test negative/adversarial inputs explicitly (`../../etc/passwd`, oversized payloads, malformed JSON, fake `sk-...` tokens, invalid auth states).
- Verify that error messages fail closed and do not leak secrets or internal stack traces.

## Verification Gate
- [ ] Negative security tests executed and passing.
- [ ] Repository secret scan clean (zero live keys/tokens committed).
- [ ] Dependency audit run and any remaining advisories transparently assessed.
