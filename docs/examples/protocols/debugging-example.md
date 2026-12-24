# Worked Protocol Example — Scientific Debugging

- **Scenario:** First Playwright interaction probe reported `categoryFilterWorks: false` on Mad Scientist Solstice Stays.
- **Hypothesis 1 (refuted):** Category filtering logic is broken.
- **Hypothesis 2 (confirmed):** `CategoryStrip.tsx` uses proper ARIA `role="tab"`, so `getByRole('button')` didn't match it.
- **Verification:** Updated selector to match `role="tab"` or `button`; confirmed **10/10** interaction checks pass.
