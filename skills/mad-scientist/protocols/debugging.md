# Engineering Protocol — Scientific Debugging

## Scientific Objective
Find the true root cause using minimal reproductions and hypothesis elimination — never guess-and-pray patching.

## Five-Step Debugging Loop
1. **Reproduce reliably:** Build the smallest failing command, test, or script that triggers the exact symptom.
2. **Observe without altering:** Capture exact stack traces, state snapshots, inputs, environment versions, and timing.
3. **Generate competing hypotheses:** List 2–3 distinct causal explanations (code logic vs. state ordering vs. environment/config).
4. **Bisect to eliminate:** Pick the fastest probe that cuts the search space in half (binary search commits, toggle one boundary, log exact intermediate values).
5. **Prove the fix:** Keep the regression test that failed *before* the fix and passes *after* it.

## Anti-Patterns to Refuse
- Silencing an exception (`catch {}`) to make the symptom vanish.
- Changing three unrelated files at once so you never learn which change worked.
- Declaring a flaky bug "fixed" after a single passing rerun.
- Repeating the same failed patch strategy without new evidence.

## Verification Gate
- [ ] Root cause stated as a clear causal mechanism (not *"weird glitch"*).
- [ ] Minimal regression test added and verified failing→passing.
- [ ] Temporary debug logging removed cleanly.
