# HW3 - Man Dan FC Streak Tracker, CI/CD & Observability

## Scope, status and execution rules

Planning baseline: 2026-12-24. Assignment weight: **20%**; verified AI Failure Audit component: **15%**, as supplied. Governing documents: [project_rules.md](../project_rules.md) and [repository AGENTS.md](../../AGENTS.md).

Planning baseline was committed before implementation. On 2026-12-25 the user authorized setup, football data/domain integration, live refresh, responsive dashboard and Stories. The current request additionally authorizes CI, Sentry, controlled spikes, deployment when access exists, Lighthouse and final review. Statuses below track actual work. Required integration file: repository-root `.github/workflows/ci.yml`. It now runs HW3 checks while `.github/workflows/lab6-pr.yml` remains preserved.

Implement in `Lab6_HW/HW3` as an independently owned package. Adapt compatible code into HW3; preserve HW1, HW2, previous labs and unrelated working-tree changes. The specifically requested root CI file is the authorized shared-file exception; add scoped HW3 jobs without replacing other workflows. Do not add user accounts, uploads or unrelated platform features merely because HW1 has them.

Use clean architecture: pure match/streak/standings domain; application use cases and state orchestration; injected provider/clock/telemetry adapters; React presentation. Candidate baseline is React 19/Vite and strict TypeScript from HW1, with Zod validation at runtime boundaries. Verify exact dependency/Node compatibility before choosing versions; earlier package versions are not proof of a compatible HW3 installation.

For each ready leaf: mark In progress, implement its acceptance criteria, test it, retain actual commands/results/evidence, update status and commit with the WBS ID before the next task. Failed acceptance remains incomplete or Blocked with a reason. Status vocabulary: Not started, In progress, Blocked, Done. Parent headings group deliverables; leaves below carry scope, dependencies, acceptance and tests. No test, score, live service, traffic metric or deployment result may be fabricated or borrowed from a previous homework.

## Inspection and reuse decisions

| Inspected source | Planned compatible reuse | Required adaptation / evidence boundary |
| --- | --- | --- |
| `Lab6_HW/HW1/client/main.tsx`, `tsconfig.base.json`, package/configuration | React createRoot/StrictMode and strict compiler/package structure | Independent HW3 manifest/lockfile and explicit no-emit checking; select supported Node runtime. HW1 authentication/database/upload services are not HW3 prerequisites. |
| `Lab6_HW/HW1/client/social/Stories.tsx`, `Stories.test.tsx`, `contracts.ts` | Stable IDs, semantic controls, aria-pressed, native dialog, arrow/Home/End navigation, focus restoration and no-autoplay interaction | Replace fictional community schema/content with match-linked fan reactions and final-match eligibility. Validate empty/removed active items and cleanup. Keep fixture content explicitly fictional. |
| `Lab6_HW/HW1/client/social/sync.ts`, `useCommunityFeed.ts`, `pusher.ts` | Snapshot/revision reconciliation, deduplication, aborted requests, bounded catch-up, fallback polling and lease cleanup | Copy the lifecycle concepts into a match/table adapter. Do not import HW1 Firebase/session assumptions or require Pusher unless the selected provider needs it. Recompute from authoritative results rather than incrementing on each event. |
| `Lab3_HW/src/homeworks/PUBGArena/leaderboardUtils.ts`, its tests, `components/LeaderboardPanel.tsx` | Pure derived ordering, immutable input handling, deterministic tests and loading/error/empty presentation | PUBG metrics/name-based tie-breaks cannot establish football standings. Use the official league order/rank; validate selections instead of copying unchecked select casts. |
| `Lab3_HW/src/homeworks/PUBGArena/usePubgAirdropTimer.ts` and tests | Injected-clock/time-boundary reasoning and timer cleanup | A loss streak is a sequence of final match results, not elapsed time. No complete football losing-streak implementation was found in the searched labs. |
| `Lab6_Ex/Ex3/package.json`, `vitest.config.mjs`, `playwright.config.mjs`, unit/E2E tests | Separate no-emit/lint/Vitest/headless-browser gates, deterministic fixtures, failure traces and keyboard assertions | Use HW3-owned dependencies and strict TS tests; remove cross-exercise module resolution and unrelated fixture services. Preserve the distinction between test simulation and live integration. |
| `.github/workflows/lab6-pr.yml` | Least-privilege permissions, explicit working directories, lockfile caching, browser install and artifact retention | Its path filter does not satisfy every-PR HW3 verification. Create the exact `ci.yml` file, verify action releases and pin reviewed revisions during implementation; do not copy old action/Node versions blindly. |
| `Lab6_HW/HW1/tests/browser/accessibility.spec.ts`, `tests/fixtures/audit-frontend.ts`, `playwright.config.ts` | axe AA/keyboard/reflow/console checks; production Lighthouse mobile/desktop report capture | Adapt flows to tracker/Stories; do not copy authentication/upload flows or ignore HTTPS errors on the public deployment. HW1 scores are not HW3 scores. |
| `Lab6_HW/HW2/test/measure-fixture.ts`, `report-directory.ts`, `report-directory.test.ts` | Source/version provenance, actual report parsing, fresh output reservation and overwrite rejection | Run against the actual HW3 production app, not HW2's tiny static fixture. Keep benchmark and field evidence separate. HW2's source-specific approval host is not an automatic HW3 requirement. |
| HW1/HW2 README, WBS and `AI_Failure_Audit.md` | Requirements/evidence mapping, honest failed-attempt records and explicit local/live limitations | Record new HW3 observations only; no reused green CI, provider receipt, Lighthouse result or invented AI failure. |

No existing Sentry initialization was found in the searched earlier lab source. New Sentry integration and a football streak domain require their own implementation and verification.

### Slide 32 materials check

Read-only repository search, excluding installed/build/cache trees, found no source `.ppt`, `.pptx` or `.odp` deck or matching Lab6/Part/Slide PDF. Text extracted in memory from `Lab6_Ex/Lab6_Ex_Bao_cao_anh.docx` and the five available `Lab5_HW/reports/*.docx` reports had no Slide 32/Part 2/Man Dan/losing-streak/Sentry contract match. The source **Part 2 Slide 32 contract was unavailable**. The supplied assignment is the available specification; reconcile any later-supplied slide before accepting conflicting behavior. Reports were not edited.

