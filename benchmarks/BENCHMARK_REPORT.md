# Comparative Benchmark Report — Generic AI vs. Mad Scientist

> **Phase II — Steps 16–19 Scientific Comparative Evaluation**
> Date: `2026-12-24` | Application: **Solstice Stays** (original fictional vacation rental marketplace)
> Frozen Specification: [SPECIFICATION.md](./SPECIFICATION.md) | Rubric: [EVALUATION_RUBRIC.md](./EVALUATION_RUBRIC.md)

## 1. Executive Summary

Under identical specification, model, and environment constraints (`N=1` controlled trial per condition):

- **Generic AI Baseline:** **`90.20 / 100`** (`485s` wall-clock build time)
- **Mad Scientist:** **`94.45 / 100`** (`648s` wall-clock build time, **`+4.25` points**, **`+33.6%` build duration**)

**Key takeaway:** Both agents delivered complete, strict-TypeScript, offline-safe applications passing all 10 automated interaction checks. The measurable gap came from **visual/responsive polish** (`86` vs `74` blind score), **accessibility** (`1` vs `2` serious `axe-core` violations, `0` color-contrast errors), and **adversarial verification rigor** (`13` vs `7` unit tests, live DOM ID-collision verification, modal focus-trap hook). **Mad Scientist was NOT flawless:** it missed an inline SVG favicon in `index.html`, causing 1 browser console `404` error (`/favicon.ico`) that Baseline avoided, and produced a slightly larger gzipped bundle (`+5.99 KB`).

---

## 2. Controlled Variables & Execution Environment

| Variable | Value |
| :--- | :--- |
| Underlying AI model | Gemini Neon (High) |
| Host environment | Windows (`win32-x64`), Node.js `v24.21.0` |
| Frozen specification | `benchmarks/SPECIFICATION.md` (14 mandatory features, 12+ fictional properties, offline SVG art) |
| Isolation | Two fresh `self` subagent sessions; neither saw the other's output |
| Visual evaluator | Separate fresh subagent blinded to condition (`candidate-a` = `baseline`, `candidate-b` = `mad-scientist`, mapping stored in [blind-key.json](./evidence/blind-key.json)) |
| Browser automation | Playwright (`chromium-1248`) + `@axe-core/playwright` |
| Token usage / cost | **Unavailable** (not exposed by host harness — disclosed rather than estimated) |

---

## 3. Weighted Score Breakdown

| Metric | Weight | Baseline Score | Baseline Weighted | Mad Scientist Score | Mad Scientist Weighted | Delta |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Functional completeness | 25% | 100 | 25.00 | 100 | 25.00 | 0.00 |
| Visual quality *(blind PNG review)* | 20% | 74 | 14.80 | **86** | **17.20** | **+2.40** |
| Interaction correctness | 15% | 100 | 15.00 | 100 | 15.00 | 0.00 |
| Code quality | 15% | 88 | 13.20 | **96** | **14.40** | **+1.20** |
| Responsive behaviour | 10% | 86 | 8.60 | **94** | **9.40** | **+0.80** |
| Accessibility (`@axe-core/playwright`) | 5% | 76 | 3.80 | **88** | **4.40** | **+0.60** |
| Performance (bundle + load) | 5% | **96** | **4.80** | 93 | 4.65 | −0.15 |
| Reliability (errors + recovery) | 5% | **100** | **5.00** | 88 | 4.40 | −0.60 |
| **Total** | **100%** | — | **90.20** | — | **94.45** | **+4.25** |

*Scoring basis transparency:*
- **Visual quality:** Direct raw totals from the blind evaluator (`candidate-a`: 74/100, `candidate-b`: 86/100). Note that `candidate-b/desktop-detail.png` missed the card heading click (hitting the wishlist heart button), so the blind evaluator explicitly withheld unverified detail-page credit (scoring `16/20`). A follow-up read-only capture of `#/stay/big-sur-driftwood-house` is shown below for completeness.
- **Responsive behaviour:** Both passed zero horizontal overflow at `1440×900`, `768×1024`, and `390×844` (base 70/100), plus blind responsive craft adjustments (`+16` vs `+24` from mobile/tablet above-the-fold search and overlap freedom).
- **Accessibility:** `100` base minus `12` per serious `axe-core` violation (`2` serious in Baseline = `76`; `1` serious in Mad Scientist = `88`; neither had critical violations).
- **Reliability:** Baseline scored `100` (0 console errors, 0 page errors). Mad Scientist scored `88` (−12 for the real `/favicon.ico` 404 console error caught in Playwright).

---

## 4. Raw Measurements

Source evidence: [baseline-run.json](./evidence/baseline-run.json), [mad-scientist-run.json](./evidence/mad-scientist-run.json), [evaluation-results.json](./evidence/evaluation-results.json), [interaction-probe.json](./evidence/interaction-probe.json).

