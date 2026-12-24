# Worked Protocol Example — UI/UX Engineering

- **Scenario:** Hero search bar crowding on desktop and hidden gallery button on mobile.
- **Adversarial Finding:** CSS hiding the 4th gallery tile below `820px` accidentally hid the nested `"View all 4 frames"` button.
- **Fix & Verification:** Refactored hero search into a 2-row grid and extracted the standalone button; Playwright confirmed zero horizontal overflow across `1440×900`, `768×1024`, and `390×844` and blind visual review scored `86/100` vs `74/100`.
