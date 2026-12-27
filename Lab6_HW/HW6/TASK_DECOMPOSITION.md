# HW6 WBS: GitHub Actions CI and Sentry observability

Planning date: 2026-12-27. Read repository-root AGENTS.md and Lab6_HW/project_rules.md. Scope: HW6 plus the expressly requested repository-root .github/workflows/ci.yml. Preserve HW3's verify job, lab6-pr.yml, all earlier homework implementations and unrelated dirty work. The combined request authorizes implementation after this planning-only commit.

## Actual comparison and intended reuse

HW3 already has React 19/createRoot, strict TypeScript/Zod, pure season-aware streak/official standings/delta logic, abortable validated feeds, fictional demo, responsive dashboard and keyboard Stories. Reuse its compatible src/domain, application, adapters, UI, demo assets, accessibility/unit/browser tests, strict configuration and secure build/header patterns by adapting independent copies into HW6. Lab6_Ex/Ex3 provides compatible Vitest/Playwright pipeline patterns. Do not copy historical reports, deployment receipts, dependencies or claims of live service verification.

Root ci.yml currently has name HW3 CI, push/PR triggers and a verify job using Node24.12, pinned v6 actions, npm11.7, HW3 working/cache paths, unit/UI/native-SDK tests and release artifacts. HW6 requires workflow name Full-Stack CI Quality Pipeline and an additional quality-gate ubuntu-latest job using checkout@v4/setup-node@v4, Node20 and HW6 npm cache/working paths. Keep the existing HW3 job semantically and textually unchanged; add the required independent job and change only the requested workflow display name. lab6-pr.yml remains untouched. Existing global read-only permissions and push/PR triggers are compatible.

Installed HW3 package engines were inspected: Sentry11.29, Vite8.4, ESLint10.17, React plugin6 and jsdom28 accept Node20.19+; Playwright1.66 requires Node20+. HW3's own package/runtime test enforces24.12 and must be adapted, not copied as proof of Node20 compatibility. Use an actual Node20.19+ runtime and compatible npm for fresh HW6 execution, own package/lockfile and clean install. Workspace D has only about32MB free: create an independent owning-manifest dependency store on C and ignored HW6/node_modules junction if necessary; do not share/edit previous-homework installs or remove unrelated files.

HW3 has src/observability/monitoring.ts rather than required src/lib/observability.ts. It uses Sentry.init/browserTracingIntegration, native LCP/INP/CLS and strong event/span redaction, but default sampling0.1 and same-origin football-only propagation. HW6 needs exact new module, fixed tracesSampleRate:1.0, localhost targets and optional exact https://api.s3t-lab6.uit.edu.vn/ origin. Use anchored allowlists rather than substring matches; configuration cannot widen propagation to arbitrary hosts. Default DSN is empty/off, public HTTPS project DSN validation remains, server/private credentials never enter VITE variables.

Implement exported trackCoreWebVitals with supported browser/web-vitals APIs (verify actual installed exports/types), numeric LCP/INP in milliseconds and unitless CLS, strict target budgets LCP<2500ms, INP<200ms, CLS<0.1. Preserve native Sentry tracing/error collection and redaction. Initialization/observer registration occurs once before createRoot; no fake zeroes, FID/TBT substitutes or duplicated StrictMode observers. Actual browser interaction/page lifecycle must produce real LCP/INP/CLS and a controlled runtime-error envelope using a synthetic DSN and local bounded receiver. Local collection is not hosted Sentry ingestion or field p75.

Primary docs inspected: Sentry React automatic instrumentation and GoogleChrome/web-vitals README. Validate pinned installed APIs and live local behavior; documentation alone is not execution evidence. No HW6 code or dependencies exist in this planning commit.

## Numbered deliverables

