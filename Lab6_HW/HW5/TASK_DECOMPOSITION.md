# HW5 WBS: three-tool MCP dev agent and Playwright QA

Planning baseline2026-12-27. Scope is HW5 only; rules ../project_rules.md and ../../AGENTS.md were read. The supplied combined request authorizes implementation after this plan is committed. No implementation is part of the planning commit.

## Comparison and reuse

HW2 uses modern split MCP server/client2.6.0, Zod4.6.7, AI SDK7.1.16 and Playwright1.66.1. Reuse typed domain/application/infrastructure, AST+regex masked scanning, canonical authorized roots/link and size guards, fresh CSP-isolated browser contexts, ariaSnapshot structural parser, axe checks, source-bound expiring one-use approval IPC, stdio-only protocol output and ToolLoopAgent15-step/cumulative budgets. Lab6_Ex/Ex2 is an older MCP pattern; do not regress to incompatible v1 imports or deprecated page.accessibility.snapshot. Read installed APIs/typecheck plus actual SDK negotiation, not just earlier test claims.

HW2 differences: auditor input is routeId instead of URL and output is findings rather than violationCount/violations. Add exact mcp-dev-agent/tools/auditWcag.ts entry registerWcagTool(server: McpServer) with Zod URL validation, authorized exact-URL lookup and a documented legacy routeId alias for compatible agent/tests. Expose parseA11ySnapshot from pure domain parsing and use it in the real browser path. Current locator.ariaSnapshot is the supported accessibility snapshot API; names/page values must remain private. Heading-order skips are detected but remain review candidates, not automatically proven WCAG failures.

HW2 propose_a11y_patch only returns unified diffs and explicitly forbids application. HW5 permits reviewed source modifications: retain approval before proposal execution and add a separately requested apply:true mode bound to the exact source version, arguments and operation. Default is proposal-only. The model has no autonomous writer; native SDK approval and server-side human approval both remain required. A typed JSX syntax check and bounded exact-snippet transform add refactoring safety; no source code is executed. Deny missing/expired/replayed/changed-source approval, unsafe paths, links, secrets and outside-root writes. Document concurrent external-writer limits rather than claiming OS-level compare-and-swap protection.

Official SDK v2 docs confirm McpServer/registerTool/schema/output/serveStdio APIs. SDK compatibility will be executed against HW5's own pinned lockfile. The source protocol2026-07-28 and existing agent budget policy are retained, subject to actual negotiation tests. Previous HW2 tests/reports are not HW5 evidence.

## Numbered tasks

### 0.1 Inspect and commit WBS
- Dependencies: none.
- Acceptance: read rules and HW2/earlier code; compare contracts, SDK imports/snapshot API and mutation semantics; plan all work before implementation.
- Tests: read-only code/docs review, staged path and whitespace check.
- Status: Done. Actual comparison above; planning-only commit.

### 1.1 Independent typed MCP foundation and reused security core
- Dependencies: 0.1.
- Acceptance: own package/lockfile, strict TS, safe .env.example/README/audit, compatible dependencies, bounded roots/stdio/schemas/approval/agent primitives adapted into HW5; preserve source labs. Retained tests must pass in HW5 before counting as evidence.
- Tests: npm ci, no-emit/lint/build and baseline core/SDK tests, actual modern client/server negotiation. No stdout logs except MCP frames.
- Status: Done.

### 2.1 Exact WCAG registration and snapshot parser
- Dependencies: 1.1.
- Acceptance: mcp-dev-agent/tools/auditWcag.ts exports registerWcagTool(server: McpServer), validates URL with Zod, uses headless Chromium/modern accessibility snapshot parsing. Returns text plus structuredContent with violationCount and violations. Unlabeled buttons/form controls and heading structures detected; review limitations honest. Exact operator route authorization and cleanup; readOnlyHint:true.
- Tests: typed tool listing/call schemas and actual SDK transport; parser synthetic snapshots; controlled accessible/inaccessible HTML, URL rejection/redirect/subrequest blocking and browser cleanup; output counts/secret masking, no source modifications.
- Status: Done.

### 2.2 Autonomous masked static credential scanner
- Dependencies: 1.1.
- Acceptance: scan_env_secrets exposed with readOnlyHint:true, AST+regex bounded scanning and masked outputs within configured canonical project roots; uncommitted/ignored env state handled without exposing values. Independent of source execution.
- Tests: synthetic credentials/env/Git fixtures, mask assertions, traversal/link/budget/no-write checks and MCP structured output; read-only agent tools require no approval.
- Status: Done.

