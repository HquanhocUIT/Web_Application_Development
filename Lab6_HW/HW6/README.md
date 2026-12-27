# HW6: Man Dan FC CI and observability

React19/createRoot, strict TypeScript/Zod football dashboard with consecutive losing streak, official second-from-bottom standings/position delta, recent results and accessible post-match Stories. Default content is explicitly fictional demo data, not verified live football. Compatible HW3 domain/feed/UI/Stories/privacy/browser patterns were adapted into an independent package; prior homework evidence or deployment receipts are not HW6 results.

Required code: [root CI](../../.github/workflows/ci.yml) and [src/lib/observability.ts](src/lib/observability.ts). Implementation/verification history: [WBS](TASK_DECOMPOSITION.md), [actual failure audit](AI_Failure_Audit.md).

## Setup and required checks

Use **Node20.19+ in the20.x line and npm10**. Engine-strict rejects other Node majors/unsupported dependencies. From this owning directory:

```sh
npm ci
npm run typecheck
npm run lint
npm run test
npm run build
npm run build:monitoring
npx playwright install --with-deps
npx playwright test
```

npm run test is Vitest. Default Playwright includes separate ui and observability projects, both headless Chromium. Build both bundles first: UI uses4196, isolated SDK verification4198. npm run test:monitoring is the optional standalone observation configuration. For interactive use: npm run dev; production preview: npm run build then npm run preview. Optional live feed requires an operator-owned canonical same-origin GET /api/football satisfying [CONTRACTS.md](CONTRACTS.md); no provider key belongs in frontend code and no real feed is claimed.

Copy [.env.example](.env.example) to ignored .env.local if needed, then rebuild. Vite and the security-header builder use matching production env-file/shell precedence. Runtime monitoring initialization fails open for football rendering; production header generation rejects invalid config so a failed build must not be published. Every VITE variable is public; private-looking VITE names are rejected before bundling/headers.

| Configuration | Default / meaning |
| --- | --- |
| VITE_DATA_MODE | demo; live never silently falls back to fictional results |
| VITE_REFRESH_MS | 30000ms; validated10000-300000; stale data labeled after120000ms |
| VITE_SENTRY_DSN | empty/off; public HTTPS project DSN with no private password/query/hash |
| VITE_SENTRY_ENVIRONMENT | production; development/verification/test also accepted |
| VITE_RELEASE | local-unreleased; exact public release/build ID; CI uses commit SHA |
| VITE_SENTRY_TRACES_SAMPLE_RATE | only1 accepted; exact contract uses tracesSampleRate:1.0 |
| VITE_SENTRY_TUNNEL | optional exact /monitoring/envelope; configure a real trusted server first |
| VITE_TRACE_API_ORIGIN | empty/off; only exact HTTPS api.s3t-lab6.uit.edu.vn origin, optional trailing slash |

The trace API variable authorizes narrowly anchored trace propagation/CSP only; it does not configure a live football provider. localhost/loopback and relative football requests are narrowly matched. Lookalike domains, arbitrary API origins, HTTP lab URLs, credentials and extra configured paths/query are rejected. No global wildcard is used. SENTRY_AUTH_TOKEN would be private server/CI configuration; source-map upload is not implemented or claimed. .env files/dependencies/build output are ignored.

## CI contract and preservation

The root workflow name is **Full-Stack CI Quality Pipeline**, triggers push and pull_request, and adds quality-gate on ubuntu-latest with actions/checkout@v4, actions/setup-node@v4, Node20, cache:npm and cache-dependency-path:Lab6_HW/HW6/package-lock.json. All run commands default to Lab6_HW/HW6. It runs exact npm ci/typecheck/lint/test, both production/monitoring builds, npx playwright install --with-deps and npx playwright test. Repository permissions stay contents:read, checkout credentials are not persisted and no PR secrets are required. Failure evidence is uploaded; gates are not made optional.

