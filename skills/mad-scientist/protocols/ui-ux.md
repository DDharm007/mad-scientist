# Engineering Protocol — UI/UX Engineering

## Scientific Objective
Validate visual craft, usability, responsiveness, and accessibility using **actual rendered views** — never assumptions from CSS source alone.

## Investigation & Craft Standards
- **Visual hierarchy:** Primary action, key metric/title, and supporting metadata are scannable within 2 seconds.
- **Spacing & typography:** Consistent scale, legible line-lengths, crisp contrast (`>= 4.5:1` for body text, `>= 3:1` for large text/UI controls).
- **Interactive feedback:** Every interactive control shows clear hover, active, focus-visible, loading, and disabled states.
- **Responsive breakpoints:** Explicitly inspect **Desktop (`1440px`)**, **Tablet (`768px`)**, and **Mobile (`390px`)** for horizontal overflow, clipped text, cramped touch targets, and collapsed nav ergonomics.

## Experimental Verification Tactics
- Capture real screenshots via headless browser automation and *visually inspect* them critically.
- Test keyboard-only traversal (`Tab`, `Shift+Tab`, `Enter`, `Escape` closing modals/drawers, visible focus rings).
- Run automated accessibility auditing (`@axe-core/playwright` or equivalent) and triage violations by real user impact.

## Verification Gate
- [ ] Zero horizontal scroll overflow at 1440px, 768px, and 390px.
- [ ] Semantic landmarks (`header`, `nav`, `main`, `footer`), labeled form controls, meaningful `alt`/`aria-label`.
- [ ] Modals/drawers trap or manage focus cleanly and close on `Escape`.
- [ ] Visual defects discovered in screenshots are fixed and re-captured.
