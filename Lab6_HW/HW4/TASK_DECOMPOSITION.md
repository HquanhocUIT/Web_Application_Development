# HW4 WBS: Signed Evidence Feed

Planning baseline: 2026-12-26. Rules: ../project_rules.md and ../../AGENTS.md. This WBS is committed before implementation. The later instruction in the same request authorizes backend signing and direct upload after planning; the EvidencePostCard was initially planned only. On the current user request, the card, feed/Stories/upload UI, browser verification, production Lighthouse and final documentation are authorized.

## Inspection and contract comparison

- HW1 server/infrastructure/firebase.ts: reuse revoked-token verification, strict identity validation and invalid-token401 versus service-outage503 handling. Lab5_HW/hw3/server/middleware/verifyFirebaseToken.js provides the named Express middleware pattern; adapt to strict TS.
- HW1 uses versioned S3 POST policies, not Cloudinary. Its /api/v2/media/sign response, short S3 expiry and upload finalization cannot substitute for HW4's exact /sign-cloudinary fields/3600 seconds. Do not copy GridFS/database/Pusher/auth UI dependencies.
- HW1 client/upload/direct.ts and Lab6_Ex/Ex1/frontend/upload.js: adapt native FormData, real XHR byte events, timeout, abort/listener cleanup and no Bearer header at storage. Cloudinary needs timestamp/folder/signature/api_key fields and an HTTPS cloud-specific upload destination.
- HW1 client/social/PostCard.tsx has semantic article, time, lazy media and local useState pressed controls. It lacks HW4's named PostCardProps/Post interfaces, exact caption alt and Verify Evidence/Evidence Verified toggle; plan a dedicated component. Stable _id belongs on the parent's mapped card, not an array index.
- Previous HW3 strict TS/lint/test setup can be adapted without editing its package. No previous result proves HW4 behavior.

Cloudinary documentation https://cloudinary.com/documentation/authentication_signatures states provider signatures last one hour from signed Unix timestamp. ttl is metadata, not a server-side revocation mechanism. Signing timestamp+folder does not bind file bytes/size/MIME or make a signature single-use. Account upload restrictions are needed for hostile clients; local browser validation alone is insufficient. Actual provider acceptance/rejection requires authorized credentials. Never claim a local clock test proves remote expiry.

## Numbered deliverables

### 0.1 Inspect and commit plan
- Dependencies: none.
- Acceptance: compare HW1 and prior implementations, map every supplied requirement, preserve unrelated work.
- Tests: read-only inspection; review WBS/diff/staged scope.
- Status: Done. Actual inspection above; no implementation in planning commit.

### 1.1 Independent typed server foundation
- Dependencies: 0.1.
- Acceptance: owning lockfile, supported Node, strict TypeScript/Zod, Express5, lint/test/build scripts, safe .env.example/README/audit, typed injected auth boundary and production Firebase Admin wiring.
- Tests: clean npm ci, no-emit/lint/build; Bearer parser, invalid/revoked/expired auth401, upstream failure503, configuration validation.
- Status: Done.

### 2.1 Exact Cloudinary signing route
- Dependencies: 1.1.
- Acceptance: server/routes/cloudinarySign.ts Express Router uses Cloudinary v2 api_sign_request and verifyFirebaseToken; POST /sign-cloudinary signs only server Unix timestamp and folder evidence-feed; returns signature,timestamp,folder,apiKey,cloudName,ttl:3600;401 unauthorized, secrets server-only, no-store and bounded requests.
- Tests: HTTP integration success/exact fields, real SDK signature generation with synthetic credentials, fresh timestamps, reject input overrides, auth failures, no secret leakage, signed timestamp immutable in returned contract.
- Status: Done.

### 3.1 Direct upload and real progress adapter
- Dependencies: 2.1.
- Acceptance: client library validates file/sign response, obtains authenticated signature, builds native FormData and fixed Cloudinary HTTPS URL, emits actual XHR progress (unknown total stays unknown), cancel/timeout/error cleanup; caller retry gets fresh signature. Bearer token sent only to same-origin signing route. Reject expired/future instructions before upload.
- Tests: HTTP signing + client orchestration with controlled storage; inspect FormData, actual event-to-progress wiring, abort and listener cleanup, network/timeout/storage errors, expired boundaries, file validation and fresh-sign retry. Fixtures explicitly simulated; no fake success animation.
- Status: Done.