### 0.1 Compare contracts and commit WBS
- Dependencies: none.
- Acceptance: read applicable rules; inspect actual root workflow, HW3/earlier code, dependencies and monitoring/browser fixtures; document gaps, scope and evidence limits before implementation.
- Tests: read-only review, staged planning-only paths and whitespace checks.
- Status: Done. This plan is the only new file in the planning commit.

### 1.1 Independent Node20-compatible tracker foundation
- Dependencies: 0.1.
- Acceptance: independent strict React/TypeScript/Zod package and lockfile; reuse compatible HW3 domain/feed/UI/Stories/build/browser/monitoring scaffolding. Adapt identities/runtime assertions and remove copied deployment claims. README, safe .env.example and actual failure audit exist. Keep fictional demo clearly labeled and earlier labs untouched.
- Tests: actual Node20/npm versions; clean npm ci; typecheck/lint/Vitest/build; production Playwright dashboard/streak/standings/Stories/a11y and zero-console regressions. Record actual failures and scoped evidence.
- Status: Done.

### 2.1 Exact root GitHub Actions contract and local quality gates
- Dependencies: 1.1.
- Acceptance: name Full-Stack CI Quality Pipeline; push and pull_request; add quality-gate on ubuntu-latest with checkout@v4/setup-node@v4, node-version20/cache:npm/cache-dependency-path:Lab6_HW/HW6/package-lock.json and default working-directory:Lab6_HW/HW6. Include exact npm ci, npm run typecheck/lint/test, npx playwright install --with-deps and npx playwright test commands; add required production/monitoring builds. Preserve HW3 verify job and all other workflows. No PR credentials, continue-on-error or skipped quality gates.
- Tests: YAML schema/contract validation and actionlint when available; compare preserved HW3 job/other workflow bytes; actual Node20 equivalent clean install/typecheck/lint/Vitest/build/headless Playwright. Windows cannot prove Ubuntu system-library installation; record that distinction. Do not claim a remote CI run or push without authorization/evidence.
- Status: Done.

### 3.1 Required Sentry module, configuration and security
- Dependencies: 2.1.
- Acceptance: src/lib/observability.ts imports @sentry/react, initializes from VITE_SENTRY_DSN before React, browserTracingIntegration(), fixed tracesSampleRate:1.0 and anchored localhost plus optionally configured exact lab API targets. Retain event/span/metric privacy filters, error boundary, safe fail-open app initialization, no secrets/sourcemap disclosure and strict generated CSP. Supported pinned SDK APIs and once-only setup.
- Tests: strict compilation, unit option/config/allowlist/redaction/idempotency tests; production and enabled-SDK build; default/no/invalid DSN produce no unintended outbound delivery. Header/CSP validation and runtime error collection fixture.
- Status: Done.

### 3.2 Actual Web Vitals tracking and runtime/browser integration
- Dependencies: 3.1.
- Acceptance: export/invoke trackCoreWebVitals for actual LCP, INP, CLS with correct units and explicit strict target classifications; no fabricated absent samples or substitute metrics. Preserve dashboard and Stories while recording real browser interaction/lifecycle metrics and controlled scrubbed runtime errors through real SDK/local collector. Main npx playwright test includes UI plus enabled-observability checks.
- Tests: unit boundary cases (2500ms/200ms/0.1 fail strict targets, valid zero CLS retained, invalid/absent values not invented), supported observer callback behavior/duplicates, native/browser metric envelopes/units and redaction; retained source/actual value receipts. Report measured budgets honestly as local sessions, not hosted/field claims.
- Status: Done.

### 4.1 Current-scope final review, documentation and evidence
- Dependencies: 3.2.
- Acceptance: verify all stated CI/observability contracts, retained tracker/standings/Stories/responsive AA behavior, safe config, source/history/scope. Final README architecture/setup/env/CI/monitoring instructions, real AI failures and results, WBS statuses and per-task commits. Preserve actual reports/logs; distinguish unavailable hosted ingestion/remote CI and full human accessibility review. Target applicable production Lighthouse categories and record actual scores if measured; no fabricated metrics.
- Tests: final owning-lockfile checks, typecheck/lint/unit/build and headless UI/observability/accessibility; actual metric-unit/budget/error evidence, source/workflow/env/security review and staged diff. No unrelated homework modification or live-service/deployment claim.
- Status: Done.

