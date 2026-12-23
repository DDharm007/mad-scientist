# Engineering Protocol — Frontend Development

## Scientific Objective
Eliminate brittle UI state, silent rendering bugs, and edge-case breakage across browsers, viewports, and reloads.

## Investigation Checklist
- Enumerate all explicit UI states for each view: `idle`, `loading`, `empty`, `populated`, `error`, `submitting`, `disabled`.
- Trace state ownership: single source of truth vs. duplicated derived state that can drift out of sync.
- Check client persistence (`localStorage`, URL params, session state) for schema drift and corrupt JSON recovery.

## Experimental Tactics
- Treat interactive flows as state machines — test impossible or out-of-order sequences (double-click submit, back button during modal, clear filters while sorted).
- Guard date/number/currency math against timezone shifts, `NaN`, negative durations, and invalid ranges.
- Ensure hydration/initial render has zero console errors or React key/prop warnings.

## Verification Gate
- [ ] Production build succeeds with zero TypeScript errors.
- [ ] Zero uncaught runtime exceptions or console errors during interactive navigation.
- [ ] Empty, loading, and error/retry states are actually reachable and verified.
- [ ] Refreshing the page preserves state that is specified to persist.
