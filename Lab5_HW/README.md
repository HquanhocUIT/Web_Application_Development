# Lab5_HW — verified output and reports

Review date: 17 December 2026. Requirements: `hw1/TASK_DECOMPOSITION.md` and `project_rules.md`. `TASK_REVIEW.md` is the current acceptance checklist; older dated notes in HW1 describe previous runs.

## Deliverables

- `reports/Lab5_HW1_HW2_HW3_Bao_cao_Final.docx`: final combined Vietnamese report.
- `reports/HW1_Bao_cao_kiem_thu.docx`, `HW2_Bao_cao_kiem_thu.docx`, `HW3_Bao_cao_kiem_thu.docx`: separate reports.
- `evidence/`: unaltered browser screenshots, Lighthouse desktop HTML/JSON, browser/axe results, native WebMCP results, and live HW3 observations.

All three desktop Lighthouse reports measure **Performance 100 / Accessibility 100 / Best Practices 100 / SEO 100**. These are local production-build measurements, not a claim that every possible audit or deployment scenario is perfect. The JSON files contain the actual configuration, timestamp, metrics and remaining diagnostic suggestions.

## Verified behavior

HW1: native video playback; combined player/stage filters update the selected telemetry and endorsement target; real MongoDB transactions persist endorsements and reject duplicates. Twelve concurrent requests produce one success, eleven conflicts, one stored signature and one increment. Mobile users can scroll below the video to the evidence dashboard and Endorse control.

HW2: prompt and editable draft workflow; keyboard-trapped confirmation with focus restoration; three tools discovered and executed through native `document.modelContext` in an isolated Chrome experimental profile. Native injection rejection and denied/accepted consent were checked. The normal-browser fallback was checked separately. Values and copilot responses are illustrative demo data.

HW3: Google sign-in using the user's School session; actual Firebase ID-token verification by the API; real MongoDB Replica Set and Change Streams; private Pusher Channels. One browser sent 22 messages using one authorized socket ID. A second tab received message 23 once without reload. A separate-room message 24 did not leak into the first room. After Google logout, Pusher's API reported no occupied channels.

All three apps pass responsive overflow checks at 320, 390, 768 and 1440 CSS pixels and axe WCAG AA checks at 390 and 1440 pixels. Automated checks complement the functional review; they are not a formal WCAG certification.

## Run the reviewed local setup

Install each app's dependencies with `npm install` inside `hw1`, `hw2`, and `hw3` if needed. Current local Firebase and Pusher configuration is stored in ignored `hw3/.env`. No service-account private key or custom authentication token was generated.

From this directory, in separate terminals:

```powershell
$env:HW3_EXTERNAL='1'
node tools/serve-audit.mjs
```

```powershell
node tools/serve-hw3-live.mjs
```

The production builds are served on `http://127.0.0.1:4301`, `http://127.0.0.1:4302`, and `http://localhost:4303`. Use **localhost** for HW3 Google sign-in, since it is an authorized Firebase domain. The audit harness uses the cached real MongoDB executable in HW1's ignored node_modules directory and creates temporary Replica Sets. Its data survives page reloads; it is an audit environment, not a permanent production database. For a permanent database, set `MONGODB_URI` to a persistent Replica Set/Atlas URI and start `npm run start:server` in HW3.

`tools/check-build.ps1` runs unit/API tests, builds, HW2 typecheck, HW1 concurrency and Playwright regression checks. `tools/capture.mjs` creates UI/function/responsive images and browser results. `tools/check-webmcp.mjs` checks the native experimental API in a separate test profile. `tools/lighthouse.mjs` uses the already installed Lighthouse 12.8.2 from Lab3_HW without modifying that project. Run Lighthouse alone after build/tests complete to limit measurement noise. `tools/capture-lighthouse.mjs` captures the real generated reports.

To regenerate Word, install `python-docx==1.2.0` under `tools/.python` and run `python tools/make-report.py`. Runtime browser profiles, temporary database files, credentials and local helper files are excluded from Git.

## Deployment

Frontend deployed and verified: https://lab5-hw3-common-room.web.app/ (Firebase Hosting Spark).

The public frontend is a **frontend-only deployment**. Backend Express/MongoDB currently runs locally; a public backend endpoint and a persistent reachable Replica Set/Atlas database are still required before claiming full production deployment. The public frontend's sign-in capability does not imply public message API availability. Set `VITE_API_BASE_URL` at build time when the backend is deployed; configure `CLIENT_ORIGINS` on that backend.

Repository: https://github.com/HquanhocUIT/Web_Application_Development.

WebMCP references: https://developer.chrome.com/docs/ai/webmcp/imperative-api and https://webmachinelearning.github.io/webmcp/.