## 1.1 actual evidence - 2026-12-28

Independent HW3-derived React19/strict TypeScript/Zod tracker, standings/delta, Stories, controlled demo/UI/a11y tests and secure build/receiver scaffolding adapted into HW6. Actual portable Node20.20.2/npm10.9.0 used; owning .npmrc engine-strict, safe env/docs/audit, independent C-store manifests/lock and ignored junction. Initial unsupported engines, self file-dependency and Lighthouse12 audit30 failures are retained honestly. Corrected clean npm ci/typecheck/lint/88 Vitest/build/Chromium install/13 production Playwright/audit all8 checks exit0;0 failed/skipped/flaky,0 known advisories. Evidence: verification/foundation-corrected-2026-12-28, raw archives and machine reports. Earlier audit-failing foundation-2026-12-28 is preserved. Node20-compatible ESLint9.39.5 tooling deprecation documented. Root workflows/HW3 unchanged; retained explicit preserved-HW3 job regression. New HW6 CI and exact observability module remain next tasks, not claimed implemented.

## 2.1 actual evidence - 2026-12-28

Root .github/workflows/ci.yml now has exact Full-Stack CI Quality Pipeline name and appended quality-gate ubuntu-latest job, checkout/setup-node@v4 Node20/npm cache, HW6 cwd/lock and exact required npm and Playwright commands plus both builds. Existing HW3 verify job bytes/semantic structure preserved; lab6-pr.yml unchanged. YAML parser/typed contract89 unit tests pass. Node20 typecheck/lint, both builds, exact full-browser install --with-deps,16 combined headless UI/Stories/AA/native-SDK tests and npm audit all pass,0 fail/skip/flaky,0 known advisories. Same owning lockfile clean install passed task1.1. Raw evidence verification/ci-2026-12-28 and ci-preservation.json; local Windows cannot establish Ubuntu OS dependency install or hosted CI. actionlint unavailable, not falsely reported passed; no remote push/run claimed.

## 3.1 actual evidence - 2026-12-28

Required src/lib/observability.ts now imports Sentry, initializes validated VITE_SENTRY_DSN before createRoot, browserTracingIntegration and exact tracesSampleRate1.0, with anchored localhost/loopback and optional exact configured lab API origin. Independent privacy helpers preserve native numeric vitals and scrub event/span/metric PII; safe no/invalid DSN and idempotent recovery retained. Strict sample1 and origin allowlists, CSP generation and local receiver Host/Origin/path guards tested. Node20 typecheck/lint/91 unit/both builds/16 UI+native-SDK Chromium tests/audit pass,0fail/skip/flaky,0 known advisories. Real native LCP/INP/CLS and scrubbed controlled runtime-error envelopes collected locally with synthetic DSN; no hosted receipt claimed. Evidence: verification/sentry-contract-2026-12-28. Explicit trackCoreWebVitals and budget/unit cases remain3.2.

## 3.2 actual evidence - 2026-12-28

Exported/invoked trackCoreWebVitals uses supported web-vitals5.1 onLCP/onINP/onCLS and actual Sentry11.29 distribution API. Numeric-only runtime validation, original ms/unitless units, strict2500/200/0.1 thresholds, actual zero vs absence, page-lifetime/StrictMode registration and duplicate/failure guards implemented. First full run had2 real ENOSPC artifact failures and a216ms INP miss; full failed archive preserved on C with hash, logs/raw actual sample retained. Ignored runtime output moved to C; archives scoped to current JSON. Removed visible callback forcing of SDK flush; Playwright observation tracing off, Sentry tracing1.0 retained. Corrected Node20 typecheck/lint/103 unit/both builds/17 browser/audit pass,0fail/skip/flaky,0 known advisories. Actual latest local LCP412ms INP128ms CLS0.0018308189577526516 all strictly meet targets. Raw metrics/envelopes/units/errors and reports: verification/explicit-vitals-corrected-2026-12-28. No hosted or field-p75 claim.

