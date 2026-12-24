# Worked Protocol Example — Database Engineering

- **Scenario:** Avoiding native SQLite compilation failures across Windows, macOS, and Linux.
- **Hypothesis:** Append-only JSONL with Zod line validation and size caps covers project-scale experiment logs reliably with zero native binaries.
- **Verification:** Corrupt-line resilience test confirmed malformed JSON lines are skipped and reported without losing valid records.