| Measurement | Generic Baseline | Mad Scientist |
| :--- | :---: | :---: |
| Wall-clock build time | **`485s`** (8m 5s) | `648s` (10m 48s) |
| Source files (`src/`) | 29 | 35 |
| Source lines (`src/`) | 9,881 | 10,676 |
| TypeScript `any` occurrences | 0 | 0 |
| `TODO` / `FIXME` / `HACK` | 0 | 0 |
| External image URLs | 0 | 0 |
| Strict `tsc --noEmit` | Pass (exit 0) | Pass (exit 0) |
| Unit tests passing | 7 / 7 | **13 / 13** |
| Total gzip bundle (`JS + CSS`) | **`121.17 KB`** | `127.16 KB` |
| DOMContentLoaded / Load event | `76 ms` / `76 ms` | `76 ms` / `76 ms` |
| Wall load (`networkidle`) | `582 ms` | **`576 ms`** |
| Horizontal overflow (`1440 / 768 / 390`) | `false / false / false` | `false / false / false` |
| `axe-core` serious violations | 2 (`color-contrast`, `label-content-name-mismatch`) | **1** (`label-content-name-mismatch`) |
| `axe-core` critical violations | 0 | 0 |
| Console errors (initial load) | **0** | 1 (`/favicon.ico` 404) |
| Uncaught page errors | 0 | 0 |
| Interaction probe checks passed | **10 / 10** | **10 / 10** |

*Note on `categoryFilterWorks` probe:* Initial automated probe used `getByRole('button')` and reported `false` for Mad Scientist because Mad Scientist implemented semantically proper ARIA `role="tablist"` + `role="tab"` (`CategoryStrip.tsx`). Updating the probe selector to match `role="tab"` or `button` confirmed **10 / 10** passing on both apps.

---

## 5. Real Screenshot Comparison

*(All screenshots are authentic Playwright captures from the untouched production builds.)*

### Desktop Landing (`1440×900`)
| Generic Baseline | Mad Scientist |
| :---: | :---: |
| ![Baseline desktop landing](./evidence/screenshots/baseline/desktop-landing.png) | ![Mad Scientist desktop landing](./evidence/screenshots/mad-scientist/desktop-landing.png) |

### Property Detail View (`1440×900`)
| Generic Baseline (`#/property/rorbu-aurora-cabin`) | Mad Scientist (`#/stay/big-sur-driftwood-house`) |
| :---: | :---: |
| ![Baseline desktop detail](./evidence/screenshots/baseline/desktop-detail.png) | ![Mad Scientist desktop detail](./evidence/screenshots/mad-scientist/desktop-detail-verified.png) |

### Mobile Landing (`390×844`)
| Generic Baseline | Mad Scientist |
| :---: | :---: |
| ![Baseline mobile landing](./evidence/screenshots/baseline/mobile-landing.png) | ![Mad Scientist mobile landing](./evidence/screenshots/mad-scientist/mobile-landing.png) |

---

## 6. Mad Scientist Experimental Log Highlights

Recorded live during Step 17 inside [`benchmarks/solstice-stays/mad-scientist/.mad-scientist/`](./solstice-stays/mad-scientist/.mad-scientist/journal.md):

- **4 falsifiable hypotheses tested (`HYP-001`–`HYP-004`):** DST/leap-year calendar arithmetic, `useId()`-scoped SVG `<defs>` uniqueness (`80/80` unique IDs verified live via headless Edge), runtime guard recovery from tampered `localStorage`, and hash-routing invalid-ID handling.
- **4 real defects caught & fixed during self-criticism (`EXP-002`):**
  1. `CRIT-001` (High, UI/UX): Hero search bar single-row layout risked crowding date inputs → refactored to 2-row grid (directly praised by the blind UX evaluator!).
  2. `CRIT-002` (High, Accessibility): Added `useModalFocus.ts` focus placement, `Tab`/`Shift+Tab` trapping, and focus restore across `AuthModal`, `FilterModal`, and `LightboxModal`.
  3. `CRIT-003` (High, Responsive): Mobile CSS hiding the 4th gallery tile also hid `"View all 4 frames"` → extracted standalone button outside tile container.
  4. `CRIT-004` (Medium, Responsive): Added touch-friendly `.lightbox__mobile-nav` Prev/Next buttons below `820px`.

---

## 7. Honest Limitations & Future Work

1. **`N=1` sample size:** One trial per condition cannot separate systematic methodology effect from run-to-run model variance. Multi-trial (`N >= 5`) replications across backend, debugging, and database tasks are planned.
2. **Real defect missed by Mad Scientist:** Omitting an inline SVG `<link rel="icon">` in `index.html` triggered a `/favicon.ico` 404 console error caught only by Playwright. This highlights why **runtime browser console checks** (not only `--dump-dom`) belong in the frontend verification protocol.
3. **Shared `label-content-name-mismatch` violation:** Both apps triggered the same `axe-core` rule on 2 nodes — evidence that automated `axe-core` audits complement (rather than replace) manual code review.
4. **No raw token telemetry:** Token counts and API costs were not exposed by the execution environment and are therefore reported as unavailable.
5. **Single domain:** Solstice Stays tests frontend/UI/state engineering; results do not automatically generalize to distributed systems, databases, or compiler engineering.
