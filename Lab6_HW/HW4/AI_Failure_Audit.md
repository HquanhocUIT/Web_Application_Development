# HW4 AI Failure Audit

Final review: **2026-12-27 (Asia/Saigon)**. This audit covers actual observed AI implementation, test and documentation failures. It separates saved failing artifacts from prior transcript observations; it does not invent a failure in an area merely to fill a checklist. Previous audit versions remain in Git history. No application code changed during this review.

The current [command log](verification/review-2026-12-27/commands.json), [fresh results](verification/review-2026-12-27/summary.json) and [security review](verification/review-2026-12-27/security-check.json) are independently dated. Older implementation checkpoints and Lighthouse measurements are from December26 and are not relabeled as new runs.

## Actual failures, causes and fixes

| Observed failure | Affected files / scope | Cause and fix | Verification and evidence limits |
| --- | --- | --- | --- |
| Initial Express error-handler lint failure | server/app.ts | The generated fourth middleware argument was unused; Express requires four arguments for error middleware. The handler now calls next(error) if headers are already sent. | Fixed code is in b4e665f; current lint/typecheck pass. The original failing lint output exists in the implementation transcript, not a saved raw failing log. |
| Command sequencing could mask an earlier failed check | Earlier shell orchestration, no production API logic | A sequence continued through tests/build after lint failed, so its aggregate exit status did not prove every gate passed. Checks were rerun with failure guards. The current runner records each exit code and stops on any nonzero result. | Current commands.json records all7 gates as exit0; no claim is made that an earlier aggregate exit0 proved lint passed. |
| Toggle browser test failed after a correct label change | tests/browser/feed.spec.ts | The locator still selected Verify Evidence after the button correctly changed to Evidence Verified. The assertion now selects the new accessible name. No card behavior was disabled to satisfy the test. | [Original run](verification/ui-before/browser/results.json):8 passed,2 failed, including this exact missing-element error. Current keyboard/aria-pressed/reorder tests pass. |
| Real mobile header overflow at200% text | src/styles.css | Brand minimum content width and nonwrapping navigation overflowed a320px viewport. Added min-width constraints, wrapping and a full-row mobile brand. | The same saved original report contains the failed scrollWidth assertion. Current doubled-text/reflow E2E passes; raw axe and screenshots are retained in the fresh browser folder. |
| Wrong working-directory assumptions and unused helper | Edit/test command orchestration; tests/browser/feed.spec.ts | An edit addressed a repository-relative path while already inside HW4; a measurement command later ran from the root with no package.json. Both failed. Corrected explicit owning directories and removed the unused helper caught by typecheck. | Prior transcript observations, with no separately saved failing command logs. No install, measurement or implementation success is inferred from those failed commands. Current commands run in HW4 and pass. |
| Missing prior-session runtime shim | Temporary setup helper outside the repository | The referenced temporary shim was absent; why it disappeared was not established. Recreated an explicit portable Node/npm binding instead of assuming the system runtime matched requirements. | Prior transcript observation only. Current runner records actual Node24.12.0/npm11.7.0; current results do not assert that every earlier process used those versions. |
| Generated report whitespace prevented commit | verification/ui-before/browser/*/error-context.md; task orchestration | Saved Markdown snippets contained trailing spaces. The whitespace gate rejected the commit, but the shell sequence advanced the next task status. Normalized display-only trailing whitespace and completed the scoped4.3 commit before measuring Lighthouse. | The rejection and correction were observed in the transcript; original JSON/traces remain saved, not replaced by reconstructed failures. Current staged whitespace and task-history checks are required again before this commit. |
| Corrupted Lighthouse range in the audit | AI_Failure_Audit.md | The previous audit contained the literal range81?99. The originating encoding step is unproven. Replaced it with explicit ASCII range81-99 and checked the underlying reports. | [Captured original excerpt/hash/base commit](verification/review-2026-12-27/documentation-correction.json). Actual final-source mobile samples are81,99,99. |

No new runtime/test failure was observed during the December27 rerun. The documentation correction is an actual defect; it is not presented as an application bug. The inconclusive date-format diagnostic and missed Performance target below are retained without inventing a causal application failure.

## HW1 reuse and compatibility review

| HW1 source inspected | HW4 adaptation / contract difference | Verification |
| --- | --- | --- |
| server/http/auth.ts and server/infrastructure/firebase.ts | Strict Bearer parsing, revoked-token verification, invalid credentials401 versus infrastructure503, narrowed identity. HW4 preserves the required named verifyFirebaseToken middleware. | tests/auth.test.ts and tests/signing.test.ts, plus production source review. Live Admin token acceptance is not tested. |
| client/upload/direct.ts and UploadView.tsx | Native FormData/XHR byte events, no storage Bearer/cookies, abort/listener cleanup, preview object-URL cleanup, pending/error/retry UI. | Upload unit/integration tests and controlled real-browser upload flows. |
| client/social/PostCard.tsx and newsfeed patterns | Semantic article/time, typed Post/PostCardProps, exact caption alt/lazy image and exact UI-only toggle; parent key=post._id preserves state on reorder. | Card/App tests and browser keyboard/reorder/rendering checks. |
| client/social/Stories.tsx | Stable IDs, native dialog, arrows/Home/End/Tab/Escape and focus restoration without autoplay. | Stories browser and responsive/modal axe checks. |

HW1's S3 endpoint, policy shape and lifetime are incompatible with the exact Cloudinary contract, so they were not relabeled or copied as a replacement. Firebase client/Admin, Cloudinary v2 and React19 are owned by HW4's lockfile. Adapted code passes HW4 checks; no prior homework's scores or tests establish HW4 correctness. HW1-HW3 and previous labs were not edited.

## Firebase, Cloudinary, TTL and upload contracts

- Production uses Express Router in server/routes/cloudinarySign.ts and named verifyFirebaseToken. Firebase Admin calls verifyIdToken(token,true). Missing/malformed/invalid/expired/revoked identities are tested as401; invalid identity shape also fails401, while upstream outages return sanitized503.
- POST /sign-cloudinary signs only server-selected Unix timestamp and folder=evidence-feed using Cloudinary v2 utils.api_sign_request. Exact public response fields are signature,timestamp,folder,apiKey,cloudName,ttl:3600. The server secret never enters that response. Tests execute the real signing SDK with a synthetic secret, reject overrides and malformed/oversized JSON, and check no-store.
- Signature tests compare functional SDK output; they are not a live Cloudinary receipt or an independent proof of cryptographic security. ttl is metadata describing the provider window, not an additional expiry enforcement or revocation mechanism.
- Local upload tests accept t+3599999ms and reject t+3600000ms, reject future clock values, inspect multipart fields, prevent the Firebase token reaching storage, validate files/media responses, and cover errors/cancellation/timeouts/listener cleanup/fresh-sign retry. Browser tests use the real Firebase client with intercepted service responses and a deliberately synthetic token accepted only by the injected test verifier. Production never selects that verifier.
- Timestamp+folder does not bind bytes/MIME/size or make signatures single-use. Client checks can be bypassed by another client; provider account restrictions/moderation are required for production evidence ingestion. No immutable evidence store, finalization/moderation service or authentication of evidence is supplied by this minimal contract. Posts are tab-local.

WBS3.2 stays **Blocked** under the user's explicit no-credentials instruction. Real Firebase acceptance, genuine Cloudinary upload and an actually aged signature's provider rejection remain unverified. No secret file was opened and no synthetic password/token was sent to a real provider by the fixture tests.

## EvidencePostCard and accessibility

The exact file exports Post and PostCardProps and uses React useState. It renders article, username, formatted UTC time, mediaUrl image and caption; alt equals caption and loading=lazy. Labels are exactly Verify Evidence / Evidence Verified with aria-pressed, with an explicit personal UI-only disclaimer. Text escaping, malformed media handling, date boundaries and stable parent _id reordering are tested.

The fresh browser run has7 axe scans with0 violations. It still has10 repeated incomplete arrow/avatar node occurrences;4 computed contrast samples pass, minimum9.0643:1. They remain incomplete results supplemented by review, not fabricated automatic passes. Keyboard/modal focus and320/768/1440px plus200% text reflow are exercised. Normal-flow console/pageerror records are empty. The deliberately failed400/401/403 service requests retain their native resource diagnostics separately. Host NO_COLOR/FORCE_COLOR notices in logs are not application-console findings. Automated and agent visual checks do not certify all WCAG2.2AA criteria or replace human assistive-technology/cross-browser review.

## Actual final checks

December27 fresh rerun: Node24.12.0/npm11.7.0; typecheck, ESLint,48 unit/integration tests across7 files, production build, configured verification build,12 headless Playwright tests and npm audit all passed. Unit failed/pending=0; browser unexpected/skipped/flaky=0. Audit reports0 known vulnerabilities at its recorded execution. Actual stdout/stderr, reports, timestamps and exit codes are in [review-2026-12-27](verification/review-2026-12-27/README.md). The current review did not run a new npm ci; the successful clean installation is the separately documented December26 check.

All42 saved source fingerprints match and the fresh production build matches every artifact hash in the last measured Lighthouse report. No application change was needed during this review. Bounded runtime/dependency/bundle checks find no GridFS/obsolete herokuapp.com reference, private-key block, server-only canary/Admin SDK in public output, or tracked secret environment/build/dependency tree. This is a scoped check, not a penetration test or proof that every conceivable secret is absent.

## Lighthouse: saved measurements, not a new run

All18 actual mobile/desktop reports and both predeclared repeat plans are retained in [the measurement ledger](verification/lighthouse/README.md). The source-equivalent final measurements were executed December26 with Lighthouse13.9.1 and Chromium161, default mobile/desktop settings and the sandbox retained. They were parsed again, not rerun, on December27.

| Final-source sample | Mobile P/A/BP/SEO | Desktop P/A/BP/SEO |
| --- | --- | --- |
| reviewed-1 |81/100/100/100 |100/100/100/100 |
| reviewed-2 |99/100/100/100 |100/100/100/100 |
| reviewed-3 |99/100/100/100 |100/100/100/100 |
| Median |**99/100/100/100** |**100/100/100/100** |

Mobile Performance range81-99 misses the100 target. The low sample contains a large unattributed blocking task whose cause is not established. Baseline mobile Performance96 and all intermediate scores, including80 on an earlier source variant, remain visible. Compression, module chunks, equivalent Zod Mini checks, exact-CSP-hashed inline CSS, ISO date formatting and layout containment were implemented without removing required features or weakening authentication/CSP. A small Intl/native-Date comparison was inconclusive and is not proof of causality. No best-score-only presentation or invented100 claim is made.

Last saved mobile LCP628.032ms/TBT99ms/CLS0; desktop LCP167.213ms/TBT0/CLS0. Navigation Lighthouse does not measure INP or field percentiles. A local fixture audit is not deployed HTTPS/header or live-provider verification.

## Remaining limitations and disposition

Local implementation and review are complete once the scoped WBS5.3 commit passes review. Real-service acceptance3.2, mobile Performance100, full human/cross-browser accessibility certification, external deployment/TLS checks and evidence authenticity/persistence are not silently declared passed. README/WBS distinguish those limitations, original fictional assets, tab-local state and synthetic services. Only HW4 files were changed; prior unrelated dirty lab files were preserved.


December27 packaging correction: the final whitespace gate also rejected blank EOF lines in the literal typecheck/lint command logs. Preserved original bytes in verification/review-2026-12-27/command-log-originals.zip with hashes and normalized only readable EOF whitespace. No test result or whitespace rule was changed; the final gate was rerun.