### 3.1 Approved JSX proposals and guarded source application
- Dependencies: 2.1,2.2.
- Acceptance: propose_a11y_patch unified diffs, JSX syntactic validation and readOnlyHint:false. Explicit human approval before proposal generation/execution; apply:true needs approval bound to that operation/source/arguments. Safe scoped atomic replacement, stale/unauthorized/secret-containing changes rejected. Default denies without a trusted approval channel; tool/model arguments cannot self-approve.
- Tests: approve/deny/no-channel/expiry/replay/source-change, malformed JSX, exact applied diff/content, unauthorized roots/links, no modifications on rejection and proposal-only mode. Synthetic human channels only in tests; operator has a real interactive path.
- Status: Done.

### 3.2 Bounded agent and transport integration
- Dependencies: 3.1.
- Acceptance: native ToolLoopAgent stopWhen:isStepCount(15), proposal user-approval setting/supported native API and server gate; cumulative budgets across resumes, only two read-only tools autonomous. End-to-end operator/IPC source-apply workflow shows action and exact text; stdio stderr-only diagnostics.
- Tests: synthetic model loops/approval/denial,15-step termination, direct MCP bypass rejection, actual process stdio/IPC negotiation and safe teardown. No real model/provider receipt claimed without access.
- Status: Done.

### 4.1 Final local contracts, documentation and regression
- Dependencies: 3.2.
- Acceptance: all tool contracts/rules mapped to actual evidence, architecture/setup/MCP config/demo README and complete safe env, actual AI failures/audit, WBS and per-task scoped commits; preserve unrelated dirty work. No standalone frontend is required; Lighthouse is not applicable to the MCP service itself.
- Tests: fresh unit/integration/headless Playwright/transport checks, typecheck/lint/build, masking/security/history/docs/evidence review, actual logs/results. State static-document/automated WCAG and synthetic model/concurrent-writer limits; no fabricated tests or metrics.
- Status: Done.

## 1.1 actual evidence - 2026-12-27

Adapted HW2 typed core/security/agent and33 baseline tests into independent HW5 sources/package. Original full baseline no-emit/lint/build/33 tests passed (0fail/skip), then independent npm ci on preserved C-drive dependency store passed and actual SDK/stdio tests were reexecuted (verification/sdk-baseline.tap). SDK2.6.0/AI7.1.16/Playwright1.66.1 compiled and real modern protocol negotiation passed. Initial D install ENOSPC and rejected removal are audited; preserving partial files onC plus ignored dependency junction resolved storage without deleting earlier work. No provider key or live model claimed. Metadata: verification/baseline.json.

## 2.1 actual evidence - 2026-12-27

Exact mcp-dev-agent/tools/auditWcag.ts exports registerWcagTool(McpServer), Zod URL input plus documented legacy routeId alias, and parseA11ySnapshot used by actual headless Chromium ariaSnapshot path. MCP output has text plus validated violationCount/violations; heading-order and incompletes remain explicit reviews, not false WCAG certainty. Operator exact-loopback URL authorization, masked structural output and cleanup retained. No-emit/build and new full adapter lint passed;9 targeted real parser/browser/auditor/agent/stdio tests passed (0fail/skip). Real MCP URL calls distinguish accessible/inaccessible fixtures and reject remote/unconfigured/query/non-HTTP URLs; source snapshot unchanged. Existing auditId/finding IDs remain compatible with proposals. Console output is in the implementation tool transcript; final suite will retain machine output.

## 2.2 actual evidence - 2026-12-27

Added explicit typed scanEnvSecrets registration with readOnlyHint:true, retained bounded AST/regex/Git/env scanning, full REDACTED values and root/link guards. New actual MCP test scans synthetic credentials/env without any approval prompt and proves worktree/index unchanged plus traversal rejection. No-emit/lint/build and14 targeted scanner/detection/filesystem tests passed,0fail/skip. Real scans were limited to controlled synthetic fixtures; actual ignored secrets were not collected. Final machine-output suite will retain all scenarios.

## 3.1 actual evidence - 2026-12-27

