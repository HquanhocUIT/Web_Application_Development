# AI Failure Audit — HW3 FairPlay Appeal Tribunal

This audit contains observed implementation issues and checks from the current Task 4 pass. It does not claim Lighthouse or live MongoDB results that were not obtained.

## Observed issues and corrections

| Observed issue | Cause | Correction | Verified result |
| --- | --- | --- | --- |
| During Task 2, the SLA hook raised a runtime `ReferenceError` for an undefined `deadlineMs` identifier. | The countdown path referred to a deadline variable outside its valid scope instead of the computed remaining duration. | The display now derives all countdown fields from `remainingMs`, which is calculated from the absolute deadline and `Date.now()`. | Added Node tests for elapsed time, expiry clamping, and invalid dates; all pass. |
| The HW3 API did not reach its listening message during this verification run. | `npm run server` reported `Connecting to MongoDB database lab4_hw3...` and then remained pending for about 30 seconds in this runtime. The connection attempt was stopped; no MongoDB round trip was established. | Added setup guidance covering the MongoDB URI, Atlas IP access, the separate `lab4_hw3` database, and the requirement for a reachable service. No application change can establish Atlas connectivity from a runtime that cannot reach the configured server. | Live dossier reads, appeal persistence after refresh, and server deadline refresh remain unverified here. API route validation tests that do not require a database pass. |
| Mobile and desktop Lighthouse scores could not be measured in this environment. | No Lighthouse command/package is installed or available in the local package directories, and `npm exec --offline -- lighthouse -- --version` failed because the package is not cached and the registry cannot be reached. | Documented the production run path and retained the build output for a later audit from an environment with Lighthouse and a running API/database. | No HW3 Lighthouse score is claimed. The 100/100 target remains unverified. |

## Architecture and verification

- `FairPlayAppealPortal.jsx` fetches dossier data from the API, resolves the dynamic `/dossier/:playerID` route, and memoizes `computeMatrix(dossier)`; the matrix is derived from dossier fields rather than separately stored state.
- `AppealContext.jsx` owns form/session state and derives validation errors from current values. The server stores appeals and their authoritative SLA deadline; the client calculates remaining time from that deadline instead of decrementing a counter. `visibilitychange` triggers a server deadline refresh when the tab becomes visible, and effect cleanup removes the interval and listener.
- Form labels, error descriptions, status announcements, semantic sections, and keyboard-operable native controls are present in the source. This was a source review, not a complete assistive-technology audit or a claim of formal WCAG certification.
- `npm test` — passed, 6 tests: API health, invalid appeal rejection, malformed appeal ID, Mongoose validation, absolute-deadline arithmetic, and expiry/invalid-date handling.
- `npm run build` — passed. Vite emitted 16.26 kB CSS (4.26 kB gzip) and 278.59 kB JavaScript (87.56 kB gzip).
- Production Vite preview returned HTTP 200 for `/`, `/dossier/Himass`, `/dossier/TanVuu`, and `/dossier/unknown`, confirming SPA refresh fallback. React-rendered dossier contents and the unknown-route UI were not browser-verified because the API could not start without MongoDB.
- HW1 build — passed. HW2 tests — 7/7 passed; HW2 production build — passed. Their existing audits and Lighthouse records are unchanged.
- MongoDB persistence after refresh, rendered browser interactions, mobile and desktop Lighthouse, and a full WCAG 2.2 AA audit are not verified by this run.

## Performance target

The requested 100/100 mobile and desktop Lighthouse Performance scores are not reported for HW3 because Lighthouse was unavailable. No score has been estimated or copied from HW1/HW2. Run Lighthouse against the production server with the API and database available, then append the actual reports here.
