# Engineering Protocol — Database Engineering

## Scientific Objective
Protect data integrity, verify query behavior empirically, and guarantee safe reversible schema evolution.

## Investigation Checklist
- Review existing indexes, foreign keys, uniqueness constraints, and transaction isolation assumptions.
- Distinguish additive reversible migrations from destructive migrations (`DROP COLUMN`, type narrowing, lock-heavy rewrites).
- Check for N+1 queries and unbounded `SELECT *` scans.

## Experimental Tactics
- Never assume an index helps — measure with `EXPLAIN` / query plans and realistic cardinality.
- Rehearse migrations with both **apply** and **rollback** steps against non-production data first.
- Enforce critical integrity invariants in the database layer (constraints, transactions), not solely in application code.

## Verification Gate
- [ ] Migration applies cleanly from empty state AND from prior schema version.
- [ ] Rollback procedure is documented and tested when reversible.
- [ ] Parameterized queries used everywhere (zero string-concatenated SQL).
- [ ] Large result sets are paginated or bounded.
