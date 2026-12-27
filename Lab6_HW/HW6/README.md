# HW6: Man Dan FC CI and observability

React19/createRoot, strict TypeScript/Zod football dashboard with a consecutive losing-streak counter, official second-from-bottom standings/position delta, recent results and accessible post-match Stories. Default clubs/results/reactions are clearly labeled fictional demo content. Compatible HW3 domain/feed/UI/privacy/browser code was adapted into an independent package and freshly tested here.

Final local verification: **108 Vitest and17 Playwright tests pass**; Lighthouse production monitoring build scores **100/100/100/100 on mobile and desktop**. Actual interactive LCP292ms, INP56ms and CLS0.0018308189577526516 meet strict targets in one session. These results do not establish field percentiles, hosted Sentry ingestion, remote HW6 CI or deployment. [WBS](TASK_DECOMPOSITION.md), [actual AI failure audit](AI_Failure_Audit.md), [read-only HW1-HW6 review](REPOSITORY_REVIEW.md).

## Setup and checks

Use **Node20.19+ in the20.x line, npm10**, the owning package.json/package-lock.json and engine-strict configuration. From Lab6_HW/HW6:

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

npm run test runs Vitest, bounded to2 workers to avoid competing jsdom/child-process imports. Playwright uses one headless Chromium worker:13 dashboard/Stories/AA cases plus4 SDK/security/error/vitals cases. Build both bundles first; UI uses4196 and isolated observation4198. npm run dev starts development; npm run build then npm run preview serves local production preview. To repeat the controlled80s traffic replay, npm run measure:spike -- fresh-run-id; existing evidence directories are refused and missed numeric budgets now fail the command.

Copy [.env.example](.env.example) to ignored .env.local if needed and rebuild. Vite and generated security headers use matching production env-file/shell precedence. All VITE values are public; private-looking names are rejected. Header generation fails closed on invalid config, while monitoring runtime failures do not crash football rendering.

| Variable | Meaning/default |
| --- | --- |
| VITE_DATA_MODE | demo; live requires an authorized canonical same-origin GET /api/football |
| VITE_REFRESH_MS | 30000ms; bounded10000-300000; source stale after120000ms |
| VITE_SENTRY_DSN | empty/off; public HTTPS project DSN, no private password/query/hash |
| VITE_SENTRY_ENVIRONMENT | production; development/verification/test also accepted |
| VITE_RELEASE | local-unreleased; CI uses source SHA |
| VITE_SENTRY_TRACES_SAMPLE_RATE | only1 accepted; fixed contract sampling1.0 |
| VITE_SENTRY_TUNNEL | optional exact /monitoring/envelope; requires a real trusted receiver |
| VITE_TRACE_API_ORIGIN | optional exact https://api.s3t-lab6.uit.edu.vn/; otherwise blank |

The optional lab origin authorizes tracing/CSP only; it does not provide a football feed. The static app has no provider-key proxy. See [feed contract](CONTRACTS.md). Live mode never silently substitutes fictional results. Keep SENTRY_AUTH_TOKEN and provider credentials server-side; source-map upload is not implemented.

## Architecture and reuse

Pure src/domain contracts/streak/standings/Story eligibility depend on neither React nor Sentry. Application feed lifecycle injects adapters, validates snapshots, aborts requests, polls/backoffs and retains labeled stale data. Presentation uses stable IDs, semantic pressed controls, keyboard/native dialogs, reduced motion, responsive tables and visible focus. Wins/draws reset the run; postponed/scheduled/live/void/abandoned fixtures do not extend it. Corrections/duplicates/conflicts and season boundaries are validated. Partial history yields an explicit lower bound/unknown. Official second-bottom is rankN-1 for a complete N>=2 table; delta is prior rank minus current rank, with incompatible references unavailable.

main.tsx initializes validation and monitoring before dynamically importing bootstrap.tsx, where React19 createRoot/StrictMode and MonitoringBoundary render the dashboard. This module boundary separates startup work while preserving early monitoring. Failed module loading has an accessible retry message and captured exception. Offscreen panels retain semantic DOM through native content-visibility:auto; modal navigation avoids scrolling the inert background. Fixed English UTC display avoids three eager ICU constructors; equivalence regressions cover leap day/timezone rollover and invalid input.

```mermaid
flowchart LR
  UI[Dashboard and keyboard Stories] --> App[Injected feed lifecycle]
  App --> Domain[Pure streak / standings / season rules]
  App --> Feed[Zod validated demo or same-origin feed]
  Boot[Early monitoring before React bootstrap] --> SDK[Sentry tracing / native errors / ErrorBoundary]
  Boot --> Vitals[Supported actual Web Vitals callbacks]
  Vitals --> Sink[Numeric distributions / local verifier or configured project]
  SDK --> Sink
```

## Exact CI and monitoring contracts

[Repository-root ci.yml](../../.github/workflows/ci.yml) is named Full-Stack CI Quality Pipeline, triggers push/pull_request, and adds quality-gate on ubuntu-latest with checkout@v4, setup-node@v4, Node20, npm cache and Lab6_HW/HW6/package-lock.json. Run steps use the HW6 working directory and exact npm ci/typecheck/lint/test plus npx playwright install --with-deps/test; both builds precede browser checks. Read-only repository permission, no persisted checkout credentials, no PR secrets or optional gates. Existing HW3 verify job bytes/semantics and lab6-pr.yml are preserved and tested.

