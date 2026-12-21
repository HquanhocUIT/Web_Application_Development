# Final HW1 rules, requirements and evidence review

Reviewed on 2026-12-21 against [project_rules.md](../../project_rules.md), [TASK_DECOMPOSITION.md](../TASK_DECOMPOSITION.md) and the supplied HW1 requirements. This supersedes the earlier [requirement snapshot](requirements.md). All implementation and local verification work is complete; the 100 Performance target and external acceptance limits below remain unresolved.

The later [handoff confirmation](revalidation.md) rechecks unchanged source with fresh 45/31/25 test results, eight axe reports, contrast follow-up, dependency audit and Git ancestry evidence. This page retains the original Lighthouse measurements; they were not rerun in that confirmation. Completion of local review does not imply full HW1 acceptance.

## Current executed checks

| Check | Result |
| --- | --- |
| Strict client/server TypeScript, ESLint, production build | Passed |
| Client tests | 45 passed |
| Backend / real MongoDB integration | 31 passed, including new malformed-URL rejection coverage |
| Playwright Chromium E2E | 25 passed across authentication, posts, uploads, Stories, realtime and accessibility |
| Axe WCAG AA scans | Eight scans, zero violations |
| Normal verified browser console flows | No warnings/errors/pageerrors in final demo development/production observations or asserted normal local realtime journeys |
| Build / CSP interoperability | Inline stylesheet SHA-256 hashes match the emitted manifest; one critical stylesheet inlined and two Story resources preloaded |

[Command transcripts](performance-after/checks), [axe JSON](performance-after/axe), [desktop screenshot](performance-after/desktop.png), [mobile screenshot](performance-after/mobile.png), [build verification](performance-after/build-verification.json) and [actual AI failure audit](../AI_Failure_Audit.md) are retained. Terminal environment/dependency warnings and expected HTTP rejection diagnostics remain explicit. Logs are converted to UTF-8 with trailing whitespace normalized; report JSON data is preserved and generated HTML trailing whitespace is normalized.

Tests use actual disposable mongod 8.2.6 Replica Sets. Browser identity and storage are fixtures; realtime tests use the actual Pusher JavaScript SDK against a TLS local protocol server and test-only authorization result, through the production HTTP routes/services. No fixture adapter/server is imported by production. Live Firebase/S3/Pusher acceptance is not inferred.

## Lighthouse and measured optimization

Lighthouse 13.9.1 measured the built default fictional demo at `http://127.0.0.1:4173/`, using standard desktop preset/default mobile throttling and all four requested categories. Final standard runs used bundled Chromium 161, default GPU path, with the same baseline flags: `--headless=new --no-sandbox --disable-dev-shm-usage`. These are local audit-process flags, not settings applied to site visitors.

| Current standard profile | Performance | Accessibility | Best Practices | SEO | TBT |
| --- | --- | --- | --- | --- | --- |
| Desktop, 07:49 UTC | 84 | 100 | 100 | 100 | 370ms |
| Mobile, 07:50 UTC | 69 | 100 | 100 | 100 | 10110ms |

The original fresh baseline scored 70/100/100/100 on both devices. Earlier historical runs are not current-build results. [Final desktop HTML](performance-after/lighthouse/desktop.report.html), [JSON](performance-after/lighthouse/desktop.report.json), [mobile HTML](performance-after/lighthouse/mobile.report.html), [JSON](performance-after/lighthouse/mobile.report.json), [summary](performance-after/lighthouse-summary.json) and [fresh baseline](performance-before/lighthouse-summary.json) are saved.

The main entry fell from **359105 to 290672 bytes (19.06%)**. Client/shared schemas use the installed Zod Mini API while retaining runtime constraints. Signed-in upload/controller/transport code loads in a separate chunk; media/draft display modules no longer import the whole composer. Production-only preloads and image priority fix Story LCP discovery. Inlining the small entry stylesheet fixes render-blocking requests; `dist/client/style-csp-hashes.json` supplies exact hashes for strict host CSP configuration. The original SVG artwork, styling and all required functionality remain. URL validation now rejects malformed strings without escaping parser exceptions.

LCP discovery, image delivery and render-blocking audits pass. Remaining diagnostics include about 43 KiB unused-on-initial-load JavaScript and blocking/native work. Cold coverage alone does not establish that all interactive-library code can be removed. The 100 Performance target is **not met**.

### Graphics investigation and rejected candidates

The saved [trace](performance-diagnostic/lighthouse/mobile-0.trace.json) shows an approximately 2.54-second GPU task overlapping renderer blocking in an earlier optimized candidate. A controlled intermediate software-renderer run (`--disable-gpu`) measured mobile 99/100/100/100 with 120ms TBT. An intermediate installed Chrome 159 run measured desktop 100/100/100/100 and mobile 73/100/100/100. [Browser environment](final-review/browser-environment.json) records the local GPU/driver. These results support a graphics-path contribution; the exact driver/runtime cause and a universal code fix are not established.

The [software control](performance-software/lighthouse-summary.json), [other-browser control](performance-stable/lighthouse-summary.json), [diagnostic](performance-diagnostic/lighthouse-summary.json) and [all intermediate/rejected candidates](performance-after/README.md) are preserved separately. They used intermediate builds or different configurations and are not substituted, averaged or paired as final standard results. Removing the Story gradient did not eliminate the stall and was reverted. Rasterizing the artwork increased image delivery cost without fixing the stall and was rejected. A transient stylesheet encoding mistake was caught, restored exactly and excluded from acceptance. No browser/driver update or machine-wide graphics setting was changed.

