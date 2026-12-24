# Final HW3 requirements and project-rules review

Review date2026-12-25 Asia/Saigon. Review completion does not mean unavailable live-service acceptance passed. Assignment20% and verified AI Failure Audit15% are recorded from the supplied specification; source Part2 Slide32 was not available in searched materials/reports. No invented replacement contract was used.

| Requirement | WBS | Actual coverage / status |
| --- | --- | --- |
| React19 createRoot, strict TypeScript, Zod / clean architecture | 1.1-2.1 | Implemented; strict no-emit/lint, schema/config/security and setup tests pass |
| Consecutive live-refresh loss counter | 2.2,3.1-3.3 | Validated polling/derived counter implemented; wins/draws/losses/postponed/duplicates/corrections/incomplete histories/season boundary tested; real feed3.3 remains Blocked |
| Second-from-bottom standings and position delta | 2.3 | Official N-1/actual club rank, immutable membership/reference validation and signed delta;11 unit tests plus dashboard refresh tests |
| Responsive dashboard/recent results/Stories | 4.1-4.3 | Original labeled fictional content, stable IDs, semantic pressed controls, native dialog/focus/keyboard/correction cleanup;13 production E2E pass |
| Every push/PR CI, exact root path and HW3 cwd | 6.1-6.2 | npm ci/no-emit/ESLint/Vitest/headless Playwright plus build/native-SDK gates; actual positive, docs-only, isolated negative and restored runs; no fork execution claimed |
| Preserve existing workflows | 6.1,8.3 | lab6-pr.yml canonical bytes match origin/main; only ci.yml added in workflow diff |
| Sentry React named browserTracingIntegration | 5.1-5.2 | Pinned SDK11.29 public API compiles; initialization/error boundary/privacy/native tracing retained |
| Actual LCP,INP,CLS / runtime error monitoring | 5.2-5.3,7.3 | Native enabled-SDK HTTP envelopes and injected error observed; no invented metric zeros; hosted real Sentry ingestion7.3 Blocked |
| Simulated matchday baseline/burst/recovery | 5.3,8.1 | Predeclared bounded owned-loopback80s workload, final1772 requests, max16 concurrency; intentional429/error labeled, raw records retained |
| LCP<2.5s,INP<200ms,CLS<0.1 | 5.3,8.1 | Final synthetic native session1312ms/120ms/0.025544 satisfies strict budgets; not field p75 or actual supporter capacity |
| WCAG2.2AA / Lighthouse accessibility>=95 | 4.3,8.1 |10 final production axe scans0 violations, scripted keyboard/reflow/contrast, Lighthouse100 both;23 repeated incomplete contrast nodes reviewed; full human assistive-technology/cross-browser certification unverified |
| Target Lighthouse100/100/100/100 mobile+desktop | 8.1 | Actual final mobile99/100/100/100, desktop100/100/100/100; mobile simulated TBT147.5ms/retained JS gap disclosed; all intermediate reports preserved |
| Real HTTPS deployment URL / CD | 7.1-7.2 | Exact passing-CI source mirrored37 files, hashed archive/source and native final succeeded owner-private publish; GET401 prevents unauthenticated app/header smoke; trusted promotion documented, no automatic privileged PR deployment |
| README,complete .env.example, verified AI Failure Audit | 8.2 | Actual architecture/setup/commands, privacy/config/evidence/limitations documented;27 local Markdown links checked, no broken paths |
| Never fabricate tests/metrics/evidence | all | Failed/intermediate/intentional controls/local simulation/remote results distinguished; reports have real source/build/provenance; source hashes exactly match tested code |
| WBS before implementation / task commits | 0.1,all | Planning commit84e12e5 precedes implementation; each Done leaf has a WBS-ID commit;8.3 review's final commit follows capture |
| Scope / secrets / security | all,8.3 | Only HW3 and exact authorized root CI changed by this increment; HW1/HW2 clean; prior unrelated dirty lab files preserved. No tracked secret env/dependency/build tree, no map/env/private canary in dist; public config and precise release-negative tests pass; actual npm audit0 known vulnerabilities |

## Evidence and chronology

- [Source/test/evidence audit](../../AI_Failure_Audit.md), [WBS](../../TASK_DECOMPOSITION.md) and [per-leaf commit/security capture](final-review.json).
- [Final exact-source comparison](final-review-source-check.json): all tested source/scripts/tests/config unchanged since optimized production regression.
- [Fresh final no-emit/lint/88 unit and13 development UI checks](final-review-checks/summary.json), with13 empty development diagnostic records.
- [Local88 unit/13 production UI/3 native SDK and security browser results](final-local/README.md), with raw diagnostics/axe/incomplete/contrast/screenshots.
- [Actual before/after Lighthouse](lighthouse/README.md) and [native controlled spike](spikes/final/summary.json). Navigation Lighthouse supplies no INP result.
- [Genuine hosted CI, downloaded88/13/3 reports and optimized deployment](deployment/README.md). Final runtime source push51646128689 and PR51646134539 both passed. Isolated negative streak assertion did not enter the delivery branch.
- [Earlier genuine failure/docs-only/recovery receipts](github/README.md); historical local runtime claims were corrected explicitly in the AI audit.

## Remaining acceptance and verification limits

WBS3.3 and7.3 stay **Blocked**: no complete authorized real-club football feed and no authorized real Sentry project/config/ingestion receipt. The actual URL is owner-private; no public browser access or remote header enforcement is asserted. Default data stays fictional and external DSN stays empty. Real-data mapping/licensing/SLA, hosted telemetry/symbolication, field percentiles, actual rollback, external-fork execution and full human screen-reader/cross-browser review are unverified. No rule or requirement was waived to convert those unknowns into passes. Mobile Performance99 remains below target100 while all other final categories are100. The review is complete once evidence/doc/history checks and the scoped final commit pass; the externally blocked homework requirements remain open.
