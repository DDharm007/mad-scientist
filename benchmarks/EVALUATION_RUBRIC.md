# Comparative Benchmark Evaluation Rubric (Frozen)

> **Status:** FROZEN before running Step 16 or Step 17.
> Both implementations (`baseline` and `mad-scientist`) are evaluated identically against this rubric.

## Weighted Scoring Formula (Total = 100%)

| Metric | Weight | Measurement Method |
| :--- | :---: | :--- |
| **Functional completeness** | **25%** | Automated Playwright assertions covering all 14 specification areas |
| **Visual quality** | **20%** | Blind evaluator review of anonymized real Desktop/Tablet/Mobile screenshots (`Candidate A` vs `Candidate B`) |
| **Interaction correctness** | **15%** | Automated E2E interaction tests (search, multi-filter, sort, wishlist, lightbox, booking math, invalid forms, auth, retry/empty states, back nav) |
| **Code quality** | **15%** | Strict `tsc --noEmit` status, modular file structure, TypeScript hygiene, absence of `any`/dead hacks, builder unit tests |
| **Responsive behaviour** | **10%** | Automated horizontal-overflow checks (`scrollWidth <= innerWidth + 1`) + visual check at `1440×900`, `768×1024`, `390×844` |
| **Accessibility** | **5%** | Automated `@axe-core/playwright` audit (severity-weighted violation score) + landmark & keyboard focus check |
| **Performance** | **5%** | Production bundle size (JS+CSS gzip) and Playwright load/DOMContentLoaded timing |
| **Reliability** | **5%** | Zero console errors, zero uncaught page errors, reload persistence check, invalid route recovery |

## Scoring Scale per Metric

Each metric is scored from **0 to 100**, then multiplied by its weight:

$$\text{Weighted Total} = \sum_{i=1}^{8} (\text{score}_i \times \text{weight}_i)$$

## Controlled Variables & Disclosed Limitations

- Same underlying AI model and host environment (Windows, Node.js `v24.21.0`).
- Identical frozen specification (`benchmarks/SPECIFICATION.md`).
- Fresh isolated subagent session per run so neither builder sees the other's code.
- Blinded visual evaluator receives randomly labeled anonymized screenshots (`Candidate A` / `Candidate B`).
- **Disclosed limitation:** `N=1` trial per condition cannot eliminate single-run variance; token usage telemetry is not exposed by the host runtime and is marked unavailable rather than estimated or fabricated.
