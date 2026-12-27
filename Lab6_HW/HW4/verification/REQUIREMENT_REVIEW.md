# HW4 final local contract and project-rules review

2026-12-26 Asia/Saigon. Local implementation/review is complete after the final scoped5.2 commit; live-service acceptance3.2 remains Blocked by the user's confirmed absence of authorized configuration. A review does not waive live acceptance or convert a target into an achieved score.

| Contract / rule | Actual implementation and evidence |
| --- | --- |
| Express Router / exact filename | server/routes/cloudinarySign.ts, mounted at root by createApp |
| Cloudinary v2 + Firebase middleware | Native v2 api_sign_request; named production verifyFirebaseToken delegates to Admin verifyIdToken(token,true); synthetic injected verifier only in tests |
| POST /sign-cloudinary | Exact route, empty body/no overrides,1KiB bound, no-store and authenticated20/min/IP limit |
| Timestamp + folder / response | Server Unix seconds and evidence-feed only; exact signature,timestamp,folder,apiKey,cloudName,ttl:3600 response validated by strict shared schema |
| Unauthorized HTTP401 | Missing/malformed/invalid/expired/revoked/disabled identities tested; upstream failure sanitized503 |
| One-hour expiry | Documented provider lifetime and exact local boundary/future-clock checks pass; real aged signature acceptance/rejection not tested and explicitly Blocked |
| Native direct media upload | Authenticated signing then native FormData/XHR to fixed HTTPS Cloudinary URL, real byte-event callback wiring, unknown total, abort/timeout/error cleanup and fresh-sign retry; tests inspect multipart token separation |
| Exact card filename/props | src/components/EvidencePostCard.tsx exports Post and PostCardProps, uses React useState |
| Semantic media/post/date | article/header/time/username/caption, UTC formatted date preserving leap/year boundaries; caption alt, loading=lazy, mediaUrl preview/error state |
| Verification UI | Exact Verify Evidence/Evidence Verified labels with aria-pressed; explicit personal UI-only disclaimer, not authentication |
| Stable _id / reusable prior code | App maps key=post._id, actual reorder preserves state; HW1 article, Stories keyboard/native dialog/focus and upload preview/lifecycle patterns adapted inside HW4 |
| Responsive / WCAG2.2AA | Actual320/768/1440px scans and200% text/no-page-overflow, semantic keyboard controls/modal trap/Escape/focus return;7 axe scans0 violations,10 incomplete glyph/avatar nodes retained and4 contrast samples pass minimum9.0643:1; full human/cross-browser certification not claimed |
| Console hygiene | Normal browser flows have empty diagnostic arrays; explicit controlled400/401/403 resource failures retained as expected, not suppressed or mislabeled normal success |
| React19 / strict TypeScript / Zod | Pinned React19.3.1, createRoot/StrictMode, strict no-emit and runtime trust-boundary validation; Zod Mini4.6.7 retains all checks with invalid-boundary tests |
| Secure implementation | Secrets remain in server environment; build rejects private-looking VITE names without value echo, strict CSP exact stylesheet hashes, no unsafe-inline/eval, fixed service origins, XHR without storage Bearer/cookies |
| No GridFS/dead Heroku/secret leak | Bounded runtime/dependency-source review finds0 GridFS/herokuapp.com matches; public bundles contain no server-secret markers/Admin SDK/maps/env; no tracked secret env/build/dependency tree. Not a penetration test or proof against every possible secret pattern |
| Production Lighthouse |18 actual reports retained; final-source mobile81/99/99 median99 and desktop100 each; all A/BP/SEO100. Mobile100 target remains missed; large unattributed blocking task cause unproven |
| Tests/build | Fresh npm ci, no-emit/lint,48 unit/integration and12 headless E2E pass,0 failed/skipped/flaky; production rebuild exactly matches last measured bytes; npm audit0 known vulnerabilities at execution |
| WBS/task commits/scope | Planningf275a98 precedes implementation, completed leaves have WBS-ID commits; all changes since prior backend increment are HW4 only, HW1-HW3/workflows untouched and unrelated dirty labs preserved |
| Required documentation | README architecture/setup/config/reuse/results/limitations, complete safe .env.example, actual AI_Failure_Audit, WBS and source/security/history manifests |

## Evidence

- [Final unit/browser/axe/contrast/diagnostics summary](final/summary.json), raw final/browser and final/unit.json.
- [Every Lighthouse run/config/build hash](lighthouse/README.md), predeclared repeat plans and raw JSON/HTML.
- [Current source fingerprints](source-hashes.json) and [bounded security/history review](security-history-review.json). Earlier backend-only fingerprint retained separately as backend-source-hashes.json.
- [Actual before/intermediate browser failures](ui-before/browser/results.json) and [reviewed UI result](ui-final/summary.json).
- [AI failure audit](../AI_Failure_Audit.md), [README](../README.md) and [WBS](../TASK_DECOMPOSITION.md).

No live Firebase ID-token acceptance, real Cloudinary upload/one-hour rejection, deployment/TLS enforcement on an external host, field INP/percentiles or complete human assistive-technology/cross-browser certification is claimed. All provider credentials and test identities are explicitly separated. The app is a fictional demo plus an implemented configurable integration, not a verified forensic evidence store.


## Independent2026-12-27 review

Exact route/card, HW1 adaptation and rules were reread without application changes. Fresh48-unit/12-browser checks, builds/no-emit/lint/audit passed; all42 source fingerprints and previous Lighthouse build hashes match. The current [review index](review-2026-12-27/README.md) and [audit](../AI_Failure_Audit.md) distinguish current results from saved December26 Lighthouse measurements and prior transcript-only failures.3.2 remains Blocked.
