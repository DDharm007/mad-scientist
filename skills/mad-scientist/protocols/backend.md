# Engineering Protocol — Backend Development

## Scientific Objective
Ensure APIs and services uphold strict input contracts, predictable error semantics, idempotency, and safe failure behavior.

## Investigation Checklist
- Verify every external input boundary (HTTP body, query params, headers, CLI flags, env vars) is schema-validated.
- Check authentication **and** authorization independently (who are you vs. may you access *this* resource).
- Map timeout, retry, partial failure, and concurrency behavior.

## Experimental Tactics
- Test malformed payloads, missing fields, oversized bodies, unexpected types, and duplicate submissions.
- Keep error responses structured and helpful for callers without leaking stack traces, filesystem paths, or secrets.
- Prefer explicit timeouts and bounded retries with jitter over hanging sockets or tight retry storms.

## Verification Gate
- [ ] Happy path, validation error (`400`/`422`), auth error (`401`/`403`), and not-found (`404`) paths tested.
- [ ] Retry/idempotency behavior verified for state-mutating operations.
- [ ] Graceful shutdown / cleanup verified for open handles and temp resources.
