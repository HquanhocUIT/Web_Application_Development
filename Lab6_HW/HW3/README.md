# Man Dan FC Matchday

React 19 dashboard with strict TypeScript/Zod, consecutive losing streak, official standings/position delta, recent results and keyboard-accessible fan Stories. **Default content is original fictional demo data**, not live results. A validated polling adapter is ready for an operator-owned same-origin football feed.

Deployed with Sites: **https://man-dan-matchday-hw3.ng-khoa-3536.chatgpt.site** (owner-private). The native publish receipt confirms publication; an unauthenticated normal-TLS request returns401. Public browser access, a real football feed and hosted Sentry ingestion are not claimed. See [deployment records](verification/release-2026-12-25/deployment/) and [remaining requirements](TASK_DECOMPOSITION.md).

## Setup and commands

Use Node 24.12+ and npm 11.7+ with this package's lockfile. On Windows verify the runtime used by npm as well as node; the runtime regression checks the Vitest worker version. From `Lab6_HW/HW3`:

```sh
npm ci
npx --no-install playwright install chromium
npm run dev
```

The demo needs no credentials. Optional overrides: copy [.env.example](.env.example) to ignored `.env.local`, then restart/rebuild. For production run `npm run build` and `npm run preview`. Checks:

```sh
npm run typecheck
npm run lint
npm run test:ci
npm run build
npm run test:e2e
npm run build:monitoring
npm run test:monitoring
npm audit
```

Playwright owns its headless local servers: production UI4183 and enabled-SDK verification4185. Set `HW3_BROWSER_MODE=dev` only to test development UI instead. Test outputs normally go to ignored `test-results/` and `artifacts/`. CI installs Chromium with OS dependencies. `npm run measure:spike -- unique-name` runs an80-second bounded loopback workload; `npm run measure:lighthouse -- unique-name` runs both default profiles against `dist-monitoring` on4187. Generate the monitoring build first. These measurement commands reserve fresh report folders and refuse to overwrite evidence. They do not contact a real provider or Sentry project.

## Architecture and reuse

```mermaid
flowchart LR
  UI[React dashboard / Stories] --> App[Injected polling lifecycle]
  App --> Domain[Pure streak / standings / eligibility]
  App --> HTTP[Zod-validated same-origin adapter]
  HTTP --> Demo[Original fictional JSON]
  HTTP --> Feed[Operator-managed real feed]
  UI --> Boundary[Sentry ErrorBoundary]
  Boundary --> SDK[Native tracing / LCP INP CLS / errors]
  SDK --> Sink[Configured Sentry project or local verification receiver]
  CI[Push and PR checks] --> Artifact[Hashed release candidate]
  Artifact --> Promote[Trusted Sites promotion]
```

`src/domain` has no UI/service dependencies; `application` orchestrates injected providers/clocks and lifecycle; `adapters` handles HTTP; `ui` renders derived state; `observability` validates/sanitizes telemetry. Cleanup aborts requests and removes timers/listeners. HW1 createRoot/StrictMode/strict compiler settings, Stories IDs/aria-pressed/native-dialog/focus and revision/abort patterns were adapted into HW3. Earlier leaderboard tests informed immutable functions, not football rank rules. HW1/HW2 verification patterns informed local audits; no earlier homework's results are presented as HW3 evidence. Reuse/source-material inspection is recorded in the [WBS](TASK_DECOMPOSITION.md).

## Football and accessibility contracts

See [CONTRACTS.md](CONTRACTS.md) and exported [schemas](src/domain/contracts.ts). Final selected-club/league/season losses count newest first; wins/draws reset. Scheduled/live/postponed/void/abandoned results do not count. Duplicate IDs reconcile by revision; invalid conflicts, cross-snapshot regressions and unsafe versions are rejected. Corrections/removals recompute, rather than incrementing per notification. Complete empty history means zero; incomplete all-loss history means at leastN; incomplete empty means unknown. Other seasons/competitions cannot extend the run.

Official second-from-bottom is rankN-1 for a complete N-team table, N>=2. Actual club rank is retained elsewhere. Delta is prior official position minus current position; positive is improvement. Incompatible/missing references mean unavailable. Points ties preserve official ordering. Source time differs from fetch time; stale data is labeled after two minutes. Requests time out after10s; visible/online polling defaults30s with bounded failure backoff/Retry-After. Failed live mode retains validated data and never silently changes to demo.

Stories are original fictional text linked only to final selected-team matches. Use arrows/Home/End, Enter to open and Escape to close; focus returns safely even if a correction removes a Story. Semantic pressed controls, stable IDs, no autoplay, reduced motion, visible focus, non-color indicators, reflow/doubled text and keyboard-scrollable tables are implemented. Automated scans plus scripted keyboard/visual/contrast review do not certify every WCAG 2.2 AA criterion. Human screen-reader and cross-browser review remain outstanding.

## Configuration and Sentry

Every `VITE_*` value is public; private-looking variable names are rejected before bundling. Never store provider keys or upload tokens there.

