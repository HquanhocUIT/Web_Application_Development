# HW4 Evidence Feed

A React 19/strict TypeScript social feed for **#JusticeForHimassTanVuu**, with original fictional illustrations, interactive Stories, accessible post cards and Firebase-authenticated direct Cloudinary uploads. The required verification toggle is **local UI state only**, not evidence authentication. Demo content makes no claims about real people. Uploaded posts live only in the current tab; there is no post database.

The exact signing route and card contracts are implemented. All local implementation/review tasks are complete; **live Firebase/Cloudinary upload and provider expiry acceptance remain Blocked** because the user confirmed no authorized configuration. No deployment or live service result is claimed.

## Setup

Use Node **24.12+** and npm **11.7+** with this directory's lockfile. On Windows check the runtime actually used by npm as well as node. From `Lab6_HW/HW4`:

```sh
npm ci --ignore-scripts
npx --no-install playwright install chromium
npm run dev
```

Development serves the frontend with a signing-route proxy to loopback port3004. With no Firebase settings, sign-in is disabled and the original fictional feed remains usable. For production output run `npm run build`; `npm run preview` is a static local preview and does not supply authentication/signing APIs or Express security headers.

For full operation copy [.env.example](.env.example) to ignored `.env`, configure Firebase Admin ADC and Cloudinary on the server, and set all three public Firebase web values **before rebuilding**. Enable email/password accounts in the same Firebase project. `npm start` loads `.env` and serves the built UI plus `/sign-cloudinary` on127.0.0.1:3004. A trusted operator must supply HTTPS/reverse-proxy deployment for external access; no deployment is part of this increment. Development `npm run dev` reads public Vite environment values; running the backend uses `npm start` after building.

| Setting | Exposure / purpose |
| --- | --- |
| CLOUDINARY_CLOUD_NAME | Server config; public cloud name returned by signing |
| CLOUDINARY_API_KEY | Server config; public API key returned by signing |
| CLOUDINARY_API_SECRET | Private server-only signing secret |
| GOOGLE_APPLICATION_CREDENTIALS | Server path to an ignored service-account file outside the repository; ADC also supports operator-managed workload identity |
| FIREBASE_PROJECT_ID | Server Firebase project identity |
| PORT | Server port1?65535, default3004 |
| VITE_FIREBASE_API_KEY | Public Firebase web API key, not an Admin credential |
| VITE_FIREBASE_AUTH_DOMAIN | Public hostname without protocol/path |
| VITE_FIREBASE_PROJECT_ID | Public web project ID matching the Admin project |

Empty public settings deliberately leave live sign-in unconfigured. Never put a service-account JSON, private key, Cloudinary secret, password or ID token in VITE variables. The build rejects private-looking public variable names without printing their values. Local `.env*`, installed dependencies and build directories are ignored. No actual credential values are checked in.

## Exact code contracts

[server/routes/cloudinarySign.ts](server/routes/cloudinarySign.ts) exports an Express Router factory whose production default uses the named `verifyFirebaseToken` middleware. `POST /sign-cloudinary` accepts an empty JSON object/no body and requires a Firebase Bearer token. Firebase Admin calls `verifyIdToken(token,true)`; missing/malformed/invalid/expired/revoked/disabled identities return401, service outages503. The server chooses Unix seconds and folder `evidence-feed`, signs only `{ timestamp, folder }` with Cloudinary v2 `utils.api_sign_request`, and returns exactly **signature,timestamp,folder,apiKey,cloudName,ttl:3600**. Input overrides return400; JSON is bounded to1KiB, authenticated signing to20/minute/IP, and responses are no-store. No secret is returned. Production code never accepts the local fixture token.

[src/components/EvidencePostCard.tsx](src/components/EvidencePostCard.tsx) exports typed `Post` and `PostCardProps`. It renders a semantic article, username, formatted UTC `<time>`, media image, caption and `useState` button with exact labels **Verify Evidence / Evidence Verified** and `aria-pressed`. Image `alt` equals the caption and `loading="lazy"` is retained. Newsfeed parents map cards with `key={post._id}`, preserving each mark after reorder. React text escaping, runtime schemas and a media failure fallback protect/render untrusted content. The displayed mark explicitly disclaims evidence authentication.