Added apply:true operation bound into typed human approval preview; default remains proposal-only. Source-version/expiry/replay gate runs before diff generation and any file effect; direct missing-channel callers fail closed. JSX replacements are exact AST node-range checked and syntax validated without evaluation. Approved existing-file writes use bounded canonical reads, junction/hard-link rejection, revalidation and same-directory atomic replacement; result is schema-validated before writing. Human prompt explicitly warns when source modification is requested. No-emit/lint/build and7 scoped approval/proposal/write tests pass,0fail/skip. Initial6-pass/1-fail Windows file-symlink fixture EPERM was corrected to supported directory junction plus hard-link tests and audited. External uncooperative filesystem races are not claimed OS-level compare-and-swap safe; final docs retain that limit.

## 3.2 actual evidence - 2026-12-27

Native ToolLoopAgent isStepCount(15), user-approval setting and cumulative budgets preserved; read-only calls autonomous. Actual MCP/model/IPC integration11 tests passed including deny-native, deny-server and both-approve JSX application, direct-no-IPC denial and headless human CLI denial. Added operator review-patch CLI with fresh audit, human approval before mutating invocation and separate server source-version-bound approval. Updated misleading no-write error/prompt text. After a real failing BOM test (verification/bom-before.log), fixed UTF8 BOM preservation in source versions/writes, retained CRLF, canonicalized concurrent-write mutex;12 focused agent/approval/writer regressions pass after fix,0fail/skip. No-emit/lint/build pass. Unused CLI destructure lint failure and real BOM regression are audited; final full suite remains4.1 acceptance. No actual user's project was patched; approved effects in tests are isolated synthetic fixtures.

## 4.1 actual evidence - 2026-12-27

Independent clean npm ci, both strict typechecks, ESLint, build and final explicit-TAP suite passed:44 tests,0fail/cancel/skip/todo (105326.5687ms). npm audit exit0 with0 known advisories. Exact commands and raw archived logs, parsed summary,53 source/config/test hashes and final source/docs/history/scope review are retained under verification/final. Final docs cover architecture, MCP/env/demo and dual human consent; actual failure audit includes ENOSPC, Windows fixture EPERM, CLI lint, BOM loss/fix and corrected JSON example. No runtime sources changed after final suite. All WBS leaf commits through3.2 are HW5-only; final staged paths/whitespace pass. No live provider, full manual WCAG or Lighthouse result claimed; service-only Lighthouse is inapplicable. Unrelated dirty work preserved.

## Follow-up scope requested 2026-12-27

Historical tasks 0.1-4.1 and their evidence remain complete. This follow-up explicitly authorizes an additive repository-root AGENTS.md HW5 section and a controlled Lighthouse demonstration, not changes to other homework implementations.

### 5.1 Renew contracts and repository operating guidance
- Dependencies: 4.1.
- Acceptance: verify the three typed tools, hints/output/count/masking/cleanup, approval and source-apply contracts; append scoped HW5 root AGENTS guidance without changing existing instructions; review safe env/setup. Preserve unrelated work.
- Tests: strict typecheck, lint, build and full current integration/browser/agent suite with fresh logs; review root-document diff and staged scope.
- Status: Done.

### 5.2 Controlled fixture and measured review package
- Dependencies: 5.1.
- Acceptance: use a separate copy of the existing intentionally inaccessible demo; preserve original and existing QA target. Reuse compatible HW2 loopback fixture/Lighthouse patterns. Obtain actual mobile/desktop baseline reports and real MCP findings. Prepare a source-hash-bound exact review diff; do not invoke propose_a11y_patch or apply that reviewed fixture edit before explicit human approval.
- Tests: loopback GET-only harness, valid modern MCP structured output/counts, no source change during measurement, report directories cannot overwrite prior evidence, actual Lighthouse defaults/desktop preset; retain raw reports with tool/config/URL/time/hash. MCP service itself remains Lighthouse-inapplicable.
- Status: Done.

### 5.3 Human-approved fixture fix and after measurements
- Dependencies: 5.2 and explicit user approval of the exact fixture change/invocation/application.
- Acceptance: fresh MCP finding confirms reviewed issue; record human scope and manifest/source hashes; native/operator consent before invocation plus independent source-bound execution gate. Apply only the approved fixture HTML through the actual MCP tool; preserve controls and other demos. Obtain actual after mobile/desktop reports targeting 100/100/100/100; report any limitation honestly.
- Tests: exact approved diff/content, actual applied:true report and current approval binding, zero verified after violations (retaining incompletes), responsive/keyboard/focus/console regression plus full suite; all reports retained without overwrite.
- Status: Done.