## 4.1 actual evidence - 2026-12-28

Final review fixes a real env-file/CSP mismatch: actual pre-fix isolated assertion failed; security headers now use Vite production file/shell precedence and public-name guard. New4-child regression verifies file DSN/API, shell/blank overrides, tunnel-only delivery and private-name rejection; default5s fixture timeout reproduced then bounded child5s/case25s corrected. Accepted Node20 typecheck/lint/104 unit/both builds/17 browser/install/audit all8 checks pass,0fail/pending/skip/flaky,0 known advisories. Same owning lock freshly clean-installed in final-2026-12-28; current full acceptance after Node-only fix is accepted-final-2026-12-28. Actual latest LCP288ms INP112ms CLS0.0018308189577526516 meet all strict targets.10 axe scans0 verified violations,25 incomplete node occurrences retained; keyboard/reflow/contrast and AI-viewed responsive screenshots saved. Actual production Lighthouse mobile95/100/100/100 desktop100/100/100/100; mobile TBT249ms/coverage/dependency limits honest, required features retained. External current CLI Node24 only; app/CI/server Node20. Lossless reports/build-hash equivalence verified after header fix.76 source/config/workflow hashes,20 doc links, raw archives/current schema/metrics/error receipts, secure env/config, CI/HW3 preservation/history/staged scope all checked. README/env/WBS/actual failure audit finalized. No remote GitHub/Ubuntu, hosted Sentry/feed/deployment/field-p75/full human AT claim; unrelated work preserved.

## Authorized follow-up - 2026-12-28

Earlier Done tasks record their actual historical scope. This follow-up verifies retained integration, adds portable deployment configuration, measures fresh production performance with Sentry enabled, and reviews HW1-HW6 read-only. No earlier homework implementation is authorized for revision.

### 5.1 Retained integration, deployment configuration and remote availability
- Dependencies: 4.1.
- Acceptance: inspect HW3-derived tracker/standings/Stories and current CI/Sentry contracts; add safe portable hosting configuration and operator deployment instructions without copying HW3 identity or publishing local history. Verify remote CI/Sentry only if matching source/config/access exists; record unavailable integrations honestly.
- Tests: deployment path/header/env validation; relevant regression/typecheck/lint/build; read-only GitHub availability check and configuration-presence checks without secret values.
- Status: Done.

### 5.2 Fresh baseline, production optimization and interactive performance
- Dependencies: 5.1.
- Acceptance: preserve fresh mobile/desktop before/after Lighthouse JSON/HTML, URL/config/versions/times/hashes; inspect actionable diagnostics and optimize while preserving tracker/Stories/early Sentry tracing and errors. Target all four categories100; LCP<2500ms, INP<200ms, CLS<0.1; honestly document misses. Measure INP through actual interactive web-vitals, never TBT substitution.
- Tests: actual Lighthouse production monitoring build with real SDK/local synthetic receiver, independent interactive metric envelopes; typecheck/lint/Vitest/Playwright/build regressions; preserve failed attempts as well as accepted reports.
- Status: Done.

### 6.1 Final HW6 audit and read-only HW1-HW6 requirement review
- Dependencies: 5.2.
- Acceptance: finalize README/env/WBS and actual AI failure audit with affected files/root causes/fixes/evidence; review all HW6 contracts, security/accessibility/history and document read-only coverage/docs/commits/blockers for HW1-HW6. No prior-homework changes or unsupported completion claims.
- Tests: final typecheck/ESLint/Vitest/Playwright/production builds; source/workflow/env/evidence/hash/link/staged-scope review; preserve historical versus fresh test distinctions and unavailable remote/field/human checks.
- Status: Done.

