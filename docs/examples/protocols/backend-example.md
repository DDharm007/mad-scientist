# Worked Protocol Example — Backend Development

- **Scenario:** Validating CLI JSONL inputs and configuration updates.
- **Hypothesis:** Strict Zod v4 schemas reject malformed fields, unknown keys, and invalid enums before writing to disk.
- **Verification:** Negative tests confirm invalid `personality.intensity` values throw cleanly without corrupting `.mad-scientist/config.json`.
