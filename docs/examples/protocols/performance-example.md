# Worked Protocol Example — Performance Engineering

- **Scenario:** `mad-scientist --version` cold startup took `1750.6 ms` median on Windows.
- **Hypothesis:** Static top-level imports of `ink`, `react`, and `@clack/prompts` ran on every CLI command.
- **Experiment:** Converted UI imports to dynamic `import()` inside `runLab()` and `runInstall()`.
- **Measured Result (5 runs each):** `1750.6 ms` → **`1110.2 ms`** (**−36.6%**); `bin.js` dropped from `31.56 KB` to `27.60 KB`.
