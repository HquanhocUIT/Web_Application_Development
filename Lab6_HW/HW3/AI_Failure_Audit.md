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

## Label-in-name accessibility failure - WBS 4.3

The first axe AA run failed all five accessibility checks: one serious rule (`label-content-name-mismatch`) affected the brand link and all three Story tiles. Generated aria-label overrides omitted some visible text, harming speech-input matching (WCAG 2.5.3). Removed those overrides in `Dashboard.tsx` and `Stories.tsx` so native text supplies the complete accessible name; tests now select the visible story title within that name. The five non-accessibility browser tests passed in that run. Actual before reports are retained in `verification/ui-2026-12-25/before/`. Rerun results follow in the final local verification record; automation is not a full WCAG certification.

## Visual review: fixture punctuation and resize - WBS 4.3

Inspected actual 320px/1440px and doubled-text screenshots. A PowerShell/Python-generated demo author separator had become a literal question mark in `public/demo/football.json`; changed it to a plain comma. Replaced fixed pixel font sizing with rem units and verified that computed text size actually doubles (rather than using a root-font change that leaves pixel text unchanged). Added wrapping for provider text/large streak counts. Decorative crests are not football data. Retain final screenshots and actual tests below; no human screen-reader certification is claimed.

## Cross-snapshot match revision and feed lifetime - WBS 4.3 review

Final review added two targeted regressions; both failed before the fix (18 other targeted tests passed). `feed.ts` only guarded the outer snapshot version, permitting match revision 5 to regress to 4 inside a newer snapshot. Added per-match monotonic/conflict validation while retaining full-snapshot removal semantics and season resets. `contracts.ts` also reused a 100000 statistics bound for feed versions, unnecessarily rejecting version 1000000; changed version/revision to nonnegative safe integers, keeping array/byte/stat bounds. Actual failing assertions and Zod too_big were observed locally before fixes; final suite/evidence records verification. Prior successful 72-test/12-browser reports predate these two added regressions and are historical, not the final source proof.

## Incomplete accessibility results require review - WBS 4.3

Reviewing raw axe incomplete results found an actionable semantic issue: `.segmented` used aria-label on a generic div. Added role=group. Other incomplete results concerned contrast behind decorative pitch strokes or very short glyphs; retained them, added computed foreground/background contrast checks (including the brightest pitch overlay) and visually reviewed screenshots instead of declaring them automatic passes. Decorative crest dimensions now scale with text to prevent clipped initials at 200% text sizing. Earlier zero-violation reports still contain these incomplete results; final evidence identifies the source revision and remaining manual limits.

## Missing generated report artifact - WBS 4.3

`npm test -- --reporter=... --outputFile=...` executed and passed the tests, but the expected JSON was absent; the collector correctly failed with FileNotFoundError rather than fabricating a report. The observed npm script banner omitted the forwarded flags; the exact underlying Windows/npm forwarding cause is unproven. Used `node node_modules/vitest/vitest.mjs run --reporter=json --outputFile=verification/ui-2026-12-25/unit-reviewed-results.json` directly, verified the resulting file and parsed its 74 passed / 0 failed / 0 pending counts. The source hash manifest references the actual artifact.

## Reviewed local outcome and remaining limits

Final reviewed source: typecheck/lint/build passed, 74 Vitest tests passed, 13 production and 13 development Playwright tests passed, with empty browser warning/error records for all 26 flows. Ten production axe scans have zero violations; 23 repeated contrast-incomplete node occurrences remain documented, supplemented by 15 computed contrast checks (minimum 5.9197:1), keyboard checks and screenshot inspection. Full human screen-reader/cross-browser certification is not claimed. npm audit reports zero vulnerabilities at the recorded run. Actual reports, tool versions, source/bundle hashes and chronology: [verification record](verification/ui-2026-12-25/README.md).

Lighthouse: not run, no scores claimed. Live football upstream: not verified (partial public standings access did not establish a complete source; schedule returned 403). Demo is visibly fictional. No deployment URL, hosted CI, Sentry ingestion or spike/CWV measurements are claimed. These remain separate later WBS gates, not silently completed by local tests. Every observed application/test failure above was fixed and checked locally; external acceptance remains blocked separately.

## Sentry v11 compatibility failures - WBS 5.1

Initial integration typecheck rejected older examples: sendDefaultPii and inboundFiltersIntegration no longer match installed SDK 11.29.0, and StreamedSpanJSON is not re-exported from @sentry/react. Exact optional-property checking also rejected a possibly undefined exception type. Inspected installed public types; used dataCollection, eventFiltersIntegration and the public BrowserOptions callback parameter type, and narrowed the exception type. Lint caught an unnecessary regex escape; corrected it. No cast/suppression bypass was used. Verification results follow in WBS; no live ingestion is inferred from config tests.