## Contract decisions and prerequisites to resolve

1. **Club/data identity:** Keep the requested display name Man Dan FC. Its real provider team ID, league, season, licensed live source and refresh/SLA are unspecified. Do not silently map it to another club or invent scores. Task 1.1 records the mapping/contract; unresolved external details gate 3.1 and live acceptance, while pure logic/fixture work can proceed against explicit canonical contracts.
2. **Streak scope:** Proposed baseline is the selected league and season, ordered by official played sequence/time, counting only final completed results. Win or draw ends a consecutive losing streak. In-progress/provisional scores do not become completed losses. Define abandoned/awarded/replayed matches, extra-time/penalties if relevant, season boundary and corrections from the actual provider/slide. Do not silently broaden to all competitions. An incomplete historical prefix cannot prove an exact streak if every loaded result is a loss; fetch enough history or report a lower bound/unknown honestly.
3. **Standings:** Track the club's real current position plus whether it is second-from-bottom. For a complete league of N >= 2 teams, second-from-bottom is position N-1, not a hardcoded 19. Show the actual occupant/rank if the tracked club is elsewhere. Proposed position delta is previous agreed official reference position minus current position: positive means improvement, zero unchanged, negative decline. Confirm and label the reference period (prefer previous completed round); missing or incompatible baseline is unavailable, not an invented zero or silently previous poll. Respect official tie-break/rank decisions and incomplete-table limits.
4. **Live versus demo:** Local fixtures and replayed event streams are clearly labeled simulated. Live mode requires an authorized real source, timestamps/provenance, bounded updates and a freshness indicator. An offline mock deployed at a real URL does not alone satisfy live-feed acceptance. If feed access is unavailable, keep that acceptance Blocked and retain the useful offline implementation/tests.
5. **Fan Stories:** Plan curated read-only, match-linked text/image reactions; show after the relevant match is confirmed final. Use authorized/licensed or original assets. Fictional reactions remain labeled fictional; do not attribute fabricated quotes to real fans. User posting/moderation/authentication is outside the supplied contract unless Slide 32 adds it.
6. **Hosting/Sentry:** No HW3 public deployment URL, selected hosting project, feed credentials or Sentry project/DSN was supplied or verified in this planning step. Inspect existing authorized setup/connections before requesting missing setup locations during implementation; never ask for secret values in chat. A local URL, placeholder DSN or intercepted test envelope is not proof of deployment or Sentry ingestion. Gates 5.2/7.1/7.2 record unavailable live checks explicitly.
7. **Runtime topology:** Prefer a single React dashboard with provider-independent ports. Decide in 1.1 whether a keyless CORS-approved source permits direct reads or requires a minimal same-origin server adapter for privileged provider keys, quotas/cache and stream fan-out. Hosting must support that decision. Avoid copying HW1's full backend or exposing a provider key in VITE variables. No unauthenticated public match-result write API is required.

### Current documentation findings, not runtime proof