| Variable | Default | Purpose |
| --- | --- | --- |
| VITE_DATA_MODE | demo | demo fixture or live same-origin `/api/football` |
| VITE_REFRESH_MS | 30000 | Integer10000-300000ms |
| VITE_SENTRY_DSN | empty | Real public HTTPS project DSN; empty disables external delivery |
| VITE_SENTRY_ENVIRONMENT | production | development/production/verification/test |
| VITE_RELEASE | local-unreleased | Exact release/build identifier |
| VITE_SENTRY_TRACES_SAMPLE_RATE | 0.1 | Bounded0-1; local verification uses1 |
| VITE_SENTRY_TUNNEL | unset | Only `/monitoring/envelope`, requiring an actual operator receiver |

Pinned @sentry/react11.29.0 initializes before createRoot with `browserTracingIntegration()`, native LCP/INP/CLS, global error handlers and React ErrorBoundary. It uses SDK 11 `dataCollection` privacy controls, strips URL/query/user/DOM details, scrubs error content and limits propagation to the same-origin football API. Native zero CLS stays valid; absent/unsupported vitals remain absent. No FID/TBT substitution is used for INP. Production SDK debug branches are removed; tracing/vitals are preserved. Zod jitless avoids eval probing under strict CSP. Generated security/cache headers allow the configured ingest origin or fixed tunnel and exact inline-style hashes, without unsafe-eval/unsafe-inline.

A real DSN/project was unavailable, so production has no external telemetry destination. Local tests use a clearly synthetic DSN and bounded HTTP collector, never a fabricated remote ingestion receipt. Private source maps are disabled/not uploaded; symbolication is unverified. `SENTRY_AUTH_TOKEN` would be a private server/CI upload credential, not currently consumed for upload. Do not enable the local verification receiver as a production service.

To connect real football data, provide an authorized same-origin `GET /api/football` with the canonical JSON/schema and provenance, then build live mode. A provider requiring a key needs a trusted BFF. This static deployment supplies neither a provider proxy nor real results. A partial exploratory standings response plus a403 schedule response did not establish a complete source. No denial was bypassed and no real club was silently substituted for Man Dan FC.

## CI/CD and actual evidence

Repository-root [ci.yml](../../.github/workflows/ci.yml) runs npm ci, no-emit TypeScript, ESLint, Vitest edge regressions, build, headless UI/Stories/AA and native Sentry browser checks on every push and PR, including docs-only changes. Node 24.12/npm 11.7, exact package working directories, pinned actions, read-only repository permission and credential-free PR verification are enforced. Existing lab6-pr.yml is preserved. Passing checks stage an immutable hashed release candidate; trusted Sites promotion is separate from PR execution. See [DEPLOYMENT.md](DEPLOYMENT.md) for packaging, security and rollback procedure.

[Draft focused PR1](https://github.com/HquanhocUIT/Web_Application_Development/pull/1) contains only HW3 and directly required rules/CI. Optimized-source [push51646128689](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51646128689) and [PR51646134539](https://github.com/HquanhocUIT/Web_Application_Development/actions/runs/51646134539) passed. Genuine earlier positive push/PR, docs-only triggers, isolated deliberately failing streak assertion and restored success receipts are in [GitHub evidence](verification/release-2026-12-25/github/README.md). Negative control never entered the delivery branch. External-fork execution and branch-protection changes are not claimed.

| Final local check | Actual result |
| --- | --- |
| Typecheck / ESLint / production build | Passed |
| Vitest | 88 passed,0 failed/pending |
| Production Chromium UI/AA | 13 passed,0 skipped/flaky;13 empty browser diagnostic records |
| Development Chromium UI/AA | 13 passed,0 skipped/flaky;13 empty browser diagnostic records |
| Native SDK / security Chromium | 3 passed,0 skipped/flaky;native LCP/INP/CLS and scrubbed runtime error observed |
| axe / contrast | 10 scans,0 violations;23 repeated incomplete nodes retained;15 computed contrast samples pass |
| npm audit | 0 known vulnerabilities at execution |
| Lighthouse mobile | **99/100/100/100**, LCP620.44ms, CLS0.001274, TBT147.5ms |
| Lighthouse desktop | **100/100/100/100**, LCP164.29ms, CLS0.001291, TBT0ms |
| Controlled final spike | 1772 requests/max16 concurrent; native LCP1312ms,INP120ms,CLS0.025544;all strict target budgets met |

Final [requirement review](verification/release-2026-12-25/REQUIREMENT_REVIEW.md) and [fresh development/unit checks](verification/release-2026-12-25/final-review-checks/summary.json) retain final scope/history/security findings. Raw [final regression](verification/release-2026-12-25/final-local/README.md), [all Lighthouse runs](verification/release-2026-12-25/lighthouse/README.md), [final spike](verification/release-2026-12-25/spikes/final/summary.json), [AI Failure Audit](AI_Failure_Audit.md) and [WBS](TASK_DECOMPOSITION.md) distinguish before/failure/intermediate/final evidence with hashes and actual timestamps. Native spike vitals are one synthetic session, not field p75 or hosted matchday capacity. Lighthouse navigation does not measure INP. Mobile Performance remains one point below target;147.5ms simulated blocking/retained framework-SDK code is documented, with every intermediate run preserved.

Required external acceptance remains Blocked in WBS3.3/7.3: real club/feed and authorized hosted Sentry ingestion. Owner-private authentication prevents unauthenticated live UI/header verification. Source Part 2 Slide 32 was unavailable. Full human assistive-technology/cross-browser review, real-user percentiles, private source-map upload and rollback execution remain unverified. The honest final review does not declare these unavailable checks passed.
