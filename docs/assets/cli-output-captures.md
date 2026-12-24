# Real CLI Output Captures

> Captured directly from live execution of `node packages/cli/dist/bin.js` on Windows (Node v24.21.0) with `NO_COLOR=1`.

## `mad-scientist init`

```text
✔ Initialized Mad Scientist lab at C:\Users\ASUS\AppData\Local\Temp\mad-sci-capture-c265a85805d242789aa19a77ba3932d7\.mad-scientist
  Files: config.json, experiments.jsonl, hypotheses.jsonl, discoveries.jsonl, activity.jsonl, journal.md
  Note: CLI records actual laboratory artifacts only — never hidden model reasoning.
```

## `mad-scientist doctor`

```text
MAD SCIENTIST — Doctor Diagnostics

  ✔ Node.js runtime: v24.21.0 (requires >= v20.0.0)
  ✔ Skill bundle (SKILL.md): Valid (119 lines, name="mad-scientist")
  ⚠ Detected agent environments: None detected in workspace (universal prompt mode still works)
  ✔ Lab storage (.mad-scientist/): Healthy (0 hypotheses, 0 experiments, 0 discoveries)
  ✔ Lab secret hygiene: No credential patterns detected in .mad-scientist/

All required checks passed.
```

## `mad-scientist experiments add`

```text
✔ Recorded EXP-001: Topological build order [confirmed]
```

## `mad-scientist status`

```text
MAD SCIENTIST — Lab Status (demo-lab)
Voice: balanced | Default budget: 12 experiments

  Hypotheses : 0
  Experiments: 1 (1 confirmed, 0 refuted, 0 active)
  Discoveries: 0
  Last event : 2026-12-24T06:23:16.955Z
```

## `mad-scientist lab --no-interactive`

```text
MAD SCIENTIST — Laboratory View (demo-lab)
Source: local .mad-scientist/ artifacts only (never hidden model reasoning)

  Initialized : yes
  Voice       : balanced
  Hypotheses  : 0
  Experiments : 1
  Activity    : 2 event(s)

Recent Experiments:
  - EXP-001 [confirmed] Topological build order

Recent Activity:
  - 2026-12-24T06:23:14.758Z [cli] Initialized Mad Scientist lab for "demo-lab"
  - 2026-12-24T06:23:16.955Z [cli] Recorded EXP-001: Topological build order (evaluated)
```

## `mad-scientist report --format md`

```markdown
# Discovery Report — demo-lab

- **Generated:** `2026-12-24T06:23:20.373Z`
- **Storage Mode:** `persistent`
- **Hypotheses:** 0
- **Experiments:** 1 (1 confirmed, 0 refuted)
- **Discoveries:** 0
- **Recorded Activity Events:** 2

> This report reflects only actual recorded laboratory artifacts — never inferred or hidden model reasoning.

## Discoveries & Decisions

_No discoveries recorded yet._

## Hypotheses

_No hypotheses recorded yet._

## Experiments

| ID | Title | Status | Conclusion | Evidence Count |
| :--- | :--- | :--- | :--- | :---: |
| `EXP-001` | Topological build order | `evaluated` | `confirmed` | 1 |
```