The [Sentry React guide](https://docs.sentry.io/platforms/javascript/guides/react/) documents `@sentry/react` and `browserTracingIntegration()` for React SPAs. The [automatic instrumentation guide](https://docs.sentry.io/platforms/javascript/tracing/instrumentation/automatic-instrumentation/) describes LCP/CLS and INP collection; current SDK behavior also has version-specific Web Vitals options. Task 1.2 must verify installed exports/peers and task 5.2 must observe all three metrics. Do not replace INP with FID or treat Lighthouse TBT as measured field INP. Use the requested named integration; select routing/configuration that preserves it or document a real contract conflict before substitution.

[GitHub workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) confirms workflow location and pull-request trigger/filter behavior. Plan `.github/workflows/ci.yml` on every `pull_request`, including docs-only/fork PRs: no branch/path filter or job condition that silently omits the four mandatory gates. PR verification is credential-free, using controlled data and telemetry transports. Privileged deploy/source-map steps belong only to trusted release execution, not untrusted PR code.

These sources were read on 2026-12-24. No HW3 dependencies were installed, SDK compile checks performed, workflow run, Sentry events ingested or endpoint deployed during planning.

## Numbered WBS

### 0. Planning

#### 0.1 - Inspect requirements, source materials and reuse; create WBS

- **Dependencies:** None.
- **Scope / acceptance:** Read project/root rules, HW1/HW2/earlier patterns and existing workflow; check Slide 32 availability; record all requirements, reuse limits, external prerequisites and planned verification. Create only this document.
- **Tests / evidence:** Read-only source/material/documentation review; numbered-task/dependency/status/coverage/local-link and scoped Git diff checks. Actual planning observations are recorded above and in the ledger below.
- **Status:** Done.

### 1. Contracts and project foundation

#### 1.1 - Define football, live-data, Stories and observability contracts

- **Dependencies:** 0.1.
- **Scope / acceptance:** Define canonical match status/identity/revision/time, league/table/reference snapshot and match-linked Story schemas; confirm streak policy, delta sign/reference and freshness thresholds. Record club/provider/season/rights and Slide 32 gaps without inventing them. Freeze fixture contracts independently; unresolved real-source details block their owning integration, not pure tests. Decide source/BFF/hosting boundaries and scoped telemetry/data permissions.
- **Tests:** Review valid/invalid and ambiguous examples: draw/win/reset, unfinished/void/corrected results, incomplete history/table, changed season, equal points, absent baseline and stale feed. Trace examples to assignment and mark unresolved decisions explicitly.
- **Status:** Done.

#### 1.2 - Set up isolated strict TypeScript package and clean architecture

- **Dependencies:** 1.1.
- **Scope / acceptance:** Create HW3-owned npm manifest/lockfile and domain/application/adapters/UI separation. Verify React/Sentry/Vitest/Playwright/build-tool peer/runtime compatibility before pinning; choose supported Node runtime (24.12+ is the existing homework candidate). Add explicit `tsc --noEmit`, ESLint, Vitest, headless Playwright, build/preview scripts and ignored local env files. Runtime configuration/API boundaries use Zod; tests work without live keys.
- **Tests:** Clean npm ci, typecheck, lint, production build and minimal real rendering/test-runner smoke; prove configuration validation, no privileged values in frontend output, and no dependencies imported through another lab's node_modules. Record versions/actual commands, not just successful dependency installation.
- **Status:** Done.

### 2. Canonical state and streak-edge regression

#### 2.1 - Normalize and validate match/table snapshots

- **Dependencies:** 1.2.
- **Scope / acceptance:** Implement pure canonicalization for stable match/team/competition/season IDs, nonnegative integral scores, finality, revision and UTC sequence. Deduplicate by identity with authoritative revision handling, separate tracked club/competition and expose invalid/ambiguous/incomplete data. Support corrected/removed matches through recomputation; never mutate provider input.
- **Tests:** Vitest fixtures for unordered/equal-time records, duplicate/replayed IDs, conflicting revisions, timezone boundaries, home/away perspective, invalid scores/nulls/future corrupt records, different teams/seasons and coverage gaps. Deterministic results must not invent an order for an ambiguous streak boundary.
- **Status:** Done.

#### 2.2 - Implement pure consecutive-loss counter with edge tests

- **Dependencies:** 2.1.
- **Scope / acceptance:** Derive current consecutive final losses from canonical results under 1.1 policy; reset on final win/draw, ignore non-final/void fixtures as specified, and distinguish zero, unknown and lower-bound history. Repeated notifications cannot add losses twice; corrections/season changes recompute accurately. Pure domain code has no React, network, storage, wall-clock or telemetry side effects.
- **Tests:** Table-driven Vitest cases: empty complete history; all losses; loss-win-loss; loss-draw-loss; latest win/draw; ongoing/scheduled/postponed/abandoned; duplicate/out-of-order delivery; corrected score/finality; mixed competitions/home-away; incomplete prefix; season reset and long runs. Compare expected sequences/counts and immutable inputs; add regressions for every actual defect found.
- **Status:** Done.

#### 2.3 - Implement official standings, second-from-bottom and delta logic

- **Dependencies:** 2.1.
- **Scope / acceptance:** Validate complete league size/unique club positions and use official ranking/tie-breaks. Derive N-1 occupant and tracked-club indicator; do not force the club to remain second-last. Compare only compatible current/reference snapshots and expose comparison period/time. Missing, stale, partial or incompatible baseline remains unavailable.
- **Tests:** Vitest cases for 20/18/2/1-team tables, rank N-1 versus last, club outside bottom two, improvement/decline/zero, multi-position jumps, tied points with official ordering, missing/duplicate clubs/ranks, partial table, changed competition/season/reference and delayed standings. Check positive delta means improvement and unknown never equals measured zero.
- **Status:** Done.

### 3. Live integration and resilient updates

#### 3.1 - Implement validated same-origin feed adapter and offline fixtures

- **Dependencies:** 1.1, 1.2, 2.1. Live upstream acceptance is split into 3.3 so local integration can be completed honestly.
- **Scope / acceptance:** Implement the approved provider read contract with provenance/as-of times, Zod validation, enough result history and official standings/reference data. Keep privileged keys in the server/managed environment when needed; restrict upstream targets, bound pagination/timeouts/cache/quotas and sanitize errors. Provide deterministic fixture mode with conspicuous labeling; missing live credentials never silently promotes fixtures to live.
- **Tests:** Adapter integration fixtures for happy path, malformed payload, partial history, pagination, 401/403/429/Retry-After, unavailable/slow service, stale or divergent snapshots and abort. Verify redacted logs/bundles. Live source receipt is checked separately in 3.3, never inferred from HTTP fixtures.
- **Status:** Done.

#### 3.2 - Implement live state orchestration, recovery and cleanup

- **Dependencies:** 2.2, 2.3, 3.1.
- **Scope / acceptance:** Use bounded provider-appropriate polling or an authorized stream, with freshness/connection/as-of UI state, jitter/backoff, dedup/revision reconciliation and reconnection catch-up. Separate match and standings timestamps; do not present a stale table as a new official rank. Abort in-flight work and release timers/listeners/leases on unmount, season/team change and hidden-tab policy. Apply coalesced updates without duplicate subscriptions or UI storms.
- **Tests:** Fake-clock and adapter integration tests for duplicate/out-of-order/corrected events, overlapping/late requests, reconnect gaps, stream loss/poll fallback if used, 429 recovery, tab return, StrictMode remount, selection change and teardown. Verify exactly one current data owner and no stale result overwrites or warnings. Measure observed update latency against the 1.1 target.
- **Status:** Done.

#### 3.3 - Verify authorized upstream live football data

- **Dependencies:** 3.1; an authorized complete source and explicit real-club mapping.
- **Scope / acceptance:** Verify a real provider with result history, official standings and timestamps; retain sanitized provenance. Use actual club names in live mode and fictional Man Dan FC content only in demo. Confirm source rights/limits; never bypass access denial or relabel a partial data source as a verified complete feed.
- **Tests:** Genuine source response, schema normalization, history completeness and timestamp checks; document unavailable position references as unavailable. User delegated implementation decisions on 2026-12-25. A public ESPN standings read succeeded but its team schedule returned HTTP 403, so no complete live source was verified. No provider credentials/configuration is present. Local canonical HTTP adapter tests do not establish this acceptance.
- **Status:** Blocked. Complete authorized live feed not available; no invented provider/team mapping or results.

### 4. Tracker UI and accessible post-match Stories

#### 4.1 - Build responsive streak and league dashboard

- **Dependencies:** 2.2, 2.3, 3.2.
- **Scope / acceptance:** Render live loss count, current club rank, second-from-bottom context and clearly signed/labeled position delta with reference period. Show loading/empty/error/offline/stale/unknown states and source/time information. Live changes are polite and concise for assistive technology, not announced on every poll. Use semantic headings/table or labeled list, stable IDs, validated controls and a consistent fictional-club presentation until real mapping is confirmed.
- **Tests:** Component tests for each state, zero versus unavailable, delta direction/copy and unchanged repeated snapshots. Playwright replayed updates verify visible counters/ranks/latency, retry/reconnect and narrow/mobile/tablet/desktop layouts. Fixture flows are labeled simulated, not evidence of external live delivery.
- **Status:** Done.

#### 4.2 - Adapt interactive fan-reaction Stories for completed matches

- **Dependencies:** 1.2, 2.1, 3.2.
- **Scope / acceptance:** Adapt HW1's tested carousel/dialog with stable Story IDs, explicit match association, accessible names/aria-pressed, keyboard navigation/focus restoration, empty/error state, responsive media and no uncontrolled autoplay. Reactions appear only for eligible final matches and reflect corrections/selection changes. Curated fictional material is labeled; real content has source/permission and safe text/URL handling.
- **Tests:** Vitest/component tests for completion eligibility, duplicate/removed Story, empty list, keyboard/Home/End, dialog close/Escape and restored focus. Headless Playwright checks match-final transition, selecting/advancing Stories, media error, reduced motion and retained usability on mobile. Verify unauthorized markup/URLs are rejected, and record actual failures if found.
- **Status:** Done.

#### 4.3 - Verify WCAG 2.2 AA, responsiveness and console cleanliness

- **Dependencies:** 4.1, 4.2.
- **Scope / acceptance:** Fix confirmed AA failures across tracker, standings, live status/error feedback and Story dialog; provide keyboard access, focus visibility/return, non-color delta meaning, contrast, labels, reflow and accessible media alternatives. Combine axe AA with manual keyboard/interaction and visual review. Preserve functionality and all diagnostics; no warning suppression or false full-conformance claim from automation.
- **Tests:** Headless checks at 320/390/768/1440px, 200% text resize, zoom/reflow, touch targets and reduced motion; inspect contrast/incomplete findings manually where necessary. Capture dev and production browser warnings/errors and require zero in verified app flows. Retain screenshots/axe/focus evidence and unresolved manual items distinctly.
- **Status:** Done.

### 5. Sentry and matchday observability

#### 5.1 - Integrate Sentry React tracing and privacy-safe configuration

- **Dependencies:** 1.2.
- **Scope / acceptance:** Initialize the installed `@sentry/react` before first render using the required `browserTracingIntegration()`, environment/release identifiers, React error boundary and an explicit bounded sampling policy. Distinguish public DSN from privileged auth/upload tokens; validate config. Normalize names/cardinality, restrict trace propagation and redact sensitive request/query/body/breadcrumb data. Configuration/SDK failures must not break the tracker. Error/performance telemetry scope stays proportional to the assignment.
- **Tests:** Compile actual SDK calls; unit/integration checks for initialization once, StrictMode behavior, missing/invalid config, normalized tags, allowed trace targets, redaction and usable error fallback. Local tests capture transport/envelopes without sending to a real project; assert telemetry contains no credentials or private fan content. Record sample settings and dependencies.
- **Status:** Done.

#### 5.2 - Verify LCP, INP and CLS collection and lifecycle

- **Dependencies:** 4.1, 4.2, 5.1.
- **Scope / acceptance:** Verify all three named Web Vitals with the pinned SDK and supported browsers, including page-load, real interactions and finalization/visibility/navigation lifecycle. Retain units, sample counts, release/environment and missing/unsupported states. Do not accept an import/init spy, zero with no samples, FID, or Lighthouse TBT as proof of INP. Prevent double instrumentation; preserve requested integration when selecting router behavior.
- **Tests:** Real headless browser plus SDK transport inspection for LCP/INP/CLS; perform actual Story/control interactions and finalize metrics. Test unsupported/missing values, duplicate collection and redacted low-cardinality payloads. Source-map/release attribution and genuine Sentry ingestion are additionally verified on deployment in 7.2; intercepted local envelopes are labeled local.
- **Status:** Done.

#### 5.3 - Exercise controlled matchday baseline, spike and recovery

- **Dependencies:** 3.2, 4.3, 5.2.
- **Scope / acceptance:** Define workload numbers/duration/concurrency and stop conditions before running: steady baseline, ramp/spike, sustained burst, upstream delay/rate-limit and recovery. Use owned local/staging targets with synthetic feed traffic, not unbounded third-party provider load. Check UI freshness/correctness, CWV, event backlog, memory/resource cleanup, error rate and telemetry volume/sampling. Planning budgets: LCP <=2.5s, INP <=200ms, CLS <=0.1 where the measured scenario supports those metrics; refine justified workload budgets in the test plan without relabeling failures as successes.
- **Tests:** Repeatable bounded request/event generator plus interacting browser sessions; preserve exact configuration, hardware/browser, timestamps, raw distributions/sample counts and before/after tuning. Verify no dropped final corrections, double-counted losses or duplicate subscriptions. Synthetic spike p75 is labeled synthetic, not representative field p75; insufficient samples or unsupported metrics remain unmeasured. Record actual Sentry receipt separately in 7.2.
- **Status:** Done.

### 6. Every-PR GitHub Actions verification

#### 6.1 - Create the exact CI workflow and mandatory gates

- **Dependencies:** 1.2, 2.2, 4.2.
- **Scope / acceptance:** Add `.github/workflows/ci.yml` without replacing `lab6-pr.yml`. Every push and PR triggers `tsc --noEmit`, ESLint, Vitest streak-edge regressions and headless Playwright E2E, including docs-only/fork PRs; no path/branch filter or skip condition removes the required gates. Use HW3 working directories/lockfile, supported pinned Node/action revisions, deterministic provider/Sentry fixtures, Chromium dependencies, read-only contents permission and bounded jobs. No continue-on-error for required checks or secrets in PR execution; preserve failure reports/traces safely.
- **Tests:** Validate YAML/workflow semantics, action revisions and exact scripts; run the same commands locally from a clean install. Review docs-only/fork event cases and ensure all four checks have stable names and propagate failures. Installation failures must fail visibly, not masquerade as passing test gates. Credentialed deploy code does not run with untrusted PR checkout via pull_request_target.
- **Status:** Done.

#### 6.2 - Verify actual CI pass/fail behavior and artifacts

- **Dependencies:** 4.3, 5.2, 6.1.
- **Scope / acceptance:** Run genuine PR workflow checks for the integrated application; record run URL, commit SHA and all mandatory gate outcomes. Demonstrate a controlled failing streak assertion/check fails CI, then restore it in an isolated verification branch/fixture and verify green checks. Keep test-only evidence separate from the delivered branch; configure/document required-check expectations if permissions permit. No badges or screenshot claims before an actual run.
- **Tests:** Confirm real docs-only and fork-safe PR triggering, offline services, Vitest edge suite execution, headless browser launch and artifact retrieval on failure. A local runner/YAML parser is not proof of hosted GitHub execution; missing repository permissions/runners are recorded as a blocker for this acceptance.
- **Status:** Done.

### 7. Release, deployment URL and live observability evidence

#### 7.1 - Prepare trusted CD and deployable release artifacts

- **Dependencies:** 3.1, 5.1, 6.2.
- **Scope / acceptance:** Select hosting that supports the confirmed static/BFF/stream topology; build a reviewed immutable release with configuration, rollback and health/deep-link behavior. Add trusted release/deployment steps behind successful CI and environment protections using scoped credentials; fork/PR checks cannot publish or access deploy/Sentry upload tokens. Use immutable CI-gated artifacts and an explicit trusted operator promotion to Sites; PR execution never publishes or receives hosting/Sentry secrets. Source maps remain disabled until a private upload project is configured. Prepare the artifact/configuration before publication.
- **Tests:** Build/start/preview smoke, missing-config checks, same-origin/CORS/CSP and HTTPS configuration, public-bundle secret inspection, release/source-map version checks and rollback dry-run. Verify pipeline event/permissions/credential boundaries and hosting prerequisites. Missing authorized hosting/provider setup is an explicit external blocker, not a fake URL.
- **Status:** Done.

#### 7.2 - Verify the intended-access HTTPS deployment

- **Dependencies:** 5.3, 7.1; actual passing CI for the deployed source.
- **Scope / acceptance:** Publish a reviewed release to authorized hosting, preserve its intended audience, record genuine deployment receipt, URL, exact source/build identifiers and health/access checks. A deployed demo is explicitly labeled demo and does not establish a real football feed or Sentry ingestion.
- **Tests:** Verify hosting tool final status/URL and normal-TLS HTTP behavior; test app flows remotely where intended-access credentials permit. Report any owner-private sign-in barrier instead of claiming unauthenticated browser smoke passed. Promote the measured final source again if optimization changes it.
- **Status:** Done.

#### 7.3 - Verify real-provider feed and hosted Sentry ingestion

- **Dependencies:** 3.3, 5.2, 7.2; authorized real feed, club mapping and Sentry project configuration.
- **Scope / acceptance:** Retain genuine feed provenance and Sentry error/tracing/LCP/INP/CLS receipt/release references. Confirm privacy and live freshness; a local receiver or fictional demo is not hosted monitoring or live football evidence.
- **Tests:** Real endpoint and Sentry project receipt inspection, live refresh/Stories and supported lifecycle under approved staging traffic. Missing configuration/access is an explicit blocker.
- **Status:** Blocked. No complete real football source or authorized Sentry project configuration/receipt is available; the user was asked for its setup location. No values/results fabricated.

### 8. Production quality, documentation and final audit

#### 8.1 - Measure production Lighthouse and finish accessibility review

- **Dependencies:** 4.3, 7.2.
- **Scope / acceptance:** Run actual Lighthouse against the HW3 production app on mobile/desktop with required tracker/Stories/telemetry behavior intact. Assignment floor is Accessibility >=95; project-rule target is 100/100/100/100 where applicable. Preserve raw reports, URL, tool/browser/configuration, source SHA, date and evidence of corrections. Do not substitute HW2 fixture scores, silently disable required Sentry/live features or remove Stories to improve metrics.
- **Tests:** Production headless E2E/axe and focused manual review plus before/after Lighthouse as fixes warrant. Verify zero console warnings/errors and original functionality after optimization. Report measured scores/floor versus target separately; retain incomplete/manual findings and missing categories instead of fabricating success. INP field evidence remains separate from Lighthouse lab metrics.
- **Status:** Done.

#### 8.2 - Complete architecture README, env example and verified AI Failure Audit

- **Dependencies:** 5.3, 6.2, 7.2, 8.1.
- **Scope / acceptance:** Produce `README.md`, `.env.example` and `AI_Failure_Audit.md` with architecture/dataflow/reuse, setup/exact commands, football policies, live versus demo modes, real deployment URL, CI run/release links, Sentry setup/sampling/privacy and spike/CWV evidence. Document every config name and public-versus-privileged boundary with safe placeholders. The 15% audit component records actual AI failures, root cause, affected files, fixes and verified results; if no error was observed in an area, state so without inventing one.
- **Tests:** Follow clean setup and env documentation, review public bundles for secrets, check links and audit/history-to-evidence traceability. Include actual test counts, failed/skipped/blocked checks, Lighthouse scores, telemetry samples, live access limits and unresolved Slide 32 material. No screenshot, metric, deployment or AI-error example is fabricated.
- **Status:** Done.

#### 8.3 - Final requirements, regression and per-task Git review

- **Dependencies:** 8.2.
- **Scope / acceptance:** Reconcile all requirements, project rules, available slide contract and WBS; verify each Done task has actual evidence and a focused WBS-referenced commit. Finalize source/configuration/docs, ensure original labs and unrelated changes remain untouched, and record outstanding external acceptance honestly. Do not call the homework complete while required live URL/CI/Sentry/data verification is unsupported.
- **Tests:** Run relevant final no-emit/lint/Vitest/headless-E2E/build gates after last changes; check production/CI/observability evidence and measured accessibility floor, document links/statuses, tracked secret/build artifacts, staged paths, whitespace and Git history. Commit the final task/WBS only when its criteria are supported; otherwise record precise blockers.
- **Status:** Done.

## Requirement coverage map

| Assignment/rule requirement | WBS leaves |
| --- | --- |
| Inspect rules, HW1/HW2, earlier labs and Slide 32 | 0.1, 1.1, 8.3 |
| Live consecutive losing-streak counter | 2.1, 2.2, 3.1, 3.2, 4.1, 7.2 |
| Second-from-bottom league rank and position delta | 1.1, 2.3, 3.1, 4.1, 7.2 |
| Post-match fan-reaction Stories | 1.1, 4.2, 4.3, 7.2 |
| Exact `.github/workflows/ci.yml` on every PR | 6.1, 6.2 |
| tsc --noEmit, ESLint, Vitest streak edges, headless Playwright | 1.2, 2.2, 6.1, 6.2, 8.3 |
| Sentry React with browserTracingIntegration() | 1.2, 5.1, 5.2, 7.2 |
| LCP, INP, CLS under matchday traffic spikes | 5.2, 5.3, 7.2 |
| CI/CD and actual live deployment URL | 6.1, 6.2, 7.1, 7.2 |
| WCAG 2.2 AA / responsive / zero console warnings | 4.1, 4.2, 4.3, 8.1 |
| Lighthouse Accessibility >=95; 100/100/100/100 target | 8.1, 8.2 |
| Architecture README and .env.example | 1.1, 1.2, 8.2 |
| Verified AI Failure Audit (15% as supplied) | Every leaf's evidence; 8.2, 8.3 |
| Strict TS, clean architecture, validated secure code / no secrets | 1.2, 2.1, 3.1, 4.2, 5.1, 6.1, 7.1, 8.3 |
| Incremental implementation/test/WBS/commit cycle | Every implementation leaf; 8.3 history review |
| Preserve unrelated homeworks and existing workflow | Every leaf; 6.1, 8.3 |

## Planning evidence ledger

### 0.1 - Read-only inspection and WBS creation, 2026-12-24

- Read root AGENTS and Lab6 homework rules; inspected the specific HW1/HW2/Ex3/PUBG source/config/tests and existing CI workflow listed in the reuse table. Checked for scoped AGENTS files and preserved the existing unrelated dirty/untracked working tree. HW3 and root ci.yml were absent before planning.
- Repository presentation-name search found no source deck; extracted the Lab6 and five Lab5 DOCX reports in memory and found no matching Slide 32/Part 2/Man Dan/streak/Sentry contract. No report or previous-lab source was modified.
- Read current primary Sentry React/instrumentation and GitHub workflow documentation. These are documentation findings, not a new SDK install, browser trace, CI execution or service test.
- Planning validation: Python standard-library document checks passed for 21 unique leaves, dependencies referencing earlier tasks, per-leaf scope/acceptance/tests/status, valid local links and coverage-map task references. Only 0.1 is Done; 20 implementation/verification leaves are Not started. Reviewed requirement coverage and document content; confirmed HW3 contains only this plan and root ci.yml was not created. Stage only this document and require the scoped staged-path/whitespace review to pass before committing.
- HW3 implementation, application tests, SDK compilation, CI/CD, deployed URL, Sentry ingestion, load tests, accessibility/Lighthouse measurements and AI failure experiments: **not run**. All future tests/results above are planned, not claimed evidence. External prerequisites are recorded for future tasks rather than silently waived.

### 1.1 implementation evidence - 2026-12-25

Documentation review passed: CONTRACTS.md defines match finality/order/revisions, exact versus lower-bound streaks, official N-1 positions and delta reference, labeled demo/live boundaries, refresh budgets and Stories eligibility. Inspected HW1 Stories/sync/compiler/config and actual Node/npm versions. External real-club mapping/feed access remains unresolved and gates live acceptance, not fixture development. No runtime checks claimed for this documentation task.

### 1.2 implementation evidence - 2026-12-25

Verified isolated Node 24.12.0, npm 11.7.0, pinned React 19.3.1/ReactDOM, TypeScript 5.9.3, Zod 4.6.7, Vite 8.4.6, Vitest 4.1.12 and compatible current lint/test tools. Clean npm ci passed; npm run typecheck, npm run lint, npm test (2/2), npm run build and npm run test:e2e (1/1) passed. npm audit --json reports zero vulnerabilities. Setup failures and recovery are in AI_Failure_Audit.md. Browser smoke captured zero warnings/errors; runner color-environment warnings were observed separately. No other lab dependencies imported.

### 2.1 implementation evidence - 2026-12-25

npm run typecheck, npm run lint and npm test passed (13 tests across 3 files). New canonicalization regressions cover highest revision, duplicate identity, input immutability, conflicting revisions, ambiguous ordering, season separation, invalid scores/dates, future final results, payload bounds and duplicate Story IDs. Full snapshots replace removed data; domain has no network/UI dependency.

### 2.2 implementation evidence - 2026-12-25

npm run typecheck, npm run lint and npm test passed (30 tests across 4 files). Streak cases cover final W/D/L sequences, postponed/live/scheduled/abandoned/void, highest-revision corrections/removals, duplicate/reordered delivery, other teams/competitions/seasons, away perspective, complete zero versus incomplete unknown/lower bound, observed reset and 300 losses. ES2023 test-method failure and ES2022-compatible correction recorded in AI_Failure_Audit.md.

### 2.3 implementation evidence - 2026-12-25

npm run typecheck, npm run lint and npm test passed (41 tests across 5 files). Official standings tested for 20/18/6/2/1 teams, actual tracked rank away from second-bottom, positive/negative/zero delta, unavailable/incompatible references, tied points, stable membership, invalid ranks and immutable input. Two initial fixture-membership failures and their fix recorded in AI_Failure_Audit.md.

### Execution scope refinement - 2026-12-25

User delegated decisions. Split external upstream verification into 3.3; tasks 3.1/3.2 implement and verify the canonical adapter/lifecycle locally, while real delivery remains Blocked. A single read of public ESPN standings returned 20 entries for season 2026; the public team schedule returned HTTP 403. No complete authorized source/club mapping was established and no access denial was bypassed. Keep fictional Man Dan FC demo as the default; configured live mode shows the actual club from its validated payload. No real live claim is made.

### 3.1 implementation evidence - 2026-12-25

npm run typecheck, npm run lint and npm test passed (55 tests across 6 files). Adapter tests cover fixed endpoints, omitted credentials, refused redirects, schema/mode/timestamp validation, streamed 2MiB bound, HTTP 401/403/500/503, bounded 429 Retry-After, aborted requests and no automatic demo substitution. Shipped fixture passes canonical/streak/table checks: eight final matches, three consecutive losses, rank 5 of 6 and delta -1. WBS explicitly separates blocked real-provider acceptance into 3.3.

### 3.2 implementation evidence - 2026-12-25

npm run typecheck, npm run lint and npm test passed (64 tests across 8 files). Fake-clock tests verify 30-second polling, single flight, aborted/late response rejection, timeout even if provider ignores abort, bounded jitter/backoff/Retry-After, pause/resume, source-based staleness, version conflicts and season rollover. React hook tests verify StrictMode abort and visibility/offline listener cleanup. No real upstream latency claimed; virtual successful poll interval is 30000ms. One interrupted unstable-provider test and correction are recorded in AI_Failure_Audit.md.

### 4.1 implementation evidence - 2026-12-25

npm run typecheck, npm run lint, npm test (68 tests/9 files), npm run build and production npm run test:e2e (3/3) passed. Component/browser checks cover actual rank/delta/provenance, recent/all controls, loading/empty/unknown/error/stale states, refresh corrections and duplicate refresh stability. Production smoke captured zero browser warnings/errors. Responsive dashboard implemented; comprehensive WCAG/reflow review is task 4.3. Test API/encoding failures recorded and fixed in AI_Failure_Audit.md.

### 4.2 implementation evidence - 2026-12-25

npm run typecheck, npm run lint, npm test (72/72 across 10 files), npm run build and production Playwright (5/5) passed. Adapted HW1 stable IDs/aria-pressed, semantic controls, arrows/Home/End and native dialog focus management. Unit tests verify final-match eligibility, team/season mismatch, empty state and escaped markup. Actual Chromium tests verify Enter open, modal focus loop, navigation, Escape/focus return, and active-story removal on a polled finality correction. Stories are original fictional text, with no remote media or autoplay.

### 4.3 implementation evidence - 2026-12-25

Final source passes npm run typecheck, npm run lint, npm run build, 74 Vitest tests (0 failed/pending), 13 production and 13 development headless Playwright tests. All 26 browser diagnostic arrays are empty. Ten final production axe scans have zero violations; 23 contrast-incomplete node occurrences remain explicitly documented with 15 computed contrast samples (minimum 5.9197:1) and screenshot/keyboard review. Corrected label-in-name, missing group semantics, text scaling, long-value reflow and two data regressions found during review; actual failures/fixes are in AI_Failure_Audit.md. npm audit --json: zero vulnerabilities. Actual raw before/intermediate/reviewed reports, source/build hashes, versions, commands, screenshots and remaining limits: verification/ui-2026-12-25/README.md and manifest.json. README/.env.example and audit reflect current scope. Source/build hashes and documentation links checked. Full human screen-reader/cross-browser certification, real upstream feed, Sentry, CI/CD, deployment and Lighthouse remain unverified/later gates; no scores fabricated. Scoped staged-path/whitespace review required before this commit.

### 6.1 implementation evidence - 2026-12-25

Created exact repository-root ci.yml for every push and PR, no branch/path filters; Node24.12/npm11.7, HW3 working directory/lockfile, least-privilege credential-free checks, SHA-pinned reviewed actions, explicit no-emit/lint/Vitest/build/headless E2E gates and failure artifacts. Preserved lab6-pr.yml byte-for-byte. Fresh npm ci, typecheck/lint/build passed; 75 Vitest tests and 13 headless production E2E passed locally. YAML/trigger/security regression passed. Actual local JSON: verification/release-2026-12-25/ci-local. Hosted results are a separate 6.2 acceptance, not inferred from local checks.

### 5.1 implementation evidence - 2026-12-25

Pinned actual @sentry/react11.29.0 with React19 compatibility. Initialized once before createRoot with native browserTracingIntegration, native global error handlers, React ErrorBoundary, bounded trace sampling, fixed optional tunnel, exact API propagation and dataCollection privacy controls. Validated DSN/release/config and scrubbed errors/streamed span names, URL/DOM/user data while preserving native vital numeric attributes. Typecheck/lint passed; 81 unit tests passed, including initialization recovery/idempotence and privacy. Production build and 13 browser regressions passed before the final small dependency-injection test addition; later 5.2 verifies actual enabled SDK delivery. Build reports a >500kB chunk warning, retained for measured optimization in 8.1, not hidden by threshold changes. Local test JSON: verification/release-2026-12-25/sentry-setup. No hosted Sentry ingestion claimed.

### 5.2 implementation evidence - 2026-12-25

Enabled native Sentry11 browserTracing/WebVitals tested in real Chromium against a bounded local HTTP collector and synthetic public DSN, with 100% verification sampling; no external Sentry destination. Final 2/2 monitoring E2E passed: native LCP, INP and CLS spans collected with units/support metadata after real Stories/results interactions and lifecycle finalization; native global runtime ErrorEvent captured and sensitive message/query removed. Missing/invalid metrics stay absent, including explicit genuine CLS zero handling. Typecheck/lint and 83 Vitest tests passed. Before failed 2-of-3 capture and fix are audited; actual before/after envelopes and results in verification/release-2026-12-25/monitoring*. Added monitoring browser gates to CI. Live Sentry ingestion remains a separate 7.2 gate; no project configuration supplied/verified.

### 6.2 implementation evidence - 2026-12-25

Verified actual GitHub push and PR successes, then documentation-only push/PR successes with Sentry-native browser gates. Deliberately wrong streak assertion failed exactly one test on an isolated branch; downloaded its real failure artifact, reverted it and verified restored run success. Actual run IDs, SHAs, step/job JSON, downloaded negative-unit artifact and exact source-scope comparison are in verification/release-2026-12-25/github/README.md. Draft PR #1 is focused on HW3/rules/ci.yml; unrelated 60 local commits were not pushed. Fork safety is verified by configuration/security review; no external-fork execution or branch-protection mutation is claimed. Superseded runs are recorded as cancelled, not passes.

### 5.3 implementation evidence - 2026-12-25

Executed predeclared bounded 80-second owned-loopback workload: configured 5/20/80 RPS baseline/ramp/burst, controlled 429 window and recovery, max16 concurrent requests, 5000-request/512MiB stop bounds. Actual 1776 requests in80.625s, 36 correctness checks/23 UI fetches; no transport failures; 92 intentional HTTP429 generator responses, recovery 369 successful requests. Real native Sentry samples LCP1432ms, INP136ms, CLS0.025544 (one sample each; no field p75), all strict target budgets met. One injected runtime error captured; one expected browser429 resource error, zero unexpected diagnostics. Heap samples 6.89MB initial,7.20MB last,9.28MB peak; not a leak proof. Raw plan/requests/checks/envelopes/summary in verification/release-2026-12-25/spikes/initial. Typecheck/lint passed; monitoring E2E2/2 passed after harness extension. Lint caught and fixed an unused setup assignment before execution.

### Release-scope refinement - 2026-12-25

Separated real HTTPS publication (7.2) from real-provider/Sentry ingestion (7.3) so a genuine, labeled demo deployment can be verified without falsely completing unavailable external integrations. The original live-feed/monitoring criteria remain required and Blocked, not waived. CD uses an immutable passing-CI artifact plus explicit trusted Sites promotion; no privileged publication runs on PR code.

### 7.1 implementation evidence - 2026-12-25

Prepared CI-gated hashed release candidates (source/run metadata, no maps/env/links/private canary), synthetic positive and precise map/canary rejection tests, generated CSP/security/cache headers and pre-bundle private VITE-name rejection. Registered owner-private Cloudflare Sites project and persisted real ID in .openai/hosting.json; sanitized isolated runtime source excludes other labs, tests/reports, credentials and Git metadata. Actual isolated Site build passed after correcting a missing HTML entry; no publication yet. Explicitly verified Node24.12/npm11.7 shims; 88 unit tests including worker-runtime assertion passed; typecheck/lint/build passed, 13 UI and 3 SDK/security browser regressions passed locally. Deployment/rollback/privileged boundaries documented in DEPLOYMENT.md; maps/upload remain disabled pending a real Sentry project. Actual local JSON/headers in verification/release-2026-12-25/release-preparation. Genuine updated CI/artifact receipt is required before 7.2 promotion. Historical runtime-provenance and packaging failures are audited honestly.

### 7.2 implementation evidence - 2026-12-25

Published actual owner-private Cloudflare Site using an archive built from exact Site source21d4123d80796fa4ec58f9628fc8eef9a23b4a62 after verified hosted CI push51643219281 and PR51643227868 success with release artifact. Native deployment appgdep_6b2d641a77d08191b12f370fcaff5c58 returned succeeded and genuine HTTPS URL https://man-dan-matchday-hw3.ng-khoa-3536.chatgpt.site. Preserved owner-private audience and project identity. Actual native receipt, source/runtime comparison, CI job/artifact receipts, archive hash and normal-TLS HTTP result are in verification/release-2026-12-25/deployment. Owner-private access may block unauthenticated browser smoke; no bypass or public-access claim. The deployed content is explicitly fictional demo; no real football source or hosted Sentry receipt claimed (3.3/7.3 remain Blocked). Optimization in8.1 will require final promotion of changed source. Short-lived source credential expiry was handled by renewal before packaging; no failed attempt presented as publication.

### 8.1 implementation evidence - 2026-12-25

Measured actual instrumented production Lighthouse before/after with default mobile/desktop profiles and retained every raw JSON/HTML. Final mobile99/100/100/100 and desktop100/100/100/100; accessibility floor95 exceeded. Fixed caught Zod JIT CSP issue, delivery/layout/render costs without removing Stories or Sentry tracing. Mobile147.5ms simulated TBT and retained unused framework/SDK code explain remaining1 point. Verified Node24.12/npm11.7; typecheck/lint/build passed,88 unit/13 UI-AA/3 native-SDK-security tests passed;10 axe scans0 violations,23 contrast-incomplete nodes retained with passing contrast reviews. npm audit0 vulnerabilities. Actual final bounded80s spike1772 requests, LCP1312ms/INP120ms/CLS0.025544, all budgets met; one captured controlled error, no unexpected browser diagnostics. Evidence: verification/release-2026-12-25/lighthouse, final-local and spikes/final. These are loopback lab observations, not hosted Sentry or field p75 proof.

### 8.2 implementation evidence - 2026-12-25

Finalized architecture/dataflow/reuse README, complete safe env reference and actual AI failure audit with causes/affected files/fixes/evidence. Reviewed27 local Markdown links, no broken links; every public config name documented. Exact final runtime passed genuine GitHub push51646128689 and PR51646134539; downloaded artifact verifies88 unit/13 UI/3 native-SDK browser passes and actual release manifest. Compared37 runtime/build mirror files to passing source (only Git CRLF/LF normalization); packaged exact Site source5959f77b41641a9ee85b67bae6b4618d5dd23b24 and published optimized owner-private release appgdep_6b2d684d3e4c8191a969f8ad0775d40c successfully. Native receipt/archive hash and normal-TLS HTTP401 retained under verification/release-2026-12-25/deployment. README/audit retain mobile99 gap, incomplete contrast/manual accessibility, synthetic lab limits, unavailable Slide32, private-access smoke limit and Blocked real-feed/hosted-Sentry acceptance. No credentials or invented external results documented.

### 8.3 implementation evidence - 2026-12-25

Completed final requirement/project-rule/WBS matrix and AI audit reconciliation. Reviewed23 leaves and per-task history; planning preceded implementation, every completed prior leaf has a focused WBS commit. This review is Done while required real-feed3.3 and hosted-Sentry7.3 remain Blocked, explicitly not waived. Exact61 tested-source/script/test/config hashes unchanged since full optimized88-unit/13-production/3-SDK regression; fresh no-emit/lint/88 unit and13 development browser flows passed, zero unexpected diagnostics, raw JSON retained. Final Markdown link check passed. Existing lab6-pr.yml canonical bytes preserved; HW1/HW2 unchanged; no tracked secret env/dependency/build output or public maps/env/private canary found. Actual hosted CI/release/Sites receipts and99-mobile/100-desktop performance scores are reconciled with source; private HTTP401, manual AA and synthetic-vs-field limitations remain explicit. Evidence: verification/release-2026-12-25/REQUIREMENT_REVIEW.md, final-review*.json, final-review-checks and AI_Failure_Audit.md. Scoped whitespace/staging review required before commit; final focused delivery branch receives documentation changes and the same CI gates.
