# Benchmark Specification — Solstice Stays (Frozen)

> **Status:** FROZEN before running Step 16 (Generic Baseline) or Step 17 (Mad Scientist).
> Neither builder may modify this specification. Both runs receive identical requirements, stack, and environment.

## 1. Product Identity

Build **Solstice Stays**, an original fictional vacation rental marketplace (completely original brand name, design tokens, copy, and visual assets — zero Airbnb trademarks, logos, or copied copy).

## 2. Mandatory Technical Stack (Identical for Both Runs)

- Vite + React 18/19 + TypeScript (strict)
- `lucide-react` for crisp UI icons
- Vanilla CSS (CSS custom properties / design system — no heavy UI kit dependencies)
- `vitest` for unit tests (optional for builders to add; evaluator also runs independent Playwright E2E)
- Must build cleanly via `npm run build` and serve cleanly via `npx vite preview --port <PORT>`
- No backend or external network/API dependencies required (all data local in TypeScript + `localStorage` persistence; all property visuals rendered via high-craft original inline SVG architectural/landscape scenes or rich CSS art so zero external image URLs ever 404 or flicker!)

## 3. Mandatory 14 Feature Requirements

1. **Landing Page** — Original editorial hero section, category showcase strip, curated collections highlight, value-proposition strip ("Why Solstice Stays"), and structured multi-column footer.
2. **Navigation** — Sticky top header with original Solstice Stays SVG brand mark, quick search trigger/bar, Trips/Wishlists link, Sign In / user profile menu button, and accessible mobile menu.
3. **Search Functionality** — Live destination/title/region query input, check-in & check-out date inputs, guest count stepper/selector, and instant filtered results count.
4. **Property Listings** — Responsive card grid showing original architectural SVG/CSS artwork, title, location, host superhost badge, star rating + review count, property type, bed/guest summary, nightly price, and wishlist heart toggle.
5. **Search Filters** — Interactive category icon tabs (e.g., Coastal, Cabins, Design, Alpine, Countryside, Urban, Lakefront, Tropical), expandable Filter Modal/Drawer (min/max price range, property type, minimum bedrooms/beds, amenities multi-select, instant-book toggle), sort selector (Recommended, Price low→high, Price high→low, Highest rated), active filter chips, and Clear All action.
6. **Property Detail View** — Dedicated view/route (or URL-hash/state route supporting browser back/invalid ID handling) with multi-frame gallery, host profile card, amenities grid, house rules, neighborhood summary, ratings breakdown bars + review list, and sticky reservation widget.
7. **Booking Interface** — Date range inputs, guest breakdown (adults/children/infants), live price breakdown (`nights × nightlyRate + cleaningFee + serviceFee = total`), booking submission confirmation view with reservation code, and persisted **My Trips** list in `localStorage`.
8. **Authentication Flows** — Sign In / Sign Up modal or view with client-side validation, demo session persistence in `localStorage` (clearly labeled demo/local auth — no real backend), authenticated user dropdown menu, and user-linked saved wishlists & bookings.
9. **Responsive Layouts** — Clean, usable, zero horizontal overflow across **Desktop (`1440×900`)**, **Tablet (`768×1024`)**, and **Mobile (`390×844`)**.
10. **Interactive Components** — Image gallery lightbox modal with prev/next + keyboard Escape, wishlist heart toggle with toast feedback, filter modal/drawer, review sorting/filtering + review submission form, and Share button copying link with feedback.
11. **Form Validation** — Explicit inline errors for: invalid booking dates (checkout `<=` checkin or past dates), guest count exceeding property max guests, invalid auth email/short password/missing name on signup, and empty/short review submission.
12. **Loading States** — Realistic shimmer/skeleton card and detail loaders during simulated search/filter or route transitions (brief ~200–350ms transition so users experience smooth feedback without sluggishness).
13. **Error States** — Polished empty search results state with Clear Filters CTA, recoverable simulated error state with Retry button (accessible via a clean toggle or boundary/recovery flow), and Property Not Found state for invalid listing IDs/URLs.
14. **Realistic Sample Data** — At least **12** distinct fictional properties across diverse global regions (e.g., Big Sur, Kyoto, Amalfi, Lofoten, Patagonia, Joshua Tree, Byron Bay, Dolomites, Queenstown, Marrakech, Azores, Banff), each with distinct host, amenities, rules, nightly rate, cleaning fee, gallery scenes (3+ distinct views per property), coordinates/neighborhood summary, and authentic guest reviews.

## 4. Target Directory & Scripts

Each run creates a standalone project inside its assigned directory containing:
- `package.json` with scripts: `dev`, `build`, `preview`, `typecheck` (`tsc --noEmit`), and `test` (if tests are included)
- Clean TypeScript source under `src/`
- Semantic HTML landmarks (`header`, `nav`, `main`, `footer`), accessible labels on interactive controls, keyboard navigation support.
