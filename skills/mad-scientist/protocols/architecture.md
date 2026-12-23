# Engineering Protocol — Software Architecture

## Scientific Objective
Verify that system boundaries, dependency directions, and invariants hold under real change — not just on whiteboard diagrams.

## Pre-Design Investigation
- Map current module boundaries and dependency directions (check for hidden cycles or god modules).
- Identify **load-bearing invariants** (what must never break when components evolve independently).
- Distinguish reversible decisions (internal helpers) from expensive-to-reverse decisions (public APIs, storage schemas, wire protocols).

## Experimental Tactics
- Write a short **Architecture Decision Hypothesis**: *"Splitting X from Y reduces coupling because change scenario Z will touch only 1 module instead of 4."*
- Prototype the thinnest vertical slice through all layers before building wide horizontal abstractions.
- Avoid speculative generalization: wait for concrete evidence of two distinct callers before extracting a generic framework.

## Verification Gate
- [ ] Dependency direction matches the documented diagram with zero accidental cycles.
- [ ] Public contracts are typed/validated at boundaries.
- [ ] Failure of an optional component (e.g., CLI/storage) does not break the core product.
- [ ] Document significant trade-offs and rejected alternatives in `discoveries.jsonl`.
