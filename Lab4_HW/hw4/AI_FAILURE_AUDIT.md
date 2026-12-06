# AI Failure Audit — HW4 Situationship Analyzer

This report records Task 4 checks for HW4. No Lighthouse score is claimed unless a report was produced.

## Observed findings and fixes

| Observed finding | Cause | Fix | Verification |
| --- | --- | --- | --- |
| The first response countdown briefly showed 14 seconds instead of starting at 5 seconds. | The displayed `clockNow` value was captured at page mount and could be stale when a message was sent. | Refresh the clock when sending; derive the remaining time from the message's absolute deadline. | A production Chromium run showed `5s` immediately after submit, then showed the red-flag status after the five-second deadline. |
| Contrast calculations found several olive and muted labels below the 4.5:1 WCAG AA text threshold: `#78846b` on `#f6f3ed` was 3.57:1; the relationship tone labels were 3.70:1 and 3.80:1; the step number was 3.30:1. | Decorative palette colors were reused for small text on light backgrounds. | Darken text colors and the primary button palette while retaining the light surfaces. | Rechecked representative pairs: primary olive on paper 5.85:1 and white on olive 6.47:1; relationship labels 5.76:1 and 5.87:1; step number 4.75:1; ghosted label 5.38:1. These contrast calculations do not constitute a full WCAG audit. |
| An initial 375px screenshot appeared clipped and still showed the desktop breakpoint. | Chrome's headless window had a 489px CSS viewport despite a 375px screenshot bitmap. | Re-run the check with Chrome DevTools Protocol device metrics set to 375 × 812. | `innerWidth`, viewport width, and document width were all 375px; the mobile breakpoint and one-column state list applied, with no horizontal overflow. |
| Lighthouse CLI could not be run in this environment. Offline `npx lighthouse@12.8.2` returned `ENOTCACHED` for the registry package metadata; an online attempt did not return and was stopped. | Lighthouse was not installed locally and the registry metadata was unavailable from the npm cache; the network attempt stalled. | Documented reproducible mobile and desktop CLI commands in `README.md`; do not substitute guessed results. | Mobile and desktop Lighthouse scores are **N/A — not measured**. The 100/100 Performance target remains unverified. |
| The user-provided Lighthouse screenshot showed Performance 58 at `127.0.0.1:5174`. | Port 5174 was the Vite development server, so this score does not represent the optimized production bundle. This is inferred from the running Vite command and URL. | Built the production bundle and opened the preview at `http://127.0.0.1:4174/`; reduced the ghosting countdown refresh interval from 250 ms to 1 second. | Production preview returned HTTP 200 and the build passes. Lighthouse has not yet been rerun on the preview, so no production score is claimed. |

## Verification performed

- `npm test` — passed, 9 tests: all declared FSM transitions and invalid transitions, immutable effort signals and derived totals, absolute-deadline timeout, cancellation, and stale timeout handling.
- `npm run build` — passed with Vite 8.4.1. Output: 12.86 kB HTML (3.68 kB gzip) with CSS inlined; 270.90 kB JavaScript (86.40 kB gzip).
- Production preview checked in Chromium at 375px and 1440px. The 375px page had no horizontal overflow. The desktop document width was 1425px within a 1440px viewport.
- Browser interaction checks: FSM moved from Friends to Dating; effort updated from 10 to 10.1; Enter submitted the labeled message form; switching the viewpoint to “Ai đó” canceled the pending timer; a second message displayed the red-flag alert after five seconds.
- Accessibility source/browser checks: the message input is associated with its label through `useId()`, the alert exposes `role="status"` and `aria-live="polite"`, all rendered buttons had accessible text, and keyboard Enter submitted the form. A complete screen-reader and WCAG 2.2 AA audit was not performed.
- The production stylesheet is inlined and the visible countdown refresh interval is one second; no external fonts or images are requested by this page.

## Remaining verification

Lighthouse Performance on mobile and desktop, Lighthouse Accessibility, and a complete WCAG 2.2 AA audit remain unverified. Do not report the Performance target as achieved until Lighthouse produces both reports.

The observed 58 score was from the development URL. Run Lighthouse on the production preview at http://127.0.0.1:4174/ in both mobile and desktop modes to measure the production scores.