## Architecture and compatible reuse

```mermaid
flowchart LR
  UI[React feed / card / native Stories dialog] --> Auth[Lazy Firebase email-password client]
  UI --> Upload[Validated native FormData / XHR lifecycle]
  Auth --> Firebase[Configured Firebase project]
  Upload --> Sign[Same-origin POST sign-cloudinary]
  Sign --> Verify[Firebase Admin revoked-token verification]
  Sign --> SDK[Server Cloudinary v2 signing]
  Upload --> Storage[Fixed HTTPS Cloudinary upload API]
  Storage --> Local[Validated media URL / tab-local feed]
```

Presentation lives in `src/components` and `App.tsx`; `src/auth.ts` owns the lazy Firebase client, with an in-memory session. `src/upload/direct.ts` validates files/public instructions and owns XHR events/abort cleanup. `shared/signing.ts` is the strict public response contract. Express infrastructure and credentials stay under `server`. Zod Mini is the supported smaller API of the same pinned Zod4.6.7; server configuration/auth/request schemas use regular Zod. Both retain strict TypeScript/runtime validation.

Adapted HW1 `PostCard` article/time/pressed-state patterns, newsfeed stable IDs, `Stories` native dialog/arrows/Home/End/Tab/Escape/focus return, `UploadView` preview object-URL cleanup and `direct.ts` native byte-progress/abort lifecycle. Lab5's named Firebase middleware and HW1's revoked-token/error distinction inform the typed backend. HW1's versioned S3 endpoint/expiry cannot substitute for this Cloudinary contract. HW3's strict CSP/jitless validation and measurement-provenance patterns were adapted. No other homework, workflow or earlier report was changed/reused as HW4 evidence.

## Upload behavior and security

Sign in with an existing configured Firebase account; select a nonempty JPEG/PNG/WebP of at most10MiB and a caption of1?2000 characters. The selected preview is an object URL revoked on replacement/unmount. A pending upload region shows native XHR byte events; unknown totals stay indeterminate, and100% transferred does not mean storage accepted it. Abort/timeouts/network/provider errors remove pending state and leave the file/caption for retry. Each retry requests a fresh signature. Only a2xx storage result with an approved HTTPS Cloudinary media URL adds a post to this tab; there is no persisted server post/finalization endpoint.

