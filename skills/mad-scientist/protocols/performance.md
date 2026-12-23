# Engineering Protocol — Performance Engineering

## Scientific Objective
Optimize only proven bottlenecks with reproducible before/after measurements and explicit budgets.

## Golden Rule
**Measure before you optimize. Measure after you optimize. Discard changes that don't beat noise.**

## Investigation Tactics
- Capture a clean baseline first (median and p95 across multiple runs; separate cold start from warm cache).
- Identify the actual dominant cost (CPU profile, I/O wait, network waterfall, memory allocation, bundle parse time).
- Watch for hidden quadratic loops, unbounded reads, redundant serialization, and unnecessary heavy dependencies.

## Experimental Tactics
- Change one optimization variable at a time and re-run under identical inputs and environment.
- Weigh performance gain against added code complexity and maintainability cost.
- Enforce explicit resource caps (record size, file read size, timeouts, pagination).

## Verification Gate
- [ ] Baseline and post-change metrics recorded with units, sample count, and environment notes.
- [ ] Functional regression tests still pass after optimization.
- [ ] No speculative "micro-optimization" kept without measurable evidence.
