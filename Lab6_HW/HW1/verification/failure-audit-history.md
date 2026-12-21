# Historical working incident record

This preserves the recorded narrative from AI_Failure_Audit.md before the final Lighthouse/security review. It is historical context, not a new test transcript. Current outcomes are in ../AI_Failure_Audit.md and final-review.md.

# AI failure audit

## Realtime completion

The first complete regression run found that creating a fresh sync engine on Refresh temporarily emptied rendered cards, unmounting them and losing local Like state. The hook now retains rendered records during the loading transition, then applies the fresh snapshot. A component regression checks DOM/card identity and pressed state after refresh; the final full browser rerun passed 25/25; client tests passed 45/45.

The first real-SDK WebSocket browser run passed reconnect and initial-snapshot races, but logout emitted `WebSocket is already in CLOSING or CLOSED state.` Inspection showed the SDK queues unsubscribe sends. Disposal now removes listeners/aborts auth immediately, unsubscribes, then disconnects on the next timer turn so its queued send finishes; diagnostics are still asserted, not suppressed. The polling test also initially advanced virtual time after observing an optimistic card, before the server commit. Trace requests proved its delta ran just before POST completed. The helper now waits for the canonical published card, and polling is tested with real elapsed time.

The first lifecycle-test typecheck rejected an unconstrained Vitest mock return type because it could describe a constructor instead of a callable disposer. The fixture now declares the actual `() => void` lifecycle contract; no application typing was weakened. After correction, typecheck/lint/build and the final client/backend/browser suites passed (45/30/25).

## Social frontend work

The first Stories browser run passed setup and responsive checks but found Shift+Tab did not wrap from the initial close control to the final dialog control. The viewer now explicitly handles Tab/Shift+Tab at its control boundaries while retaining native dialog inertness, Escape and focus restoration. This was an observed keyboard issue; final verification is recorded in the WBS.

The first feed-test typecheck rejected Playwright's `exact` option in Testing Library queries. Those tests now use Testing Library's exact-by-default role names; no production typing was weakened. The final feed run passed strict typecheck/lint, 32 client tests and 17 browser tests, including real MongoDB-backed pagination and upload/read reconciliation.

The first axe WCAG AA run found label-content-name mismatches: Story tiles' aria-labels omitted visible initials/author names, and a media-description aria-label omitted visible action text. Expanding the Story aria-label still failed because adjacent visible text was concatenated. Story tiles now derive names from their visible contents with explicit spaces and no redundant aria-label. The description control uses a stable visible name with `aria-expanded` and a controlled hidden description. No axe rule was disabled. Final review also replaced changing Like/Liked and Save/Saved visible text with stable Like/Save toggle labels, retaining aria-pressed; the mobile axe scan now exercises pressed states. Story dimensions use rem units and the resize check explicitly checks caption bounds. Final verification passed all seven axe scans and the keyboard/text-resize/reflow/target-size checks.

The first Lighthouse run measured desktop 100/100/96/92 and mobile 99/100/96/92. Its console error was a missing favicon.ico; the robots.txt URL returned the SPA HTML, and post images lacked explicit dimensions. Added a declared original SVG favicon, valid robots.txt and image dimensions. The corrected run measured desktop 100/100/100/100 and mobile 96/100/100/100. After final stable-toggle-label and text-resize refinements, the final audit measured desktop 100/100/100/100 and mobile 99/100/100/100. Mobile main-thread blocking remains below the performance target; timing variance is not hidden by keeping only a favorable run. Before, intermediate and final raw reports are preserved under `verification/frontend/lighthouse`. Screenshot review also led to opaque Story label backgrounds for reliable text contrast over artwork and more room for focus outlines.

Only observed failures are recorded here. Pending tests, live services, UI behavior, and Lighthouse targets are not results.

- Planning: an ad hoc WBS checker initially parsed headings incorrectly and assumed an incorrect task count. The checker was corrected; the resulting 16 task sections and dependency references passed. No application behavior was involved.

Implementation findings and verification will be appended when observed.

## Setup dependency selection

