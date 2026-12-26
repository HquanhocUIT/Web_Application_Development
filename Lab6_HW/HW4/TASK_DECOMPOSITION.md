# HW4 WBS: Signed Evidence Feed

Planning baseline: 2026-12-26. Rules: ../project_rules.md and ../../AGENTS.md. This WBS is committed before implementation. The later instruction in the same request authorizes backend signing and direct upload after planning; the EvidencePostCard stays planned only.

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

### 4.1 EvidencePostCard contract (later implementation)
- Dependencies: 1.1.
- Acceptance: src/components/EvidencePostCard.tsx, typed Post interface/PostCardProps, useState; semantic article username/formatted createdAt/mediaUrl/caption; image caption alt/loading=lazy; exact Verify Evidence/Evidence Verified aria-pressed toggle, stable parent _id keys; fictional content, responsive WCAG2.2AA/zero warnings. Verification toggle is a local UI mark, not proof of authenticity.
- Tests: React state/escaping/formatting, keyboard/toggle/screen-reader names, browser console, AA scans/reflow/contrast and stable identity on reorder.
- Status: Not started. Not authorized for implementation by this backend increment.

### 5.1 Final UI/full-homework verification (later)
- Dependencies: 3.1,4.1; live3.2 tracked independently.
- Acceptance: architecture README, .env.example and verified AI failure audit, final requirement/security/history review; target Lighthouse100/100/100/100 where applicable, mobile/desktop actual reports and honest remaining limits.
- Tests: final unit/integration/browser/AA/no-emit/lint/build; source/evidence links, secret/build tracking, scoped Git review. Do not claim whole HW4 complete while live or UI requirements remain unsupported.
- Status: Not started.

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