### 6.1 Final requirement, failure and evidence review
- Dependencies: 5.3.
- Acceptance: current README/env/WBS/AI_Failure_Audit cover actual follow-up results, root guidance, MCP compatibility, detection/masking/cleanup/approval/security and Lighthouse fixture-only scope. Verify incremental commits and authorized paths; no fabricated metrics, ignored secrets or provider execution.
- Tests: final typecheck/lint/build/integration suite; source/report hashes and readable documentation links; actual Git history/diff/scope checks. Retain older evidence as historical, not relabeled current.
- Status: Done.

## 5.1 actual evidence - 2026-12-27

Fresh strict main/core typechecks, ESLint, build and full44-test unit/integration/real Chromium/MCP/IPC/native-agent suite pass,0fail/cancel/skip/todo. npm audit reports0 known advisories. Typed structured outputs/counts, masked synthetic credentials, read-only unchanged files/index, browser cleanup, direct bypass denial, both consent stages and actual approved fixture source application are covered. Logs/commands/raw archive: verification/followup-2026-12-27/task-5-1. Root AGENTS.md existing bytes remain an exact prefix; only scoped HW5 guidance added. Safe env/config reviewed; no actual secret file inspected. Current request explicitly authorizes the root document update.

## 5.2 actual evidence - 2026-12-27

Added a separate copy of the intentional bad demo and reused compatible HW2 static loopback/Lighthouse patterns. Exact Host/GET/path/CSP/robots guards and report no-overwrite tests pass. Pinned owning dev Lighthouse13.9.1; fresh strict typecheck/lint/build,8 focused tests and full46 tests pass,0fail/cancel/skip/todo; npm audit0 known advisories. Logs: verification/followup-2026-12-27/task-5-2 and task-5-2-full. Actual mobile/desktop baseline each100/84/100/91 with full lossless JSON/HTML, URL/time/config/browser/commands/hashes and text+structured MCP output at verification/lighthouse-2026-12-27/before. MCP reports2 finding occurrences for one unnamed button plus size review, no hidden source modifications. External exact one-file review diff/manifest prepared; session user explicitly approved this exact fixture patch and MCP application after the request. Production mutation has not executed in this task; 5.3 will bind that real approval and perform fresh audit/application/after runs. Evidence byte attributes preserve files without disabling whitespace checks.

## 5.3 actual evidence - 2026-12-27

Actual session-user approval of exact one-file review was recorded and independently bound at invocation and server IPC execution after a fresh matching MCP audit. Real tool returned approved:true/applied:true; resulting source equals reviewed SHA256e9061172a255b804beed1370a003e4a4552321fccd33f9983348bbc59782c079. Other demos byte-unchanged. Mobile and desktop after Lighthouse13.9.1 scores100/100/100/100; raw lossless reports/commands/config/times/source and receipts/hashes are under verification/lighthouse-2026-12-27. After MCP0 verified violations retains1 contrast incomplete; actual rendered-color follow-up passes conservative text/focus thresholds, screenshots inspected. Added 320/768/1440px keyboard/control/metadata/console regression. Post-change strict typecheck/lint/build/full47 tests all pass,0fail/cancel/skip/todo; npm audit0 known advisories. Actual logs: verification/followup-2026-12-27/task-5-3. No full WCAG, dynamic-app, live provider or terminal-human claim.

## 6.1 actual evidence - 2026-12-27

Final independent owning-lockfile npm ci (--ignore-scripts, C-drive store) and main/core strict typechecks, ESLint, build, full47-test TAP integration/unit/real Chromium/MCP/IPC/native-agent suite and npm audit all exit0.47pass,0fail/cancel/skip/todo,115039.5785ms;0 known advisories. Exact current commands/logs/captured-byte archives/summary, supplementary actual masked scanner response with text/structuredContent parity,64 tested source/config/fixture hashes and full review are under verification/followup-2026-12-27/task-6-1. Verified54 local documentation links/JSON examples, real fixture consent/application, report gzip raw hashes and immutable artifact inventory, safe env names, modern SDK/15-step/hints, additive root-guidance prefix and unchanged unrelated tracked-diff hash. Consolidated README and AI audit distinguish actual failures from deliberate bad fixtures and synthetic from actual user consent. Before mobile/desktop100/84/100/91; after both100/100/100/100, MCP0 confirmed plus retained contrast incomplete. Lighthouse applies only to the controlled fixture, not the MCP service. No runtime sources changed after final tested source commit e3db745. All remaining WBS tasks complete; external model/full human WCAG/dynamic-app limits remain explicit.