### 3.2 Live provider upload and actual expiry verification
- Dependencies: 3.1 and authorized Cloudinary/Firebase setup.
- Acceptance: genuine authenticated signing and upload; dated signature accepted within lifetime and rejected after provider window; preserve sanitized receipts, no secrets/production evidence uploads. Never backdate/advance signature parameters as a substitute for a real aged signature observation.
- Tests: authorized synthetic media/live account only; record HTTP statuses/timing; absent access means Blocked, not passed. No account mutations beyond an authorized test upload without scope confirmation.
- Status: Blocked. User confirmed no authorized Cloudinary/Firebase configuration; requested local verification only. Actual remote upload/one-hour expiry acceptance and rejection remain unverified.

### 4.1 EvidencePostCard contract
- Dependencies: 1.1.
- Acceptance: src/components/EvidencePostCard.tsx, typed Post interface/PostCardProps, useState; semantic article username/formatted createdAt/mediaUrl/caption; image caption alt/loading=lazy; exact Verify Evidence/Evidence Verified aria-pressed toggle, stable parent _id keys; fictional content, responsive WCAG2.2AA/zero warnings. Verification toggle is a local UI mark, not proof of authenticity.
- Tests: React state/escaping/formatting, keyboard/toggle/screen-reader names, browser console, AA scans/reflow/contrast and stable identity on reorder.
- Status: Done.

### 4.2 Responsive feed, Stories and upload UI
- Dependencies: 3.1,4.1.
- Acceptance: reuse HW1 semantic newsfeed, native-dialog Stories/focus/cleanup and upload preview/progress patterns; stable _id keys, original fictional assets/content, responsive layouts. Connect Firebase email/password sign-in when configured; otherwise explicit demo/unconfigured state. Uploads through existing authenticated adapter, cancellation, failure rollback and retry; no claim of persisted posts or authenticated evidence.
- Tests: typed UI, browser login fixture, success/failure/progress/abort, Stories/keyboard, reflow/AA and empty diagnostics for normal flows.
- Status: Done.

### 4.3 Browser integration and accessibility verification
- Dependencies: 4.2.
- Acceptance: headless production Playwright with controlled Firebase/Cloudinary response fixtures, exact401/expiry/failure distinctions; axe AA, keyboard/focus, narrow/tablet/desktop/text resize and console evidence. Real provider3.2 remains Blocked.
- Tests: unit/integration/E2E, no-emit/lint/build, actual JSON/screenshots; no fixture results represented as live acceptance.
- Status: Done.

### 5.1 Production Lighthouse and regression verification
- Dependencies: 4.3.
- Acceptance: actual mobile/desktop production audits target100/100/100/100; preserve functionality/security and actual before/after JSON/HTML/configuration; disclose missed targets and manual limits.
- Tests: Lighthouse, responsive/keyboard/axe regressions, no-emit/lint/build; no invented measurements.
- Status: Done.

### 5.2 Final UI/full-homework verification
- Dependencies: 5.1; live3.2 tracked independently.
- Acceptance: architecture README, .env.example and verified AI failure audit, final requirement/security/history review; target Lighthouse100/100/100/100 where applicable, mobile/desktop actual reports and honest remaining limits.
- Tests: final unit/integration/browser/AA/no-emit/lint/build; source/evidence links, secret/build tracking, scoped Git review. Do not claim whole HW4 complete while live or UI requirements remain unsupported.
- Status: Done.

### 5.3 Independent final contract and evidence review (2026-12-27)
- Dependencies: 5.2; live3.2 remains independently Blocked.
- Acceptance: reread rules/code/reuse and original contracts; audit only observed AI failures with affected files, causes, fixes and traceable evidence; reconcile README/WBS and actual Lighthouse reports without claiming new measurements. Preserve previous evidence and unrelated work.
- Tests: fresh no-emit/lint/unit/integration/production build/configured Playwright; exact source/build fingerprint comparison, secret/obsolete dependency checks, Markdown/env links and scoped history review. Retain current raw reports, distinguish local fixtures/live/manual limitations and commit this review.
- Status: Done.