Existing HW3 verify job bytes/semantics and lab6-pr.yml are preserved. Typed YAML/contract tests compare the old job fixture and exact required commands/order/paths. [Preservation hashes](verification/ci-preservation.json) and [actual local equivalent checks](verification/ci-2026-12-28/README.md) are retained. No remote git push/Actions run is claimed. Local execution is Windows: successful browser install does not prove Ubuntu OS-library installation. actionlint was unavailable; actual YAML parsing and typed contract checks passed.

## Sentry and actual Web Vitals

src/lib/observability.ts imports @sentry/react11.29.0 and initializes before createRoot with VITE_SENTRY_DSN, browserTracingIntegration() and fixed1.0 sampling. Successful initialization is idempotent; missing/invalid DSN or SDK failure does not crash the app. React ErrorBoundary, native global error handlers and native tracing/vitals remain enabled when configured.

trackCoreWebVitals uses supported web-vitals5.1 onLCP/onINP/onCLS and Sentry.metrics.distribution. It registers once per page outside React effects, avoids duplicate callbacks/StrictMode registration and forwards only validated numeric names/values/units, not DOM entries, IDs or attribution. LCP/INP remain milliseconds; CLS is unitless. A real API-reported zero is valid; missing, non-finite, negative or unsupported metrics stay absent. There is no FID/TBT substitution or fabricated zero. Normal SDK batching remains on visible interactions; final hidden callbacks flush pending numeric records.

| Metric | Strict target |
| --- | --- |
| LCP | <2500ms (2.5s) |
| INP | <200ms |
| CLS | <0.1 unitless |

Unit tests enforce exact failing boundaries and validation. Browser tests exercise real interaction/page lifecycle and record actual wire units/values/classifications; they do not turn a timing miss into a production-SLO guarantee. [Corrected explicit callback evidence](verification/explicit-vitals-corrected-2026-12-28/README.md) records one real local session: LCP412ms, INP128ms, CLS0.0018308189577526516, all strict targets met. The earlier216ms INP miss and storage-failing run remain saved. [Accepted final checks](verification/accepted-final-2026-12-28/README.md) passed104 unit and17 browser tests; latest actual values were LCP288ms, INP112ms and the same unitless CLS0.0018308189577526516. These are separate real sessions, not inferred values or a percentile.

The local verification build forces a clearly synthetic DSN, real SDK and bounded same-origin HTTP envelope receiver; no hosted ingestion or credentials are needed. It rejects wrong Host/Origin, unsafe paths and oversized payloads, serves generated strict CSP and records scrubbed runtime errors. It is a test receiver, not a production service. Playwright observation-project tracing is off to avoid measurement overhead; **Sentry tracing stays enabled1.0**. UI failure traces remain enabled. Metrics/error collection does not establish field p75, hosted Sentry acceptance or matchday capacity.

Privacy: dataCollection disables user/cookies/HTTP bodies/headers/query/frame context. Event/span/metric hooks strip raw messages, user/request/DOM fields and source context while retaining safe trace IDs and numeric native vitals. Unexpected browser diagnostics are checked; deliberately dispatched synthetic ErrorEvents are labeled separately. Source maps/private credentials are not published. Configured headers permit only self, the actual authorized ingest origin or fixed tunnel, and the optional exact lab API; inline styles use hashes, never unsafe-inline/eval.