## Missing LCP in initial enabled-SDK test - WBS 5.2

The first two browser attempts captured INP and CLS but no LCP; the all-three assertion failed (1 failed / 1 error-capture test passed). Captured envelopes proved the missing metric rather than substituting zero. The test interacted immediately after DOM visibility, which can precede the first actual paint and prematurely terminate LCP observation. Added a buffered native LCP PerformanceObserver readiness check before interacting; no metric value is synthesized or injected into Sentry. Actual failing partial samples/envelopes are retained in verification/release-2026-12-25/monitoring-before. Rerun outcomes determine acceptance.

## Generated verification bundle scanned by ESLint - WBS 5.2

After the first verification build, lint traversed the new ignored dist-monitoring output and reported 2087 generated/minified-code errors. The generated bundle directory was missing from ESLint ignores (Git ignore does not configure ESLint). Added that generated output and the isolated Site packaging checkout to ignores while continuing to lint all source/scripts/tests. This is scoped generated-file configuration, not suppression of application diagnostics. Reran the gates after fixing it.

## Windows npm runtime provenance correction - WBS 7.1

The Sites installer exposed EBADENGINE warnings: its npm.cmd selected the system Node22.12/npm10.9 despite a portable Node24 directory being prepended to PATH. Windows npm shims can use their own adjacent node.exe, so earlier local reports claiming every nested tool ran on Node24 were not sufficiently verified. Browser measurements remain actual observations, but those historical local host-runtime claims are not proof. Added isolated TEMP npm/npx shims explicitly binding Node24.12 and npm11.7, reran installation/checks under that pair, and added a Vitest runtime assertion that records/verifies the worker version. GitHub already uses the pinned Node24 setup. Final evidence replaces ambiguous local runtime claims; historical reports are preserved with this correction. Also fixed a no-unsafe-finally cleanup assertion in the synthetic release-packaging tests and a native-config import-extension warning without suppressions.

## Windows loader failure exposed weak negative release assertions - WBS 7.1

The positive release-packaging integration test failed under verified Node24 with ERR_UNSUPPORTED_ESM_URL_SCHEME: --import received a Windows absolute path instead of a file URL. Two negative tests had passed on that same loader error, which did not prove asset rejection. Converted the loader path with pathToFileURL and strengthened negatives to require the exact map/canary rejection message. The initial 1-failed/86-passed run is not called successful packaging evidence. Reran the full suite before commit.

## Deployment mirror omitted the Vite HTML entry - WBS 7.1

The isolated sanitized Site source initially omitted index.html, so its real build failed UNRESOLVED_ENTRY. A follow-up relative-path copy used the checkout cwd incorrectly and did not copy the file; PowerShell continued to another failed build. Corrected the source/destination to verified absolute paths with ErrorAction Stop, included the HTML entry in the packaging inventory and reran the actual Site build. No publication or healthy URL was claimed from the failed builds. A build is required before the archive/publish step.

## Measured production delivery, layout and CSP issues - WBS 8.1

Actual baseline Lighthouse mobile and desktop both scored 98 Performance /100 Accessibility /96 Best Practices /100 SEO. Mobile TBT was180ms; desktop CLS0.0909604; the entry JS exceeded500kB and CSS blocked rendering. CDP Audits traced the CSP issue to Zod's caught Function() JIT capability probe, not an uncaught SDK error. Configured Zod jitless before any runtime parsing (and in unit setup) rather than weakening CSP. Split static vendor chunks with module preloads, inlined the small entry stylesheet with generated exact CSP hashes, reserved loading-page height to avoid footer shifts, and enabled normal gzip delivery in the production measurement server. Tracker/Stories/native Sentry remain enabled; no audit is disabled or score asserted before rerun. Raw before reports/CDP issue are retained.

The first optimized mobile run regressed Performance98 to95 because earlier paint exposed more script work to simulated TBT (259ms). Retained both intermediate95 runs. Cached Intl formatters/panel layout and documented Sentry production debug tree-shaking preserve all tracing/vitals/error features. Final actual mobile99/100/100/100, desktop100/100/100/100; mobile TBT147.5ms remains a documented target gap, not reported as100. Native-SDK regression confirms LCP/INP/CLS and no CSP issue. Final source:88 unit,13 UI/AA and3 SDK/security browser tests pass;0 known npm vulnerabilities. Final controlled spike:1772 requests, native LCP1312ms/INP120ms/CLS0.025544 (one sample each, no field p75). Raw reports and source hashes: verification/release-2026-12-25/final-local, lighthouse/final and spikes/final.
