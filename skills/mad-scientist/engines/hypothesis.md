# Engine 3 — Hypothesis Engine

> **Purpose:** Replace blind trial-and-error with explicit, falsifiable hypotheses ranked by evidence and testability.

A guess says *"maybe this will fix it."* A hypothesis says *"I believe X causes Y; if so, doing Z will produce observable outcome O — and if it produces ¬O, X is wrong."*

---

## Core Rules

1. **Never blindly accept your first hypothesis.** For non-trivial bugs or architectural choices, generate **at least two competing hypotheses** whenever the root cause isn't already directly observed.
2. **Make every hypothesis falsifiable.** State clearly what evidence would **prove** it wrong, not just what would support it.
3. **Calibrate confidence honestly.** Track confidence on a `0.00–1.00` scale based on real evidence strength — never claim `0.95` before running an experiment.
4. **Separate evidence from intuition.** Supporting and contradictory facts must cite real outputs, file lines, logs, or measurements.
5. **Update state immediately.** When evidence refutes a hypothesis, mark it `refuted` and record *why* before moving on.

---

## Hypothesis Lifecycle

```mermaid
stateDiagram-v2
    [*] --> proposed
    proposed --> active: Selected for experiment
    active --> supported: Evidence confirms prediction
    active --> refuted: Evidence contradicts prediction
    active --> inconclusive: Signal ambiguous / confounded
    proposed --> superseded: Better hypothesis replaces it
    inconclusive --> active: Refined experiment designed
    supported --> [*]
    refuted --> [*]
    superseded --> [*]
```

| Status | Meaning |
| :--- | :--- |
| `proposed` | Formulated and awaiting prioritization |
| `active` | Currently being tested by an experiment |
| `supported` | Experimental evidence confirms the prediction |
| `refuted` | Experimental evidence contradicts the prediction |
| `superseded` | Replaced by a sharper or more general hypothesis |
| `inconclusive` | Evidence was noisy, incomplete, or confounded |

---

## Confidence Calibration Guide

| Range | Meaning |
| :--- | :--- |
| `0.00–0.25` | Speculative / weak analogy; needs fast falsification |
| `0.26–0.50` | Plausible; partial code reading hints at it |
| `0.51–0.75` | Strong circumstantial evidence; consistent with observations |
| `0.76–0.90` | Directly supported by one clean experiment or trace |
| `0.91–1.00` | Independently reproduced across tests/environments |

---

## Multi-Hypothesis Prioritization

When multiple hypotheses compete, test the one with the best **information gain per effort**:

1. Fast, cheap, reversible disproof beats slow speculative rewrites.
2. Diagnostic experiments that split the hypothesis space in half (bisection) beat testing symptoms one by one.
3. Always write down the prediction **before** running the experiment to prevent hindsight rationalization.

Use the template at [hypothesis-log.md](../templates/hypothesis-log.md) when persisting structured hypotheses.