Required [src/lib/observability.ts](src/lib/observability.ts) imports @sentry/react11.29.0 and calls Sentry.init with validated VITE_SENTRY_DSN, browserTracingIntegration() and **tracesSampleRate:1.0**. Anchored localhost/loopback/relative targets and the optional exact lab API reject arbitrary/lookalike origins. Initialization is idempotent before createRoot; no/invalid DSN keeps football usable. Native tracing/global error handlers/React ErrorBoundary remain enabled when configured.

trackCoreWebVitals uses supported web-vitals5.1 onLCP/onINP/onCLS and Sentry.metrics.distribution. Registration/duplicate/unsupported/failure guards preserve genuine zero versus absent values. Only validated numeric names/values/units are sent. LCP/INP remain milliseconds, CLS unitless; strict targets are **<2500ms / <200ms / <0.1**. Boundary values fail. Normal visible SDK batching remains; final hidden callbacks flush. TBT/FID never stand in for INP.

Privacy filters remove user/request/DOM/message/source details and retain safe IDs/numeric vitals. Strict generated CSP uses exact inline stylesheet hashes and narrow ingest/tunnel/API origins without unsafe-inline/eval. Actual verification uses a synthetic DSN, real SDK and bounded local receiver with Host/Origin/path/payload guards. The test receiver is never deployed as a production backend. Playwright observation tracing is off; **Sentry tracing stays1.0**. Actual controlled runtime ErrorEvents are deliberate fixtures, not claims of live user incidents.

Installed API types and browser envelopes verify SDK compatibility. References: [Sentry tracing](https://docs.sentry.io/platforms/javascript/guides/react/tracing/instrumentation/automatic-instrumentation/), [Sentry metrics](https://docs.sentry.io/platforms/javascript/guides/react/metrics/), [web-vitals](https://github.com/GoogleChrome/web-vitals).

## Actual final evidence - 2026-12-28

| Check | Observed result |
| --- | --- |
| Own-lock clean install/typecheck/ESLint/both builds/full browser install/audit | All9 recorded commands exit0; audit0 known advisories at execution |
| Vitest / Chromium E2E |108 /17 pass;0 failures/pending/skips/flaky |
| Accessibility |10 axe scans,0 confirmed violations;25 incomplete node occurrences retained; keyboard/focus/reflow/contrast checks pass |
| Current explicit callbacks | LCP292ms, INP56ms, CLS0.0018308189577526516; one session |
| Lighthouse final mobile / desktop |100/100/100/100 for both; original JSON/HTML preserved |
| Final Lighthouse LCP / CLS | Mobile625.219ms /0; desktop165.45ms /0.001291080378772888 |
| Corrected controlled traffic replay |1774 requests/max16 concurrent; LCP1096ms, INP40ms, CLS0.025482455873842593; one captured controlled error |

[Final clean execution](verification/final-followup-2026-12-28/README.md) saves commands/raw logs/machine reports/envelopes and AI-viewed screenshots; compiled monitored bytes exactly match Lighthouse. [All fresh Lighthouse stages](verification/lighthouse-followup-2026-12-28/README.md) preserve baseline93 mobile and94/96/98 intermediates before final100, default mobile/desktop configuration, time/URL/tool/browser and raw/compressed hashes. Remaining framework/SDK coverage and dependency diagnostics are retained despite rounded100 category scores. Local runs vary; no repeatability/field guarantee. Navigation Lighthouse does not measure INP.

[Replay evidence](verification/matchday/README.md) retains the first200ms INP miss and corrected strict-gate run. [Earlier independent viewport sessions](verification/interactive-2026-12-28/README.md) precede the last Story change and are not relabeled final. The AI audit preserves actual installation/audit/env-header/timeouts/evidence-orchestration failures and fixes; no earlier failure was overwritten.

App/server/CI checks use actual Node20.20.2/npm10.9.0. Current external Lighthouse13.9.1 runs on separate Node24.12/Chrome161 so the obsolete vulnerable Lighthouse12 graph stays outside the app/CI graph. On this nearly-full D drive, independent own-manifest dependencies and ignored browser runtime output use C temp stores/junctions; normal installation needs adequate disk. No prior homework or user data was deleted. ESLint9 registry deprecation remains documented; terminal warnings are distinct from verified zero unexpected browser diagnostics.

## Deployment and remaining external acceptance

[DEPLOYMENT.md](DEPLOYMENT.md) and netlify.toml provide a static-host candidate with correct base/publish/runtime, generated headers, public env setup, promotion checks and rollback instructions. Publish ordinary dist only, never dist-monitoring/source/secrets/test receiver. No HW6 deployment/URL/hosted headers are verified.

[Read-only public GitHub checks](verification/deployment-2026-12-28/review.json) found14 historical HW3 runs and no matching HW6 source (commit endpoint422); these are not HW6 CI results. No matching hosted Ubuntu run, real football source, real Sentry config/ingestion, physical-device/field p75, source-map upload or full human assistive-technology/cross-browser review is claimed. actionlint was unavailable; actual YAML parsing/typed workflow and preservation tests passed. Automated AA and Lighthouse scores do not certify all WCAG2.2AA. External acceptance is explicitly Blocked in WBS7.1.
