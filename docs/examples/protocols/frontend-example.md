# Worked Protocol Example — Frontend Development

- **Scenario:** Solstice Stays booking nights calculation across DST boundaries.
- **Hypothesis:** Local-calendar `YYYY-MM-DD` parsing with UTC-noon day arithmetic prevents spring-forward/fall-back off-by-one errors.
- **Verification:** `vitest` suite validated US DST transitions, leap day `2028-02-29`, and impossible date rejection (`2026-02-29`, `2026-04-31`).