The native FormData fields are timestamp,folder,signature,api_key,file. Bearer token goes only to the same-origin signing API. Storage receives neither that token nor cookies; the browser supplies multipart boundaries. Storage destination/response URL and signed policy are validated. A current-hour boundary/future-clock guard runs before storage; local tests accept t+3599999ms and reject t+3600000ms. [Cloudinary documents the one-hour validity](https://cloudinary.com/documentation/authentication_signatures); ttl is metadata, not an extra revocation mechanism. The user-approved blocked live task is tracked separately in WBS3.2.

Signing timestamp+folder does **not** bind bytes/MIME/size, prevent replay or independently enforce one-time use. Browser checks are not a substitute for operator-configured Cloudinary format/size/moderation limits. Cloudinary uploaded assets may be publicly delivered. No claim of forensic authentication, overwrite protection, moderation or immutable persisted evidence is made by this minimal homework contract.

Express serves Helmet security headers with self-only scripts, fixed Firebase/Cloudinary connect origins, no objects/frames and exact SHA256 hashes for the built inline stylesheet. No unsafe-eval/unsafe-inline was added. Zod jitless avoids an eval capability probe. Static responses use normal compression; hashed assets are immutable, HTML is revalidated. API signatures stay no-store and outside static compression. Loopback development uses HTTP; production HTTPS/header enforcement on a real host is not verified.

## Commands and actual verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run build:verification
npm run test:e2e
npm audit
npm run measure:lighthouse -- unique-name
```

`build:verification` creates ignored `verification-dist` with explicitly synthetic public Firebase settings. Playwright owns a loopback4188 Express fixture, injects a verifier accepting only a deliberately unsigned synthetic token, and intercepts Firebase/Cloudinary responses. That verifier/fixture is under `tests`, excluded from production builds. Production always uses real Firebase Admin. No real password/provider request is sent by the fixture suite. XHR/SDK behavior is exercised in a real headless browser against controlled responses, not reported as live provider acceptance. Separate unit tests inspect native FormData and injected byte-event wiring.

| Final check | Actual result |
| --- | --- |
| Fresh npm ci --ignore-scripts / no-emit / ESLint / production build | Passed on Node24.12.0/npm11.7.0 |
| Unit/integration | **48 passed**,0 failed/pending across7 files |
| Headless Chromium E2E | **12 passed**,0 skipped/flaky; auth success/rejection,401,expiry,upload success/failure/retry/abort,card/Stories keyboard/reorder and responsive UI |
| axe / contrast |7 scans,0 violations;10 repeated incomplete nodes retained;4 computed contrast samples pass, minimum9.0643:1 |
| Browser diagnostics | Normal flows empty; expected controlled400/401/403 resource errors retained separately |
| npm audit |0 known vulnerabilities at recorded execution |
| Final-source Lighthouse mobile | **99/100/100/100 median**, samples81/99/99; target Performance100 remains missed |
| Final-source Lighthouse desktop | **100/100/100/100** in all3 samples |

The last Lighthouse report measured mobile LCP628.032ms/TBT99ms/CLS0 and desktop LCP167.213ms/TBT0/CLS0. Navigation Lighthouse does not measure INP or field percentiles. The first final-source mobile sample had a large unattributed blocking task and scored81; the cause is unproven. All18 before/intermediate/repeated raw reports are retained, not only a best score. Normal compression, smaller validation code, module preloads, hashed inline CSS and rendering work reduced delivery cost without removing required functionality or weakening authentication/security. Remaining blocking/unused framework code and variability prevent a mobile100 claim.

Read the [actual Lighthouse ledger](verification/lighthouse/README.md), [immutable final test summary](verification/final/summary.json), [AI Failure Audit](AI_Failure_Audit.md), [WBS](TASK_DECOMPOSITION.md) and [requirement/security review](verification/REQUIREMENT_REVIEW.md). Earlier failures/intermediates remain separate from final source. Rebuilt production bytes match the final Lighthouse build hashes. Current source fingerprints and bounded security/config/history checks are retained under verification.

Real Cloudinary upload/one-hour provider rejection and real Firebase token acceptance remain Blocked. Full human screen-reader/cross-browser WCAG2.2AA certification and public HTTPS deployment/header checks are unverified. Automated scores, synthetic service fixtures and local marks do not establish evidence authenticity or complete live-service acceptance.

## Independent final review - 2026-12-27

WBS5.3 reread the exact code contracts, HW1 reuse, rules and prior failures. Fresh checks passed: no-emit, lint,48 unit/integration tests, production/verification builds,12 headless Playwright tests and npm audit0 known vulnerabilities. [Dated commands and raw evidence](verification/review-2026-12-27/README.md) preserve actual results; the December26 clean npm ci remains historical, not a new claim. All42 source fingerprints and the rebuilt production bytes match the previously audited source/build.

Lighthouse was **not rerun** for this documentation review: the18 saved December26 reports were parsed and verified. Mobile final-source median99/100/100/100, range81-99; desktop100/100/100/100. Mobile Performance100 remains missed. The [rewritten failure audit](AI_Failure_Audit.md) identifies actual affected files/causes/fixes and distinguishes saved failures from transcript-only observations. Live Firebase/Cloudinary/aged-signature verification remains Blocked; automated accessibility findings do not certify full WCAG conformance. No application-code or unrelated-homework change was needed.