## Homework requirement coverage

| Requirement | Evidence / result | Remaining boundary |
| --- | --- | --- |
| React 19 createRoot, strict TypeScript, Zod for inputs | `client/main.tsx`, strict configs, shared/client Mini schemas, server adapters; explicit typecheck and boundary tests pass | Mini is the installed Zod package's functional API, not removed/manual validation |
| Interactive Stories and newsfeed | Native viewer, arrow/Home/End/Tab/Escape/focus behavior, fictional data, source/search/category/saved filters and actual cursor reads pass E2E | Demo and API sources remain separate |
| Semantic post cards, aria-pressed, stable _id keys, no console warnings | Source review, refresh/identity/pressed-state regression, normal-flow collectors and eight axe scans pass | No blanket assertion about deliberate rejection diagnostics |
| Native FormData upload, real progress and optimism | XHR bytes, preview/removal, near-expiry renewal, rollback/cancel/retry and acknowledgement/event reconciliation pass | Live bucket acceptance remains blocked |
| Pusher delta-sync / cleanup / duplicates | Snapshot watermark, bounded delta paging, reconnect/poll recovery, initial race, duplicates, logout/StrictMode/late acquisition and real-SDK fixture journeys pass | Actual cloud Pusher unavailable |
| Express 5, Mongoose 8, timestamps and createdAt descending index | Required versions retained; real MongoDB schema/index/persistence/order/idempotency tests pass | Production needs Replica Set/Atlas |
| POST /api/v2/media/sign, short-lived supported storage permission | Official S3 presigned POST SDK, 120-second expiry, owner/type/size restrictions, verified immutable versions and server-only credentials tested | Live CORS/versioning/expiry enforcement not tested |
| Firebase v10+ Bearer on all mutations, unauthorized 401 | Browser/Admin SDK composition, auth-before-mutation-parsing, refresh/current-user binding and parameterized 401 tests pass | Live Firebase account flow unavailable |
| No GridFS-specific libraries, dead Heroku endpoints or hardcoded secrets | Reviewed application/configuration/manifest/lockfile; scoped scan has no matches; only `.env.example` tracked among environment/key paths | Scanner is an aid, not a penetration-test or universal secret detector |
| WCAG 2.2 AA and responsive UI | Eight axe scans, keyboard/focus/errors, reduced motion, 200% text resize, 320/390/768/1440px reflow and target checks pass | No formal all-browser/screen-reader certification or automatic certification of uploaded video captions/audio description |
| Part 2 Slide 30, if available | Repository/material review did not locate the source; supplied requirements/local contracts remain authoritative | Cannot claim unseen-slide compliance |
| WBS, reuse, docs and scoped commits | Previous-lab patterns adapted locally; numbered WBS/status/tests, README, env example and AI audit exist; task-specific history reviewed | Unrelated homework and existing unrelated changes are outside these commits |

## Security and dependency review

The final URL probes exposed a real missing exception boundary, now fixed and regression-tested. Authentication/ownership, allowed origins, body/rate/time limits, HTTPS upload destination allowlisting, no storage Bearer/cookies, immutable versioned media and sanitized errors remain covered. The common Zod error handler preserves validation-error classification after the Mini conversion. Static serving/deployment CSP headers are not configured by this repository; only emitted inline-style hash interoperability was checked. Hosts can allow those hashes without adding `unsafe-inline`.

The fresh [production dependency audit](final-review/dependency-audit.json) still reports two critical entries: Mongoose and its MongoDB driver. [Registry results](final-review/mongoose-8-versions.json) show 8.24.15 as the latest published Mongoose 8 version at review time, matching the lockfile; the offered audit fix changes the required major to 9.13.6. No incompatible force upgrade or unverified driver override was applied. This is an unresolved release risk, and production readiness/clean dependency audit are not claimed.

[Source/configuration scan and changed paths](final-review/security-scope.json) show no matches for the reviewed prohibited constructs/endpoints or selected secret patterns. No real `.env`, PEM, key or credential file is tracked. Public VITE settings and test-only identity/authorization strings are distinct from privileged server credentials. The user confirmed unavailable live-service configuration; no credentials were copied from other labs.

## Git and rules review

[Rules history](final-review/rules-history.txt) records `e3f0cba` before HW1 planning. [HW1 history](final-review/git-history.txt) records WBS planning `51b9489`, contract planning `d6c8fb7`, then setup implementation `c07f21b`, followed by incremental task commits with verification/status updates. The review history snapshot ends at optimization commit `8b805db`; the final documentation commit is intentionally absent from a snapshot written before that commit.

The current review's baseline/optimization commits are `ae83e51` and `8b805db`. Changed-path review confirms their changes stay within HW1. No history was rewritten. Scoped staged-file and whitespace checks precede the final commit; HW1 status is checked afterward. The whole repository may retain unrelated user changes, so a globally clean repository is not claimed.

WBS implementation/local verification leaves are complete. Parents 6.1 and 6.2 retain explicit blockers for unavailable live Firebase/S3/Pusher and actual-content accessibility acceptance, plus the unmet Performance target/dependency risk. A blocked acceptance criterion is not relabelled as passed to complete the handoff.