SDK references: [Sentry React tracing](https://docs.sentry.io/platforms/javascript/guides/react/tracing/instrumentation/automatic-instrumentation/), [supported metric API](https://docs.sentry.io/platforms/javascript/guides/react/metrics/), [web-vitals callbacks](https://github.com/GoogleChrome/web-vitals). Installed types and actual local browser envelopes, not docs alone, establish this package's compatibility.

## Architecture and retained functionality

```mermaid
flowchart LR
  UI[React dashboard and keyboard Stories] --> App[Injected feed lifecycle]
  App --> Domain[Pure streak / standings / season rules]
  App --> Adapter[Zod validated same-origin or fictional demo feed]
  UI --> Boundary[Sentry error boundary]
  Boundary --> Init[Required lib observability module]
  Init --> SDK[Native browser tracing and global errors]
  Init --> Vitals[Supported callbacks / numeric privacy / strict budgets]
  Vitals --> Metrics[Actual Sentry distributions]
  SDK --> Sink[Configured project or isolated local receiver]
  Metrics --> Sink
```

Losses count newest final selected-team matches only; wins/draws reset. Postponed/scheduled/live/void/abandoned matches do not extend the streak. Revisions/duplicates/conflicts, season boundaries and incomplete history are validated; unknown is not invented zero. Official second-from-bottom is rankN-1 in a complete N>=2 table, and delta is prior rank minus current rank. Stable IDs, semantic pressed controls, native dialog focus/Escape/navigation, reduced motion, responsive tables, reflow and safe Story removal are preserved. Automated AA/contrast plus scripted keyboard checks and visual review are not complete human screen-reader/cross-browser certification.

## Actual production measurement and limits

[Production Lighthouse reports](verification/lighthouse-2026-12-28/README.md) retain original lossless JSON/HTML, hashes, URL/config/time/browser/commands. Mobile **95/100/100/100**, desktop **100/100/100/100**, real SDK enabled with synthetic local delivery. Mobile Performance remains below the100 target:249ms TBT and framework/SDK dependency/coverage diagnostics remain; required tracing/error/Story functionality was retained. Navigation Lighthouse does not measure INP; neither TBT nor its legacy FID diagnostic is reported as INP.

The app/build/CI use Node20.20.2. Current Lighthouse13.9.1 was run separately on Node24.12 because the older Node20-compatible Lighthouse tree had30 advisories and was removed from the application/CI graph. This external CLI did not modify any prior homework or change the Node20 contract. It measured the actual Node20-built production monitoring bundle. No old homework's scores were reused.

On this host D was nearly full. Independent dependencies live at C:/Users/me/AppData/Local/Temp/codex-hw6-dependencies-20261227 behind ignored HW6/node_modules. Generated browser output lives at C:/Users/me/AppData/Local/Temp/codex-hw6-runtime-20261228 behind ignored test-results. The earlier full failed archive is preserved there with a recorded SHA256; critical failed logs/metric data are committed. Current browser evidence archives intentionally contain current JSON only, not stale duplicated screenshots. These are temporary host-local storage workarounds; a normal install/test run needs enough disk. No earlier homework/user files were deleted. ESLint9 is registry-deprecated; the exact Node20 contract and time-specific zero-advisory checks do not imply ongoing tooling maintenance.

No hosted Sentry, verified real football feed, deployment, remote Actions execution, field percentiles, full human assistive-technology review or Linux-runtime result is fabricated. See the WBS and actual audit for all passing/failed/unexecuted evidence.

Final review also fixes a real env-file/CSP mismatch and tests it in isolated child processes: file-provided public DSN/API, shell precedence, blank API override, tunnel-only self delivery and private-key-name rejection all pass. An actual failing pre-fix assertion and a subsequent case-timeout failure are preserved separately. The measured compiled production asset hashes still match after this Node-only correction. Final source/workflow/evidence review and current accepted results are in the final guide.

The local SDK receiver applies generated _headers for verification. A production host must apply equivalent headers; Vite preview is a local preview and does not itself configure your hosting platform.

Deployment candidate and release verification/rollback: [DEPLOYMENT.md](DEPLOYMENT.md). No HW6 publication receipt is claimed.

## Follow-up accepted results - 2026-12-28

[Fresh Lighthouse ledger](verification/lighthouse-followup-2026-12-28/README.md): final mobile/desktop **100/100/100/100**, all prior93/94/96/98 mobile attempts retained. Final [clean checks](verification/final-followup-2026-12-28/README.md) passed108 Vitest/17 Playwright and all9 commands, with actual LCP292ms/INP56ms/CLS0.0018308189577526516. The rebuilt monitored bundle exactly matches measured bytes. [Controlled replay](verification/matchday/README.md) corrected1774-request run meets strict budgets; first INP200ms miss remains saved. These current results supersede earlier task4.1 metrics above without relabeling old evidence. Required early Sentry/tracing/errors, tracker/standings/Stories, keyboard and security remain enabled.