### 7.1 Hosted and external acceptance
- Dependencies: 6.1 and authorized complete live feed, actual Sentry project configuration/receipts, deployment identity/access and matching published HW6 source/run.
- Acceptance: actual hosted quality-gate result on matching source, real feed provenance, hosted Sentry errors/vitals, deployment URL/HTTPS/header/browser checks. Full human assistive-technology/field performance review is separate from local automation.
- Tests: execute only when access/source is available; retain actual receipts and never relabel local fixtures or historical HW3 runs.
- Status: Blocked. Public GitHub has historical HW3 results but cannot find current HW6 source; no real HW6 feed/Sentry/deployment configuration or hosted receipt is available. Local configuration, contract tests, synthetic real-SDK collection and controlled production measurements are complete; they do not satisfy this external acceptance.

## 5.1 corrected actual evidence - 2026-12-28

The initial c076c42 completion note was premature: default Python3.10 could not import tomllib and the PowerShell command sequence continued to the finish helper. Status was reopened; explicit installed Python3.11 executed actual checks. verification/deployment-2026-12-28/review.json and logs now record real successful Node20 typecheck/lint/build and5 release/CI tests, parsed TOML/paths, public API14 historical HW3 runs with no matching HW6 SHA (422), no local env files/session Sentry configuration. The copied candidate manifest unsupported checksPassedBeforePackaging:true was corrected to null with a tested assertion. Portable HW6 Netlify config/runbook is a locally reviewed candidate, not hosted execution/publication. This paragraph supersedes the unsupported initial completion assertion and the mistake is retained in the failure audit.

## 5.2 actual evidence - 2026-12-28

Fresh real-SDK production Lighthouse baseline mobile93/desktop100; preserved layout94/bootstrap96/UTC98 intermediates and final after-stories mobile/desktop100/100/100/100 with20 lossless reports, hashes/config/URL/version/time and exact diff. Retained early Sentry/tracing1.0 and features; semantic offscreen containment, module bootstrap, equivalent UTC formatting and modal scroll/blur work optimized. One real child ETIMEDOUT failure107/108 retained; bounded2-worker corrected108/17 passes. Final own-lock clean Node20 run all9 checks0,108 unit/17 browser,10 axe0 violations/25 incomplete nodes, audit0; final build hashes equal Lighthouse. Current explicit LCP292ms/INP56ms/CLS0.0018308189577526516; separate pre-Story viewport sessions retained. First replay INP200 fails target despite old functional exit0; strict budget gate now enforced. Corrected1774 requests/max16,1096ms/40ms/0.025482455873842593 and scrubbed error pass. All evidence under verification/lighthouse-followup-2026-12-28, final-followup-2026-12-28 and matchday; no hosted/field guarantee.

## 6.1 actual evidence - 2026-12-28

Finalized README/env/deployment guidance, actual AI failure audit and REPOSITORY_REVIEW.md requirement/history/blocker matrix for all six. Read-only HW1-HW5 docs/source/history review, no old tests relabeled fresh and no earlier-homework changes. Current implementation e48afac retains just-executed final clean108 Vitest/17 Playwright/all9 gates0, real SDK errors/vitals and actual all100 mobile/desktop reports. Final read-only harness verified79 source/config fingerprints,34 local doc links,20 lossless report hashes, compiled-byte equivalence, own clean-store manifest/lock equality/no file links, strict/noEmit config, bounded public-output secret/map/env checks and Git connectivity0. Fresh GitHub availability still no matching HW6 commit/run; HW3 private URL401. Final review changes only docs/evidence; current tested source unchanged. WBS7.1 explicitly Blocked for hosted CI/Sentry/feed/deployment and external human/field acceptance. Unrelated dirty work remains unstaged. Evidence verification/final-review-2026-12-28, final-followup-2026-12-28 and linked original reports; no fabricated evidence or external pass.