## Execution

Mark one ready task In progress, implement/test, record actual results, mark Done and commit with its WBS ID before starting the next. Preserve HW1-HW3 and all unrelated dirty files. Never fabricate tests, metrics, expiry or deployment evidence.

## 1.1 execution evidence

Verified Node24.12/npm11.7; independent pinned install and fresh npm ci --ignore-scripts passed,0 known vulnerabilities. No-emit/lint/build and12 auth/config tests passed; real Firebase Admin wiring uses ADC and verifyIdToken(token,true), synthetic injected identities only in tests. Invalid/missing/revoked credentials401; infrastructure failure sanitized503. Actual report verification/tests.json; frontend component remains planned.

## 2.1 execution evidence

Implemented exact authenticated POST /sign-cloudinary Router with Cloudinary v2 api_sign_request over server Unix timestamp+evidence-feed folder; exact public fields and ttl3600. No body overrides, no-store,20/min/IP limit and1KiB JSON limit; generic errors. All19 tests, no-emit/lint/build pass. Actual SDK invocation with synthetic credentials verifies contract; timestamp advances using injected clock, not a claim of provider expiry. Missing/expired token401 verified. Observed/fixed Express fourth-argument lint failure documented in audit. Actual report verification/tests.json.

## 3.1 execution evidence

Native FormData direct upload adapter integrated with exact authenticated signing route; fixed Cloudinary HTTPS destination, validated storage response, actual XHR progress callbacks/unknown totals, no Bearer to storage, abort/timeout/network/error cleanup and caller retry re-signing. File validation JPEG/PNG/WebP, nonempty<=10MiB; local expiry boundary t+3599999 accepted/t+3600000 rejected and future clock refusal. All31 tests/no-emit/lint/build pass; npm audit0 known vulnerabilities. Actual report verification/tests.json and source-hashes.json; tests explicitly use synthetic Firebase and injected XHR events, not real Cloudinary/browser throughput. README and audit explain provider-enforced file limits/one-use are not guaranteed by minimal timestamp+folder signing. No new AI failure observed in this task. Frontend card remains unimplemented.

## 3.2 external verification record

User answered: No; complete local verification and record live checks as blocked. No credentials were read, no live Cloudinary upload or Firebase token check was attempted, and no provider expiry result is claimed. Documentation-only status update; local31-test result is separate evidence.

## 4.1 execution evidence

Implemented exact typed EvidencePostCard contract with semantic article/time, username, caption-alt lazy image, useState verification aria-pressed toggle and explicit UI-only disclaimer. Adapted HW1 article/time/pressed patterns. Stable parent _id reorder state, text escaping, failed media and unsafe URL validation tested. React19 dependencies and owning strict JSX setup installed; no-emit/lint/build and34 tests passed. Raw report verification/tests.json; production/browser accessibility follows4.3, not claimed from unit tests.

## 4.2 execution evidence

Implemented responsive React19 newsfeed with stable _id keys and local reorder state, original fictional SVG illustrations, adapted HW1 Stories modal/keyboard/focus and upload preview/object-URL cleanup/pending rollback/cancel/retry. Firebase email/password client lazy-loads when configured, uses in-memory session, no fake production credentials. Exact signing/upload adapter integrated; uploaded posts explicitly tab-local. Express serves production assets with stricter self-only script/style CSP and fixed Firebase/Cloudinary connect origins. No-emit/lint/build and37 tests passed, including actual App reorder/validation and Stories controls. Browser conformance and normal-flow diagnostics are next4.3, not inferred from unit checks.

## 4.3 execution evidence