The initial reuse-based selection of Firebase client 11 and Admin 13 produced npm audit findings in transitive packages. Those versions are not mandatory, so compatible maintained releases will replace them before setup completion. The requested Mongoose 8 line also pulls a MongoDB driver with audit findings; upgrading Mongoose to another major would violate the requested stack. Record the final audit and any remaining limitation explicitly rather than overriding the driver to an unverified major or claiming zero vulnerabilities. The first tooling install also reported that a transitive eslint-visitor-keys release requires a newer Node patch than the available Node 22.12; pin compatible tooling or use a compatible runtime before verification.

The replacement Firebase root package advertised Node >=22, but its selected transitive packages require Node >=24.12. The initial replacement install therefore produced engine warnings on Node 22.12. Corrective action: require Node 24.12 for HW1, verify with an isolated ignored runtime, and leave the system Node installation unchanged. The final clean install and checks must use the supported runtime.

A combined Vite/plugin/Vitest upgrade encountered npm's existing peer-resolution conflict. The setup manifest was reconciled as a unit and the newly generated bootstrap dependency directory was moved into the ignored cache before generating a fresh lockfile; no `--force` or peer-dependency bypass was used. Only HW1-generated files were involved.

The clean dependency resolution also exposed an npm 10 Arborist `edgesOut` crash. Switching to an isolated npm 11 with Node 24 resolved dependency-tree construction without bypassing peer constraints.

The initial browser smoke check timed out on the development server: its trace showed the document and source responses arriving while dependency transformation requests remained incomplete after 30 seconds. Typecheck, lint, backend/component smoke checks, and the production build had passed. The reproducible browser smoke server now builds and serves production assets, avoiding first-use dependency optimization during the test. This does not establish development-console or full UI conformance; those remain later checks.

## Backend configuration and integration review

The first post-creation verification run passed 25/26 tests; the configuration test failed because the selected Zod release treats a missing `z.undefined()` object property as nonoptional. The forbidden-emulator field is now explicitly optional while still rejecting any configured string. A startup test checks the entrypoint's sanitized failure behavior. An integration review also found that auth ran before CORS, preventing an allowed cross-origin browser from reading a 401 JSON response. CORS now precedes auth; authentication remains before mutation parsing and side effects. A regression assertion covers the 401 origin header.

One editing attempt was rejected atomically because a patch tried to delete and add the same file. No partial implementation was applied; it was retried as a normal update.

## Realtime payload review

The initial local contract embedded full posts in Pusher events. Reviewing Pusher's documented 10 KB payload limit showed that valid long Unicode captions could exceed it. Before transport completion, the event contract was revised to carry only `_id`, committed `revision`, and `clientMutationId`; clients retrieve the actual records through delta reads. Existing post-service tests and new publisher tests verify the revised contract, including bounded serialization. No live Pusher throughput or delivery result is inferred.

The shutdown regression test initially used `Promise.withResolvers`, which runs on Node 24 but is outside this project's declared ES2022 TypeScript library. Typecheck caught it; the test now uses ordinary Promise construction. The production target was not relaxed to hide the mismatch.

## Direct-upload client work

The first auth-client lint run rejected an unused mock parameter. The mock now returns distinct normal/refreshed tokens, strengthening the refresh assertion; lint, strict typecheck, four component tests and build then passed. Client auth tests inject an adapter and do not prove live Firebase sign-in.

The controller test fixture repeated the unused-parameter pattern and lint rejected it before tests ran. The fixture now builds its canonical response from the actual mutation input. Typecheck, lint and all 20 client tests then passed, including ambiguous-save retry and late-response races. These controller tests do not claim browser or cloud upload success.

The initial browser-fixture typecheck caught inferred Buffer backing-store types that were narrower than the noisy-image helper's return type, plus use of FormData iteration outside the server test library declaration. Explicit Buffer parameter typing and FormData.forEach corrected the fixture without weakening strict checking. The next run passed typecheck/lint, all 22 client tests and all 11 browser tests. Backend regression then passed 30/30 and production build passed. Native browser progress/headers and local rollback/expiry behavior are verified; live cloud acceptance is still unverified, as detailed in `verification/direct-upload.md`.
