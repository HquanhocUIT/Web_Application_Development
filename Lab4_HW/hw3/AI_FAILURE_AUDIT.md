# AI Failure Audit — HW3 FairPlay Appeal Tribunal

This audit records observed behavior and test results from the HW3 Task 4 performance pass. Lighthouse 12.8.2 was run against the Express production server using Chrome on mobile and desktop presets.

## Observed issues and corrections

| Observed issue | Cause | Correction | Verified result |
| --- | --- | --- | --- |
| The user's Lighthouse screenshot on Vite development URL `:5173` showed Performance 46. A separate Lighthouse run on that development URL measured 55, FCP 15.2 s, and LCP 28.5 s. | The screenshot audited Vite's development server, which includes development transforms and HMR; its score varied between runs. The production build is the relevant deployment target. | Measured the production build through the Express server and documented the production URL. Also fixed the production CLS discovered during measurement. | The current production audit scores Performance 100 on both mobile and desktop. Do not compare a `:5173` development score to the production scores below. |
| The first production mobile Lighthouse run measured Performance 84 and CLS 0.300. It also identified a render-blocking CSS file with an estimated 158 ms saving. | The app first rendered a centered loading/error view while waiting for the dossier API, then replaced it with the full dossier layout. The separately emitted stylesheet also delayed rendering. | Render the built-in fictional dossiers immediately and refresh them from the API in the background; show API failures as an inline notice with retry. Inline the production CSS during the Vite build. | Mobile production CLS is 0. FCP improved from 1.366 s to 1.222 s and LCP from 1.674 s to 1.545 s; Performance rose from 84 to 100. Desktop production also measures CLS 0 and Performance 100. |
| A prior timer implementation raised `ReferenceError: deadlineMs is not defined` during Task 2. | The countdown referenced a deadline variable outside its valid scope instead of the computed remaining duration. | Derive display values from `remainingMs`, computed from the absolute deadline and `Date.now()`. | Automated tests cover remaining-time arithmetic, expiry, and invalid dates; all pass. |
| The API remained at MongoDB connection startup in the restricted execution context. | The normal sandboxed process could not reach the configured MongoDB endpoint. | Started the configured API in the approved network context; no application or connection-string changes were needed. | The server logged that it was listening, and `/api/health` and `/api/dossiers` both returned HTTP 200. A full appeal write/refresh persistence round trip was not performed in this pass. |

## Production Lighthouse results

Measured against `http://127.0.0.1:3002/dossier/Himass` with Lighthouse CLI 12.8.2. The audit server used the production build and the connected HW3 API/database.

| Preset | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 96 | 96 | 91 | 1.222 s | 1.545 s | 30 ms | 0 |
| Desktop | 100 | 96 | 100 | 91 | 0.308 s | 0.405 s | 0 ms | 0 |

Performance reached 100 on both production presets. Accessibility, Best Practices, and SEO are reported as measured; this pass did not expand scope to resolve their remaining Lighthouse findings. The 96 Accessibility score is not a WCAG 2.2 AA certification.

## Architecture and checks

- `FairPlayAppealPortal.jsx` uses the dynamic dossier route and memoizes `computeMatrix(dossier)`. The matrix derives from dossier fields rather than duplicated state.
- The two local dossiers are fictional preview data. They render synchronously to avoid replacing a loading screen with the full page; API data refreshes them in the background. When the API request fails, an inline message explains that the page is using built-in illustrative data and appeal persistence is unavailable.
- `AppealContext.jsx` derives validation errors from current form values. The server stores the authoritative SLA deadline; the client derives remaining time from that deadline and `Date.now()`, and refreshes it when a hidden tab becomes visible.
- `npm test` — passed, 6 tests: API health, invalid appeal rejection, malformed appeal ID, Mongoose validation, absolute-deadline arithmetic, and expiry/invalid-date handling.
- `npm run build` — passed. Vite emitted a 17.07 kB HTML file (4.60 kB gzip) containing inlined CSS and a 278.80 kB JavaScript bundle (87.66 kB gzip).
- HW1 production build — passed. HW2 tests — 7/7 passed; HW2 production build — passed. Their audits were not changed by this performance fix.
- Live API health and dossier reads passed. Appeal persistence after a submitted appeal and browser refresh was not exercised in this pass. Source accessibility review and Lighthouse were run, but a full assistive-technology WCAG audit was not performed.
