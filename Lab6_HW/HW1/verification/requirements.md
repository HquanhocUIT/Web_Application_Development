# Final HW1 requirement review — 2026-12-21

Historical snapshot before the final optimization/security review; current results are in [final-review.md](final-review.md).

All implementation and locally executable checks are complete. Live Firebase/S3/Pusher acceptance remains blocked: the user confirmed that no HW1 service configuration is available. The missing slide and content/performance/dependency limits below are not represented as passes.

## Requirement matrix

| Requirement | Implementation and actual evidence | Boundary |
| --- | --- | --- |
| React 19 createRoot, strict TypeScript, Zod inputs | `client/main.tsx`, strict client/server/base configs, shared/control schemas; installed React/DOM 19.3.1 and Zod 4.6.7; typecheck/lint/build passed | All application inputs and response/event boundaries are validated; vendor declarations are not rewritten |
| Interactive Stories and newsfeed | Fictional local SVG Stories, native modal, keyboard navigation, filtering and public cursor-paginated Community feed; Playwright Stories/feed tests passed | Fictional content is separate from persisted community posts |
| Semantic buttons, aria-pressed, stable _id keys, responsive WCAG 2.2 AA UI | Source review; keyboard/focus/200% text resize/reflow at 320/390/768/1440px, reduced motion and target tests passed; eight axe AA scans report zero violations | No formal conformance certification, screen-reader product matrix or arbitrary uploaded-video caption audit is claimed |
| Native FormData, real progress, optimistic media creation | Direct XHR upload, preview, rollback/cancel/retry, upload/save checkpoint, canonical acknowledgement/event reconciliation; byte-progress and actual multipart browser tests passed | Identity/storage are fixtures; live bucket expiry/CORS/versioning remain blocked |
| Pusher delta-sync, cleanup and duplicate prevention | Actual Pusher 8.6 SDK against a TLS local protocol fixture; two-browser delivery, pre-ack reconciliation, duplicate hints, initial-read race, reconnect, missed-publication polling, invalid cursor reset and logout passed | Local protocol/authorization result is simulated; no live Pusher subscription or delivery is claimed |
| Express 5, Mongoose 8 schema/timestamps/index | Express 5.3.0 / Mongoose 8.24.15 installed; schema uses `timestamps: true` and `{createdAt:-1,_id:-1}` index; real disposable MongoDB tests verify physical indexes, persistence, deterministic reads and concurrent idempotency | Production requires MongoDB Replica Set/Atlas |
| POST /api/v2/media/sign with short-lived supported-provider permission | Official S3 presigned POST SDK, 120-second expiry, UID-owned key and exact size/type constraints, server-only secrets; signing/expiry/ownership/validation tests passed | Live storage policy enforcement is unverified; no signing algorithm changes |
| Firebase v10+ Bearer authentication on every mutation; 401 | Firebase 13.5.1 browser SDK plus Admin verification; HTTP auth tests cover every mutation including Pusher authorization; missing/malformed/invalid/expired/revoked credentials rejected before side effects; refresh/session lifecycle tests passed | Tests inject identity; actual Firebase sign-in remains blocked |
| Zero GridFS libraries or dead herokuapp endpoints | Source/manifest/lockfile scan found no GridFS-specific library or dead Heroku endpoint | Required MongoDB driver is retained |
| No hardcoded secrets; secure boundaries | Only placeholder `.env.example` tracked; no `.env`, credential file, PEM or key tracked. Provider calls remain server-side, validated and ownership-scoped; current tokens go only to the API; storage gets signed fields/file only | No penetration-test or production-readiness claim; critical dependency findings remain |
| Part 2 Slide 30 contract if available | Earlier repository/Word-material review plus renewed Lab6 presentation/name/Word-text searches found no source matching Part 2 Slide 30 | Local `CONTRACTS.md` remains the documented contract; slide conformance cannot be asserted |
| Incremental WBS, previous-lab reuse, scoped commits and required docs | WBS tasks tested/committed separately; previous auth/upload/dialog/Pusher patterns adapted into HW1; README, `.env.example`, AI audit and evidence present | No unrelated homework changed by these commits |

## Verification results and service modes

Clean `npm ci --no-audit --no-fund` completed with the locked dependencies. `npm run typecheck`, `npm run lint`, `npm run test:client` (**45 passed**), `npm test` (**30 passed**), `npm run test:e2e` (**25 passed**) and `npm run build` passed on Node 24.12/npm 11. Logs, including the first failed refresh regression and successful rerun, are in [realtime evidence](realtime/README.md). The refresh fix affected frontend state only; backend integration passed after the same clean install.

Database tests use actual temporary mongod 8.2.6 Replica Sets. Browser tests use isolated HTTPS origins with production Express services, fake Firebase identity, local FormData storage, and an explicitly local Pusher-protocol server. Realtime tests use the actual browser Pusher SDK/custom authorizer through `/api/v2/pusher/auth`; the fixture returns a test-only authorization string. These checks do not assert cloud interoperability. Production never imports the fixture entry or protocol server.

The eight fresh axe JSON reports are in [realtime/axe](realtime/axe), including the live-updating fixture feed. Current [desktop](realtime/desktop.png) and [mobile](realtime/mobile.png) screenshots are preserved. Normal verified flows assert no console warnings/errors; deliberate 400/401/403/503 rejection diagnostics are retained/asserted. Development and production demo console observations are saved separately. Terminal deprecation/install-script and color-environment warnings are retained in command logs.

## Final production/demo measurements

Lighthouse 13.9.1 at `http://127.0.0.1:4173/`, 2026-12-21 04:12 UTC, built production default fictional demo, headless Playwright Chromium, standard desktop preset/default mobile throttling, no disabled category audits:

| Scope | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Desktop | 100 | 100 | 100 | 100 |
| Mobile | 97 | 100 | 100 | 100 |

Mobile performance remains below the 100 target: 190ms total blocking time, about 1.7s LCP, with unused-JavaScript/render-blocking diagnostics. No rerun was selected to replace this result. Prior frontend results are historical, not the current build's measurement. Signed-in live-provider flows were not Lighthouse-measured.

Reports: [desktop HTML](realtime/lighthouse/desktop.report.html), [JSON](realtime/lighthouse/desktop.report.json), [mobile HTML](realtime/lighthouse/mobile.report.html), [JSON](realtime/lighthouse/mobile.report.json), [summary](realtime/lighthouse-summary.json), [development console](realtime/development-console.json), [production console](realtime/production-console.json). JSON data is preserved as generated; HTML trailing whitespace is normalized for version control. `npm run build` then `node --import tsx tests/fixtures/audit-frontend.ts` reproduces the current audit into `verification/realtime`; historical `verification/frontend` evidence is retained.

## Outstanding acceptance and dependency findings

WBS 6.1 live acceptance and the corresponding full-platform 6.2 acceptance remain blocked by unavailable providers/content review. All their local executable checks are complete. Verify real Firebase sign-in/token rejection, versioned S3/CORS/expiry, two-client live Pusher delivery/reconnect/logout, and accessibility of actual uploaded time-based content when a configured environment is available. No cloud resources were provisioned or deployed.

The fresh [production dependency audit](realtime/dependency-audit.json) reports **two critical entries**, Mongoose and its MongoDB driver, with an offered fix changing the required Mongoose major to 9.13.6. That incompatible major upgrade was not applied. This is an unresolved release risk; dependency-audit cleanliness and production readiness are not claimed. [Installed versions](realtime/versions.txt) are recorded.