Actual production-bundled browser verification:12/12 headless Chromium tests,0 skipped/flaky; native Firebase client with controlled identity HTTP responses, actual Express signing/real Cloudinary SDK with synthetic server credentials, native FormData storage fixtures. Covers login/rejection,401, expired local policy, success/failure/retry/abort, exact card keyboard/state/reorder and Stories modal/focus. Seven axe scans0 violations;10 repeated incomplete short-glyph/avatar nodes retained and4 computed contrast samples pass (minimum9.0643:1). Normal-flow browser diagnostics empty; deliberate400/401/403 resource failures retained separately. No-emit/lint and38 unit tests pass; production build passed. Fixed real200% header overflow and stale-label test locator, actual8-pass/2-fail first run retained. Evidence verification/ui-before, ui-reviewed, ui-final; no remote service acceptance claimed.

## 5.1 execution evidence

Captured actual18 mobile/desktop Lighthouse JSON+HTML reports across baseline/optimizations and predeclared repeated samples; all retained. Final-source mobile81/99/99 median99, desktop100/100/100, all A/BP/SEO100. Mobile Performance100 target remains missed; unattributed main-thread blocking outlier cause unresolved, no best-only claim. Optimized normal compression, module preloads/chunks, equivalent Zod Mini validation (85.61->23.53kB), exact-CSP-hashed inline styles, ISO UTC formatting and panel layout; no weakened security or removed functionality. Fresh npm ci, no-emit/lint,48 tests, production+verification builds and12 headless browser regressions pass; audit0 known vulnerabilities. Rebuilt production bytes exactly match reviewed-3 Lighthouse build hashes. Raw evidence verification/lighthouse and verification/final; manual AA and real-provider3.2 limits remain explicit.

## 5.2 execution evidence

Finalized architecture/setup/reuse README, all9 safe environment settings, exact-contract/security review, actual AI failure audit and current42-file fingerprints (old backend-only fingerprint retained separately). Checked42 local Markdown links, no broken paths; every environment name documented. Final source already passed fresh npm ci,48 unit/integration,12 E2E, production/verification builds, no-emit/lint and audit0 vulnerabilities; repeated no-emit/lint and exact source/build comparisons pass. Bounded runtime/dependency review:0 GridFS/herokuapp.com matches,0 private-key blocks/server-secret markers/Admin SDK/maps/env in public bundle,0 unsafe tracked env/build/dependency artifacts. Reviewed10 WBS leaves/history; planning preceded implementation, all completed prior leaves have scoped commits. HW1-HW3/workflows and unrelated dirty files unchanged. Local contracts/review are Done;3.2 remains Blocked, mobile median99 range81-99 below target100, manual/cross-browser/live/deployment limits explicit. Actual final evidence verification/final, lighthouse, REQUIREMENT_REVIEW.md, security-history-review.json and documentation-check.json.

## 5.3 independent final review evidence - 2026-12-27

Rechecked project/root rules, exact signing/card contracts, HW1 auth/upload/PostCard/Stories reuse and task history. Rewrote AI_Failure_Audit.md with affected files, bounded causes/fixes and evidence provenance; corrected the actual range81?99 typo. Saved raw failed8-pass/2-fail browser results remain linked; transcript-only setup/lint/orchestration observations are explicitly not given invented raw logs. No application changes required. Fresh actual Node24.12.0/npm11.7.0 checks all exit0: no-emit, lint,48 unit/integration, production build, configured verification build,12 headless E2E and npm audit0 known vulnerabilities. Seven axe scans0 violations,10 incomplete glyph/avatar node occurrences retained,4 passing computed contrast samples. Normal flows have empty diagnostics; expected controlled400/401/403 resource errors retained separately. All42 saved source fingerprints and rebuilt production bytes match the source/build of the18 preserved December26 Lighthouse reports, which were parsed but not rerun: mobile81/99/99 (median99), desktop100 each, other categories100. Source/config/bundle checks find0 GridFS/dead Heroku/private-key/server-secret marker issues; bounded scope is not a penetration test. README/env links/history checked; actual fresh evidence is verification/review-2026-12-27. Live3.2 stays Blocked and mobile100/human-AA/deployment limits remain explicit. Final staged-path/whitespace review precedes the scoped5.3 commit; unrelated work preserved.
