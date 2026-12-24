# HW3 AI failure audit (incremental)

This records actual observed failures, not hypothetical examples. It is not the final 15% audit: CI/CD, live-provider verification, Sentry, traffic tests and Lighthouse remain later WBS tasks. No scores or production evidence are claimed.

## Dependency setup resolver failure - WBS 1.2

- **Observed:** `npm install --package-lock-only --ignore-scripts` with npm 10.9.0 crashed with `Cannot read properties of null (reading 'edgesOut')`. Retrying with isolated `npx npm@10.9.4` produced the same error. Neither attempt produced a lockfile or a successful install.
- **Cause/evidence:** The npm debug stack points into Arborist `#loadPeerSet` while resolving Vitest's optional browser peer packages. The root cause inside npm is not independently proven; do not call this a TypeScript/application defect. Local logs: npm-cache `_logs/2026-12-24T17_10_43_460Z-debug-0.log` and `2026-12-24T17_11_33_973Z-debug-0.log` (local machine only, not committed).
- **Affected files:** `package.json` dependency selection and the not-yet-generated `package-lock.json`; no previous lab changed.
- **Fix/verification:** Used isolated npm 11.7.0 to resolve the lockfile. Initial older dev tools then audited with 9 vulnerabilities (7 moderate, 2 high); upgraded to ESLint 10.17.0, typescript-eslint 8.77.0 and jsdom 28.1.0 on portable Node 24.12.0. Re-resolving over the older installed peer graph produced ERESOLVE. Archived that install locally in ignored `.setup-cache/`, generated a fresh lockfile, and ran `npm ci --ignore-scripts --no-audit --no-fund` through npm 11.7.0 successfully (210 packages). No force/legacy peer resolution. Final `npm audit --json`: zero vulnerabilities across production and development. Typecheck, lint, 2 Vitest tests, production build and 1 production Playwright smoke passed. Browser diagnostics: zero in that smoke. The test process emitted NO_COLOR/FORCE_COLOR environment warnings; those are runner output, not browser console warnings.

## Evidence boundary

Contracts and planned acceptance examples are not executed tests. Unit/browser results will be added as their tasks run. A localhost fixture is not a verified live football provider or deployed production app. No external-club mapping, live credentials, Sentry ingestion, Lighthouse metrics or hosted GitHub run has been verified.

## Test language-target mismatch - WBS 2.2

Initial typecheck rejected `Array.toReversed()` in `src/domain/streak.test.ts` (TS2550): the generated test assumed ES2023 although this package targets ES2022. Replaced it with `slice().reverse()` to preserve immutability and the supported target. The error was caught before commit; verification is recorded with task 2.2.

## Standings regression-fixture membership - WBS 2.3

Two signed-delta tests initially returned null instead of +1/-2. The fixture builder changed club IDs when moving the tracked club between ranks, accidentally creating different league memberships. The domain correctly refused the comparison. Fixed `src/domain/standings.test.ts` to keep IDs stable and swap official positions. Reran the full suite before task completion; recorded outcomes are in WBS.

## Hook test provider identity - WBS 3.2

An initial `useFootball.test.tsx` StrictMode test constructed its provider object inside the render callback. The effect depends on that object, so synchronous loading publications repeatedly recreated the effect. Interrupted that test run (no pass claimed), stabilized the provider reference, and reran typecheck/lint/Vitest: 64 tests passed across 8 files. The UI creates the provider once outside render. Cleanup and offline/visibility lifecycle tests now use stable injected adapters.

## Mixed browser-test query options - WBS 4.1

Typecheck caught `exact: true` on a Testing Library getByRole query in `Dashboard.test.tsx` (an option supported by Playwright, not that Testing Library API). Replaced the query with an anchored name regex. No compiler setting or type cast was used to hide the error; rerun outcomes are recorded in WBS 4.1.

## Windows text encoding in a test edit - WBS 4.1

Two dashboard assertions failed because a Python read/edit used the Windows default encoding and rewrote UTF-8 punctuation as mojibake. The application rendered the intended Unicode correctly. Recovered UTF-8 in `Dashboard.test.tsx`; a candidate README recovery was unnecessary and safely failed without changing the file. Subsequent Python text edits specify UTF-8. This was an editing defect in the test, not evidence of incorrect football logic. Reran checks before committing.
