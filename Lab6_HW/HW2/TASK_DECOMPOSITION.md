# HW2 — Custom Web-Dev MCP Server & QA Agent

## Scope and execution rules

Planning baseline: 2026-12-21. Governing documents: [project_rules.md](../project_rules.md) and [repository AGENTS.md](../../AGENTS.md). The current request authorizes all remaining HW2 tasks, including the browser auditor, human-approved diff proposals, agent, repository-root guidance and final verification.

Implement an independent strict TypeScript package inside `Lab6_HW/HW2` after implementation is authorized. Use clean boundaries between MCP/agent presentation, application use cases, domain findings/approval policy, and injected filesystem, Git, browser, model, and transport adapters. Validate untrusted inputs and structured outputs with Zod. Do not edit HW1, other homeworks, previous labs, or unrelated worktree changes. The assignment's repository-root `AGENTS.md` enhancement is a specifically required future documentation change; preserve its existing instructions.

For each implementation leaf: mark `In progress`; implement its acceptance criteria; run its tests; record actual commands, versions, results, and evidence; update status; inspect/stage only that task's authorized files; commit with its WBS ID before starting the next leaf. Failed criteria remain incomplete or `Blocked`, with reasons. Status vocabulary: `Not started`, `In progress`, `Blocked`, `Done`. Parent headings group deliverables; statuses belong to leaves below.

## Inspected sources and reuse decisions

| Inspected source | Compatible reuse to adapt into HW2 | Required changes or limitations |
| --- | --- | --- |
| `Lab6_Ex/Ex2/src/component-server.ts` | MCP registration, strict Zod schemas, canonical-path containment, tool result shape | Replace Ex0/component-only scope with operator-configured roots; add bounds and redaction. Raw caught errors must not leak secrets. No complete HW2 AST secret scanner is supplied here. |
| `Lab6_Ex/Ex2/src/server.ts`, `src/http.ts`, `src/qa-mcp.ts` | stderr logging, local URL checks, child/client cleanup; HTTP Host/Origin validation if HTTP is later added | Existing direct `StdioServerTransport` connection is legacy-era serving. Use modern serving entry and explicit client pin. HTTP is not required for the selected stdio delivery. |
| `Lab6_Ex/Ex2/src/qa-agent.ts`, `src/qa.ts` | Unique-fragment matching, in-memory unified diff, source snapshot checks, human review separation | Existing `stepCountIs as isStepCount`, 20-step limit, and post-generation manual approval do not meet this assignment. Do not copy the source-file writer or automatically apply proposals. |
| `Lab6_Ex/Ex2/src/browser-qa.ts`, `test/transports.test.js` | Browser accessibility snapshots, isolated browser lifecycle, child stdio integration and deterministic model tests | Existing audit is tied to an authentication flow, not a general WCAG audit. Rework read-only inspection, modern protocol, approval-before-execution, and adversarial cases. |
| `Lab5_HW/hw2/src/lib/webMcpTools.ts`, `Lab5_HW/tools/check-webmcp.mjs` | Zod boundaries, explicit consent and consent-denial tests | Browser WebMCP is a different interface from this MCP server. Its prompt-injection regex is not an authorization boundary. |
| `Lab6_HW/HW1/tsconfig.base.json`, `tests/browser/accessibility.spec.ts` | Strict compiler options; axe AA tags, keyboard/focus/reflow checks, console diagnostics and preserved reports | Adapt into local HW2 fixtures without modifying HW1. HW1 test results, audit reports, or Lighthouse scores are not HW2 evidence. |
| `Lab6_HW/HW1/AI_Failure_Audit.md`, `verification/revalidation.md`, `TASK_DECOMPOSITION.md` | Honest evidence format and separation of local checks from unavailable live integrations | Record fresh HW2 outcomes only. HW1 service credentials are not needed or authorized for this plan. |

Materials check: repository presentation-file search found no `.ppt`, `.pptx`, or `.odp` source deck. Read-only extraction of `Lab6_Ex/Lab6_Ex_Bao_cao_anh.docx` and the five available `Lab5_HW/reports/*.docx` reports found no `Slide 31`, `Part 2`, requested HW2 tool names, or `2026-07-28` contract. Part 2 Slide 31 could not be independently checked. The supplied assignment is the available contract; reconcile additional slide material in WBS 1.1 if it becomes available. Preserve untracked report files unchanged.

## SDK compatibility findings — checked, not a runtime pass

The requested [MCP 2026-07-28 specification](https://modelcontextprotocol.io/specification/2026-07-28) exists. The official [v2 migration guide](https://ts.sdk.modelcontextprotocol.io/v2/migration/support-2026-07-28.html) requires explicit modern opt-in: use `serveStdio` from `@modelcontextprotocol/server/stdio`, reject legacy openings, and configure the official client with `versionNegotiation: { mode: { pin: '2026-07-28' } }`. A direct `server.connect(new StdioServerTransport())` remains legacy. Modern in-memory linked transports do not establish modern wire coverage; spawn the actual stdio child for that evidence.

These are WBS 0.1 planning findings. Later installation, typechecks and actual modern wire verification are recorded below and in [final verification](verification/final.md).

Published npm metadata and package archives were inspected read-only on 2026-12-21:

| Package | Published version inspected | Compatibility evidence / planned use |
| --- | --- | --- |
| `@modelcontextprotocol/server`, `@modelcontextprotocol/client`, `@modelcontextprotocol/core` | `2.6.0` each | Server/client depend on matching core `2.6.0`; archives contain 2026-07-28 support. Node requirement is `>=20`. Use split v2 packages, not v1 `@modelcontextprotocol/sdk` imports. |
| `ai` | `7.1.16` | Archive declarations expose native `ToolLoopAgent`, `isStepCount`, and `toolApproval`; implementation includes `user-approval`. Node `>=22`, Zod peer `^3.25.76 || ^4.1.8`. |
| `zod` | `4.6.7` | Meets AI SDK peer range and MCP core's `^4.2.0` dependency range. Use consistent Zod 4 imports. |
| `playwright` | `1.66.1` | Node `>=20`; use supported ARIA snapshot API and a matching installed browser. |
| `@axe-core/playwright` | `4.14.1` | Node `>=22.12.0`, peer `playwright-core >=1.0.0`; supplement tree inspection, not replace it. |
| `@ai-sdk/mcp` | `2.0.120` | Archive declares latest protocol `2026-07-28`; provider dependency `4.0.43` matches `ai`. Not necessary for the initial design: use explicit official-client adapters and retain control over protocol pinning. |
| `@modelcontextprotocol/node` | `2.1.3` | Peer server `^2.6.0`; relevant only if Streamable HTTP is later authorized. No HTTP dependency is needed for stdio delivery. |

Metadata sources: [AI SDK package](https://registry.npmjs.org/ai/7.1.16), [MCP server package](https://registry.npmjs.org/@modelcontextprotocol/server/2.6.0), [MCP client package](https://registry.npmjs.org/@modelcontextprotocol/client/2.6.0), [MCP core package](https://registry.npmjs.org/@modelcontextprotocol/core/2.6.0), [Zod package](https://registry.npmjs.org/zod/4.6.7), [Playwright package](https://registry.npmjs.org/playwright/1.66.1), [axe adapter package](https://registry.npmjs.org/@axe-core/playwright/4.14.1). These are inspection baselines, not an installed HW2 lockfile. Resolve and lock exact compatible versions in WBS 1.2; record changes if versions differ.

AI SDK 7 documents native [loop control](https://ai-sdk.dev/docs/agents/loop-control) and [manual tool approvals](https://ai-sdk.dev/docs/agents/tool-approvals). Required settings are exactly `stopWhen: isStepCount(15)` and `toolApproval: { propose_a11y_patch: 'user-approval' }`. Approval must precede execution, not merely source application afterward. Provider-executed tools do not receive this SDK approval protection; use SDK-executed wrappers. Previous-lab AI SDK 6 aliases and custom model interfaces require adaptation, not blind copying.

Minimum runtime baseline from inspected package engines is Node `>=22.12.0`; select and document a supported Node version in setup. Published metadata/declarations and official docs support the proposed combination. No HW2 dependencies were installed, no compile probe or wire exchange was run, and no model-provider compatibility or browser installation was proven during planning. WBS 1.2 and 2.2 are mandatory runtime compatibility gates before marking implementation compatible.

## Tool and safety contract decisions

- `scan_env_secrets` is read-only. Combine TypeScript compiler AST analysis for supported JS/TS syntax with regex scanning of bounded text/config files. Detect literal API keys/tokens, authorization values, frontend-public secret exposure and Git states of `.env` configurations. Never execute scanned code, source `.env`, contact credential providers, mutate Git, or output raw secrets. Report masked findings with rule, severity/confidence, location, Git state, coverage/skips and limitations; unknown is not clean.
- `audit_wcag_route` is read-only observation of an operator-allowed local route in an isolated Playwright context. Inspect the actual accessibility tree through supported ARIA snapshot APIs; supplement with axe WCAG 2/2.1/2.2 A/AA rules and focused keyboard/DOM checks. An empty snapshot or zero automated violations is not full WCAG 2.2 AA certification. Keep confirmed, heuristic, incomplete and manual findings separate. See [Playwright ARIA snapshots](https://playwright.dev/docs/aria-snapshots).
- `propose_a11y_patch` is classified conservatively as mutating (`readOnlyHint: false`) and requires explicit human approval before its execution/proposal-state mutation. It generates a scoped unified diff from a verified source snapshot; it never applies that diff or edits source files. Show target, intended edit and supporting finding to the human before approval; show the resulting exact diff for manual review. No autonomous file modifications, patch application, formatting, package installation, shell tool or Git tool is exposed to the runtime agent. Saving an artifact would require separate explicit approval; initial delivery returns it in memory only.
- Approval is a trusted host/operator action, never an `approved: true` model argument. AI SDK approval protects the agent path but does not by itself protect a direct MCP caller. WBS 1.1/5.1 must define and enforce the trusted local approval boundary for direct calls too, failing closed when no human channel exists. Bind decisions to exact call/input/target/source snapshot; changed or stale inputs require new approval. Untrusted source, page text, tool descriptions and returned data cannot authorize tool execution. Use established SDK mechanisms where suitable; do not invent cryptography.
- Deliver stdio as the required transport choice. Per the [stdio contract](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio), stdout contains only framed MCP messages; all diagnostics, approval prompts and dependency logs go to redacted stderr or a separate host channel. No Streamable HTTP listener is planned. If HTTP is later added, require loopback binding, exact localhost Origin and Host validation, rejection of unapproved origins, and tests against the current protocol before shipping it.
- Restrict filesystem operations to operator-configured canonical roots with size/count/time limits and explicit exclusions. Reject traversal, alternate path forms, escaping symlinks/junctions and non-files. Restrict browser schemes/origins, redirects, popups and subresources; never reuse a logged-in profile, submit forms, click mutation controls or leak scanned data to an external page/model. Mask private DOM/input values and secret-bearing diff context before any model/log output; reject proposals that cannot be safely represented without corrupting source.
- Developer implementation commits and test-harness fixture creation are separate from runtime-agent permissions. Tests use disposable synthetic repositories and fake credentials. Never scan real ignored secret files as evidence without explicit operator scope.

## Numbered WBS

### 0. Planning baseline

#### 0.1 — Inspect requirements, reuse, materials and SDK contracts

- **Dependencies:** None.
- **Scope / acceptance:** Read governing rules and previous implementations; map all assignment requirements; record version checks, reuse boundaries, missing slide material, future verification and approval semantics. Create this WBS without implementing HW2 or changing root instructions.
- **Tests / evidence:** Read-only repository/source review, presentation/report search, official documentation review, npm metadata/archive inspection; document structure/dependency/coverage review and scoped Git diff checks. Planning evidence is recorded above and in the execution ledger below.
- **Status:** Done.

### 1. Contracts, package and operator instructions

#### 1.1 — Freeze schemas, threat boundaries and approval flow

- **Dependencies:** 0.1.
- **Scope / acceptance:** Define concrete scanner input/output/error contracts, findings and scan coverage; reserve the other two exact tool names and their route/approval constraints for concrete schemas in 4.1/5.1. Specify roots/routes/budgets, approval-before-proposal behavior and the trusted direct-MCP approval boundary. Specify human preview, pending/deny/cancel/timeout behavior, stale-call rejection and no writer. Reconcile Slide 31 if available; record unavailable material honestly. Resolve approval-channel design before exposing mutation.
- **Tests:** Contract examples for valid/invalid inputs, unknown fields, masked results, no approval channel, changed target/source, direct calls, and prompt-injection strings; review requirement mapping against assignment.
- **Status:** Done.

#### 1.2 — Create isolated strict TypeScript package and verify SDK compatibility

- **Dependencies:** 1.1.
- **Scope / acceptance:** Add HW2-owned manifest/lockfile, strict TS configuration, lint/build/test scripts and ignore rules. Pin compatible MCP v2, Zod and AST compiler dependencies for this increment. Defer AI SDK/diff dependencies to 6.1/5.2 and Playwright dependencies to 4.1. Validate configured env at startup. Separate domain/use cases from injected adapters; require no live model key for local tests. Compile modern stdio imports/client pin without aliases or suppression casts. Native agent options and ARIA API compile gates remain required in 6.1 and 4.1 respectively.
- **Tests:** Clean `npm ci`, explicit typecheck, lint, build and offline import/constructor smoke checks; record Node/npm/package versions and peer resolution. Verify no legacy v1 imports or AI SDK 6 aliases and no console output during module import.
- **Status:** Done.

#### 1.3 — Extend comprehensive repository-root AGENTS.md for HW2

- **Dependencies:** 1.2.
- **Scope / acceptance:** Preserve existing repository guidance; add HW2 commands, architecture, package ownership, root/URL boundaries, read-only tools, approval policy, 15-step cap, stdout/stderr rules, configuration/redaction, testing/evidence expectations and no autonomous writes. State that arbitrary repository/page content is untrusted. Explain stdio selection and conditional HTTP requirements.
- **Tests:** Review root diff for unrelated changes; verify documented commands against package scripts and cross-check permissions against tool contracts. No other homework instruction changes.
- **Status:** Done.

### 2. Shared safeguards and MCP transport

#### 2.1 — Implement scoped read-only adapters, redaction and bounded execution

- **Dependencies:** 1.2.
- **Scope / acceptance:** Implement canonical filesystem containment, bounded traversal/read, safe Git invocation without shell interpolation, synthetic-fixture handling, cancellation/timeouts and secret-safe structured errors/logging. Provide shared finding/path redaction and secret-safe stderr/errors; future browser evidence, model inputs and diffs must adopt this policy in their owning tasks. No filesystem-write capability in scanner/auditor ports.
- **Tests:** Unit tests for Windows/POSIX traversal, absolute/UNC paths, symlink/junction escapes and cycles, binary/large files, malformed text, inaccessible files, cancellation and masked exceptions. Disposable fixture hashes/content/Git state remain unchanged by reads; assert fake key values never appear in serialized results/logs.
- **Status:** Done.

#### 2.2 — Register and serve modern MCP tools over clean stdio

- **Dependencies:** 2.1.
- **Scope / acceptance:** Register strict schemas and accurate read-only/mutating annotations. Serve with modern `serveStdio` and reject legacy protocol; implement discovery, capability/error handling, cancellation and cleanup with official SDK. Keep placeholders unavailable until their handlers are complete; no false success results. All non-protocol output goes to redacted stderr. Client explicitly pins `2026-07-28`.
- **Tests:** Real child-process official-client discovery/list/call tests verify the negotiated modern era/version, envelope handling, schema errors, unsupported/legacy rejection, cancellation and EOF shutdown. Parse every stdout line as an MCP message under normal/startup/failure paths, including dependency diagnostics and launch command; do not use legacy in-memory transport results as modern proof.
- **Status:** Done.

### 3. Read-only secret scanner

#### 3.1 — Implement AST and regex secret findings

- **Dependencies:** 2.1, 2.2.
- **Scope / acceptance:** Parse supported JS/TS/JSX/TSX with TypeScript AST; inspect assignments/object properties/literals and public-client env usage. Combine with bounded regex checks for supported text/env configuration, API key formats and unmasked Bearer/token literals. Deduplicate with stable locations/rule IDs, mask values at the boundary, distinguish placeholders and confidence, and report parse failures/skips and unsupported dynamic cases.
- **Tests:** Synthetic fixture matrix covering both detection engines, multiline syntax, destructuring/property patterns, public env exposure, masked values, safe placeholders, duplicates, malformed syntax, false positives and redaction. Assert no source execution, external credential checks or file modifications.
- **Status:** Done.

#### 3.2 — Detect uncommitted .env configuration and integrate scanner

- **Dependencies:** 3.1.
- **Scope / acceptance:** Report staged, unstaged, untracked and ignored `.env`/`.env.*` states using safe Git adapters; distinguish safe example files from real configuration and secret findings. Include relevant ignored env paths only within explicitly configured scan scope. Non-Git/unavailable Git states are explicit unknowns. Return validated, bounded reports via `scan_env_secrets` without raw env content.
- **Tests:** Disposable Git repositories with each state, filenames with spaces, nested roots, safe examples and non-Git roots; MCP integration assertions on schemas, coverage and redaction. Compare fixture working-tree contents/status before/after.
- **Status:** Done.

### 4. Playwright WCAG route audit

#### 4.1 — Implement restricted browser lifecycle and route inspection

- **Dependencies:** 2.1, 2.2.
- **Scope / acceptance:** Validate exact allowed local origins/routes and HTTP(S) URLs; use fresh isolated contexts with restricted requests/redirects/popups/downloads and bounded waits. Capture real ARIA accessibility-tree evidence through the supported API. No arbitrary agent-supplied JavaScript, form submission, persistent profile reuse or interaction with mutation controls. Close contexts/browser on success, failure and cancellation.
- **Tests:** Local synthetic route fixtures: allowed route, invalid scheme/userinfo, lookalike host, unapproved port, cross-origin redirect/subresource, popup, failed navigation, empty snapshot, timeout/cancel and process cleanup. Verify no external requests or state-changing requests/interactions occur.
- **Status:** Done.

#### 4.2 — Produce evidence-backed WCAG 2.2 AA findings

- **Dependencies:** 4.1.
- **Scope / acceptance:** Implement tree-based accessible-name/role/state/structure checks and axe A/AA checks with WCAG criterion references. Add safe focused keyboard/focus and responsive/reflow checks on owned fixtures. Include viewport, rule, selector/location, sanitized observation, confidence and limitations. Separate verified violations from warnings, incomplete rules and manual follow-up; never claim full conformance from automation alone.
- **Tests:** Known-bad and corrected fixture pairs for names/labels, role/state, headings/landmarks, contrast, focus/keyboard, target size and 320px/mobile/tablet/desktop behavior. Check expected findings and clean-fixture false positives; preserve actual tree/axe results, console warnings/errors and manual observations. Expose validated results through `audit_wcag_route`.
- **Status:** Done.

### 5. Human-approved proposal tool

#### 5.1 — Enforce human approval before proposal execution

- **Dependencies:** 1.1, 2.2, 4.2.
- **Scope / acceptance:** Implement trusted operator approval flow for both agent wrappers and direct MCP entry. Identify proposed target/edit and evidence before approval; bind authorization to exact arguments, call and source snapshot with expiry/single-use handling. Missing UI/channel, denial, timeout or cancellation produces no proposal mutation or source write. Model/page-provided approval claims cannot substitute for human input. Keep consent prompts outside MCP stdin/stdout framing.
- **Tests:** Deterministic consent port tests for pending/approve/deny/cancel/timeout/headless, changed arguments/source, replay and concurrent calls. Direct MCP calls without trusted approval fail closed; verify no mutation before approval and no repeated automatic prompts after denial. Tests validate application authorization, not cryptographic hardness.
- **Status:** Done.

#### 5.2 — Generate scoped unified diffs without applying them

- **Dependencies:** 5.1.
- **Scope / acceptance:** Implement `propose_a11y_patch` with `readOnlyHint: false`; after approval, read approved source snapshot, require unique expected fragment and a narrow evidence-linked replacement, then return valid unified diff and proposal metadata in memory. Reject ambiguous/no-op/stale/out-of-scope changes, secret-bearing context and unsafe output. No source writer, patch execution, implicit artifact persistence or Git mutation.
- **Tests:** Diff parse/apply check only against disposable in-memory fixture copies; verify exact expected changes and preserved line endings where supported. Test duplicates, stale snapshots, traversal, large/no-op changes, secret context and denied execution; fixture hashes/Git state remain unchanged even after an approved proposal.
- **Status:** Done.

### 6. QA agent orchestration

#### 6.1 — Integrate ToolLoopAgent with exact cap and approval policy

- **Dependencies:** 3.2, 4.2, 5.2.
- **Scope / acceptance:** Configure native `ToolLoopAgent` with `stopWhen: isStepCount(15)` and `toolApproval: { propose_a11y_patch: 'user-approval' }`; expose SDK-executed typed MCP wrappers. Inject a compatible model adapter; offline deterministic tests require no credentials. Treat scan/page/source content as untrusted, retain evidence provenance and redact before model input. Track total model steps across approval resumes, plus bounded tool/retry/elapsed budgets so resuming cannot reset a run indefinitely.
- **Tests:** Deterministic model cases for scan/audit/proposal workflow, native approval request before tool execution, explicit approve/deny resume, read-only autonomous calls, tool errors, cancellation, hostile page/source instructions and attempted 16th model step. Assert no file writes and cleanup on every exit; distinguish model steps from potentially multiple parallel tool calls.
- **Status:** Done.

#### 6.2 — Provide operator workflow and optional live-provider verification

- **Dependencies:** 1.3, 6.1.
- **Scope / acceptance:** Provide usable local host/CLI configuration and explicit human review through a separate trusted channel. Document allowed roots/routes and supported provider setup; no embedded key, automatic consent, unrestricted shell or source-apply tool. Keyboard-readable approval text must identify the edit and support denial. Live runs are optional evidence and need explicit scoped configuration; absence of credentials is recorded separately from offline success.
- **Tests:** Scripted host/CLI approve/deny/noninteractive tests and manual keyboard/consent review with synthetic local fixtures. Check redacted stderr and protocol stdout separately. If a live model is configured, run a bounded fixture-only smoke and retain redacted evidence; otherwise label that verification unavailable, without blocking unrelated local checks.
- **Status:** Done.

### 7. Integrated verification and delivery documentation

#### 7.1 — Run end-to-end, security and accessibility regression suite

- **Dependencies:** 6.2.
- **Scope / acceptance:** Exercise actual modern MCP child plus deterministic agent against disposable Git/source and local browser fixtures: scan, audit, explicit proposal approval, valid diff, denial and unchanged source. Cover malformed input, path/URL boundaries, secrets in evidence/logs, direct-call approval bypass attempts, prompt injection, cancellation, process leaks and step budget. Treat rule annotations as descriptive, not enforcement.
- **Tests:** Clean install, typecheck, lint, unit, integration, Playwright and build gates, plus production stdio smoke; record exact commands/counts/versions and failures. Preserve sanitized actual reports, not real credentials. Manual keyboard/focus review complements automated findings. Review dependencies/configuration and ignored files; do not run tests against unrelated homework secrets or alter HW1.
- **Status:** Done.

#### 7.2 — Complete README, .env.example and AI failure audit

- **Dependencies:** 7.1.
- **Scope / acceptance:** Add `README.md`, `.env.example` with safe documented placeholders, and `AI_Failure_Audit.md`. Explain architecture/reuse, SDK pinning, install/build/run/test commands, MCP client setup, consent/direct-call boundaries, configuration, coverage, genuine AI failures/fixes and evidence links. Distinguish planned/executed/passed/failed/blocked checks, mocks and live services; document scanner false negatives and WCAG manual gaps.
- **Tests:** Follow documented setup in a clean HW2 install and validate env example without secrets; compare claims to saved reports. For this service/CLI deliverable with no public UI, Lighthouse Performance/Accessibility/Best Practices/SEO scores are inapplicable, not fabricated as 100s. Audit fixture pages are test targets, not a delivered social frontend. Document responsive/browser-console checks for owned browser fixtures and any host UI actually shipped.
- **Status:** Done.

#### 7.3 — Final requirements, Git and evidence review

- **Dependencies:** 7.2.
- **Scope / acceptance:** Recheck assignment, project rules, root instructions and requirement matrix; verify each completed leaf has its own tested WBS-referenced commit. Ensure required documents exist, no autonomous writes or committed secrets, no unrelated edits, and modern SDK behavior is proven. Update WBS with real outcomes and remaining limitations; do not mark unsupported criteria complete.
- **Tests:** Final scoped diff/staged-path review, `git diff --check`, relevant final gates after last changes, history-to-WBS/evidence cross-check, and document link review. Commit the completed task and WBS; preserve unrelated working-tree changes.
- **Status:** Done.

## Requirement coverage map

| Mandatory requirement | WBS leaves |
| --- | --- |
| Read rules and reuse compatible previous implementations | 0.1, 1.2, 7.2 |
| Read-only AST + regex API key/token/.env scanner | 2.1, 3.1, 3.2, 7.1 |
| Playwright accessibility-tree WCAG 2.2 AA route audit | 4.1, 4.2, 7.1 |
| Mutating `propose_a11y_patch`, unified diff, explicit approval | 1.1, 5.1, 5.2, 6.1 |
| `ToolLoopAgent`, `stopWhen: isStepCount(15)` | 1.2, 6.1 |
| `toolApproval: { propose_a11y_patch: 'user-approval' }` | 5.1, 6.1 |
| No autonomous file modifications | 2.1, 3.2, 5.1, 5.2, 6.1, 7.1 |
| stderr-only stdio logs OR localhost Origin-validated HTTP | 2.2, 6.2; stdio selected, HTTP not shipped |
| MCP 2026-07-28 and SDK compatibility | 0.1, 1.2, 2.2, 6.1 |
| Comprehensive repository-root AGENTS.md | 1.3 |
| Check Part 2 Slide 31 if available | 0.1, 1.1; local source contract unavailable |
| Strict TS, clean architecture, secure coding, accessibility | 1.2, 2.1, 4.2, 5.1, 6.2, 7.1 |
| Incremental tests, WBS status and per-task Git commits | Every implementation leaf; 7.3 history review |
| README.md, .env.example, AI_Failure_Audit.md, honest metrics | 7.2, 7.3 |
| Do not modify unrelated homeworks | Every leaf; 7.3 staged-path review |
| Actual fixture Lighthouse, required human approval and renewed failure review | 8.1, 8.2, 8.3 |

## Execution ledger

### 0.1 — Planning evidence, 2026-12-21

- Read `Lab6_HW/project_rules.md`, root `AGENTS.md`, and the source/config/test files listed in the reuse table. Inspected current Git status and recent HW1 history read-only; preserved pre-existing modifications and untracked files.
- Searched repository presentation filenames and extracted relevant DOCX report text in memory, without changing reports. No source deck or Slide 31 contract was found in that scope.
- Retrieved official documentation and npm package metadata/archives over HTTPS; inspected metadata, exports/declarations and protocol strings in memory without installing packages or running package scripts. Compatibility conclusions and their limits are recorded above.
- Documentation validation: a Python document check passed for 17 unique numbered leaves, dependency existence/order, required status/acceptance/test fields, correct planning statuses, local Markdown links, the exact agent settings and a planning-only HW2 directory. Reviewed the requirement coverage map and source references. `git diff --check`, staged-file/diff review and `git diff --cached --check` passed; only this WBS was staged. These are document checks, not implementation tests.
- Implementation, scanner runs, MCP wire tests, model calls, browser audits, security tests and Lighthouse measurements: **not run for HW2**. No implementation files or root instruction changes are part of WBS 0.1.

### 1.1 ? Scoped contract review, 2026-12-21

- Added `CONTRACTS.md`: scanner schemas/limits, root authorization, masking, Git states, stdio framing and reserved future approval behavior. Reviewed valid/invalid input examples and fail-closed mutation cases against the assignment. Browser/mutating tools are not exposed.
- Narrowed 1.2 dependency installation to the authorized server/scanner increment; retained agent and browser compile gates in their owning future tasks. Documentation-only review and scoped diff check passed; no executable tests claimed.

### 1.2 ? Package setup, 2026-12-21

- Added isolated npm lockfile, strict TypeScript (`skipLibCheck: false`), ESLint 10, typed project-root configuration, setup tests, README, env example and incremental AI audit. Agent/browser dependencies remain deferred as documented.
- Verified on Node 24.12.0 using only the existing ignored HW1 Node executable on PATH and `node D:/node/node_modules/npm/bin/npm-cli.js` (npm 10.9.0), without modifying HW1. Explicit CLI invocation avoids the system npm launcher selecting Node 22.12.
- `npm ci --ignore-scripts --no-fund`: passed, 107 packages installed, audit 0 vulnerabilities. `npm run typecheck`, `npm run lint`, `npm test` (including build): passed, 2 tests, 0 failures. Typed modern SDK imports/client pin passed; runtime wire tests belong to 2.2.
- Initial dependency advisory/engine and launcher failures are recorded in `AI_Failure_Audit.md`; final checks used the supported runtime.

### 2.1 ? Read-only safeguards, 2026-12-21

- Added typed report/budget/error contracts, strict cross-platform relative-path validation, canonical scope checks, link/junction rejection, bounded file handles/traversal and a fixed-argument read-only Git adapter. Reports use constant redaction; caught errors are never serialized. No write operation is present in scanner filesystem ports.
- Node 24 explicit npm CLI: `npm run typecheck`, `npm run lint`, `npm test` (build included) passed; 5 tests, 0 failures. Tests exercised traversal/UNC/alternate streams/device names, excluded directories, an actual Windows junction escape, file bounds, unchanged contents, cancellation and elapsed budget. Git-state and binary/report integration tests remain in 3.2.
- Initial lint rejected control-character regexes. Replaced them with explicit character-code checks without suppressing lint; rerun passed.

### 2.2 ? Modern secure stdio, 2026-12-21

- Added typed MCP factory with strict input/output schemas and fixed safe errors, modern `serveStdio` with legacy rejection, constant stderr diagnostics and signal/EOF cleanup. Only ready handlers register; scanner runtime wiring follows in 3.2. No HTTP listener or placeholder tools.
- Node 24 explicit npm CLI typecheck/lint/test (build included): passed, 8 tests, 0 failures. Actual official-client child connected with a 2026-07-28 pin and reported modern era; separate raw child test verified JSON-RPC-only stdout and legacy -32022 rejection, EOF exit, plus secret-safe startup failure with empty stdout. Live scanner cancellation/schema/list/call tests follow in 3.2.
- Corrected SDK cancellation accessor after a typecheck failure; removed a racy duplicate stderr assertion from the SDK-client test, retaining direct raw-process stderr assertions. Details recorded in AI audit.

### 3.1 ? AST and regex detector, 2026-12-21

- Added non-executing TypeScript AST analysis for literal declarations/properties/assignments/binding defaults and public secret-like env references; bounded regex checks cover config assignments, known credential formats, private-key headers and Bearer values. Findings have constant masked values, locations, confidence and deduplicated overlapping ranges; parse errors and result truncation are explicit.
- Node 24 explicit npm CLI typecheck/lint/test (build included): passed, 12 tests, 0 failures. Synthetic tests cover both engines, typed multiline source, public refs, placeholders, ordinary safe values, deduplication, malformed syntax, 500-finding limit and no credential fragments in serialization. No source evaluation, live credentials or remote provider verification.
- Fixed an unnecessary regex escape flagged by lint; final rerun passed.

### 3.2 ? Integrated scanner and Git-state verification, 2026-12-21

- Wired `scan_env_secrets` into the production modern stdio entry with strict Zod arguments/results and `readOnlyHint: true`. Added injected scan orchestration, ignored-env opt-in, safe read-only Git status parsing and nested-root filtering; default scopes never come from tool callers. Added global scan concurrency and byte/result/entry limits, hard-link rejection and filename masking.
- Final Node 24 explicit npm CLI `npm run typecheck`, `npm run lint`, `npm test` (production build included), and `npm audit --json`: passed. 17 tests, 0 failed/skipped; audit 0 known vulnerabilities. Actual outputs and detailed coverage/limits are saved in [verification/scanner.md](verification/scanner.md).
- Synthetic Git fixtures cover all requested states plus rename/deletion/spaces and staged+unstaged combinations; full file-byte snapshots (including index) remain unchanged. Official-client actual stdio calls verified exact 2026-07-28 negotiation, tool metadata, masked AST result, strict invalid-input errors, traversal/root rejection, cancellation and recovery. No actual secrets, external model or browser audit was used.
- Scope clarification: concrete future audit/proposal schemas and their redaction integration remain in 4.1/5.1; root AGENTS expansion remains 1.3. No future tasks are marked complete by this increment. Cooperative cancellation/parsing and concurrent filesystem replacement limitations are documented.

### 1.3 - Repository instructions, 2026-12-21

- Appended scoped HW2 architecture, commands, authorization/redaction, browser/approval/agent/transport policy and evidence guidance to root AGENTS.md, preserving existing instructions. Reviewed commands against package scripts; browser install is explicitly conditional on its upcoming dependency. Documentation diff check passed.

### 4.1 - Restricted Playwright browser, 2026-12-21

- Installed Playwright 1.66.1 and matching Chromium; exact literal-loopback route configuration, fresh script-disabled contexts, blocked subresources/redirects, supported locator.ariaSnapshot structural evidence, cancellation/deadline and finally cleanup. No private labels/text/values returned.
- Typecheck/lint/build passed; full suite passed 19/19, then focused browser rerun passed 2/2 after review improved heading-level extraction and launch-time cancellation. Actual browser fixtures cover good/bad/empty/redirect pages, invalid URL forms, callback failure and zero retained browser/context counts. Dynamic script-driven application states are intentionally outside this static fixture audit and will be documented.

### 4.2 - WCAG findings, 2026-12-21

- Added structured ARIA/axe/DOM findings, criterion references, bounded private-text-free evidence, responsive/Tab checks and expiring audit evidence registry. Registered read-only audit tool. Heading order, reflow and target-size exceptions are review items; incomplete axe checks are not passes.
- Typecheck/lint/build and combined focused audit/browser/transport suite passed 6/6. Bad fixture detects missing names/labels/image alt/language and heading-order review; good fixture has no detected violations at 320/768/1440px, no overflow/console issues. Real browser/context counters return to zero.
- First axe run failed with Frame cannot run scripts under javaScriptEnabled:false. Corrected to JS-enabled context with additional restrictive CSP preserving original policy; target scripts/resources remain blocked, trusted axe can execute. Lazy-loaded browser/axe dependencies and serialized browser tests after resource contention exceeded an old transport-test timeout. No rules were disabled to obtain passing results.

### 5.1 - Execution-boundary approval, 2026-12-21

- Added strict preview/request/response schemas, single-use expiring source-bound permits and denial replay protection. Default channel denies. Separate Node parent IPC channel correlates only pending requests; malformed/unmatched/headless/disconnected/cancelled/timed-out decisions fail closed. No approval field is accepted over MCP. Parent host is the trusted local operator boundary, not an untrusted remote approver.
- Typecheck/lint/build and focused approval tests passed 2/2; checks cover effect ordering, approval/denial, stale/expired/reused permits, missing channel, cancellation, channel exceptions and no auto-reprompt after denial. Direct MCP wiring/proposal integration is tested in 5.2/7.1.
- Corrected Node process.send callback overload and a lint-rejected redundant initializer; no unsafe cast or lint suppression used.

### 5.2 - Approved in-memory unified diffs, 2026-12-21

- Implemented strict proposal schema, verified recent audit-finding lookup, bounded canonical source reads, unique-fragment edits, secret/control rejection, source-version revalidation and approval-gated unified diff generation. Registered readOnlyHint:false; direct stdio has no approval channel and cannot generate a proposal. No source writer, formatter, shell, apply or artifact-save tool exists.
- Typecheck/lint/build and focused proposal/approval/transport suite passed 6/6. Tests validate an exact CRLF-preserving diff against an in-memory copy and unchanged tree/index, approval/denial/headless/stale source, out-of-scope/no-op/missing evidence/fragment/secret source and forged approval fields. Modern MCP discovery lists all three exact tools. Full approved IPC wire flow follows in 7.1.

### 6.1 - Native agent policy and cumulative budget, 2026-12-21

- Integrated AI SDK 7.1.16 ToolLoopAgent with native isStepCount(15), exact per-tool user-approval policy, sequential execution, 45-tool-call/60s budgets, private conversation history, safe structured MCP wrappers and denial memoization. Read-only tools remain autonomous; no model-provided history/approval response is accepted by the session API. Approved continuations cannot reset the total 15-model-step budget or execute a pending proposal at the exhausted boundary.
- Typecheck/lint/build and deterministic AI SDK V4 model tests passed 4/4, covering 15 autonomous steps, approval before tool invocation, denial/approval, 14 approval resumes + pending fifteenth request with no sixteenth call, and no repeated prompts/execution after denial. Synthetic models are not live-provider verification.
- Compatibility finding: AI SDK declarations fail exactOptionalPropertyTypes:true. Retained strict:true and skipLibCheck:false in all configs; SDK integration uses supported optional-property semantics, while a second tsconfig.core.json check retains exact optional checking for server/domain/application/infrastructure core. Corrected SDK toolCallConcurrency option and explicit content narrowing after compile errors. No any casts or suppression directives added.

### 6.2 - Local operator workflow and explicit synthetic demo, 2026-12-21

- Added strict modern-client host transport with separate Node IPC approval channel, UTF-8 framing/buffer limit and filtered child environment (provider keys are not forwarded). Added keyboard-readable exact APPROVE-id prompts, 30s denial timeout/noninteractive denial, standalone qa CLI, optional AI Gateway model configuration and deterministic demo with controlled local HTTP/source fixtures. Native invocation consent and source-bound server execution consent are separate explicit review stages.
- Dual typecheck/lint/build and operator/demo tests passed 2/2. Scripted typed-decision tests cover approve/deny/errors/noninteractive; actual headless CLI demo exits after real scan/audit without invoking proposal, and fixture bytes remain unchanged. Prompt text reviewed for explicit target/edit/denial behavior. This is scripted consent testing, not a live external human session.
- Live-provider configuration presence check returned false; no HW2_MODEL + AI_GATEWAY_API_KEY combination supplied. Live provider verification is unavailable, while synthetic SDK and real MCP/browser tests ran. Windows ForkOptions did not support windowsHide in installed types; used typed spawn with an IPC channel and windowsHide:true instead.

### 7.1 - Full local integration/security regression, 2026-12-21

- Clean npm ci, dual strict typecheck, lint, explicit build, full serialized unit/integration/headless-browser suite passed: 32 tests, 0 failed/cancelled/skipped. Raw actual outputs are verification/final-{install,typecheck,lint,build,tests}.txt; dependency audit is verification/final-npm-audit.json (0 known vulnerabilities).
- Real child/server tests cover all three tool schemas/hints, masked AST/regex findings, typed WCAG reports, positive/denied source-bound IPC proposals, forged approval/apply/URL inputs, wrong IPC request IDs, no-channel direct caller denial, native agent + actual server approvals, exact CRLF diff and unchanged file/index bytes. Hostile page scripts cannot mutate storage/POST/open popups; private values do not enter tree evidence. Fixed a final cancellation-result race and limited each browser session to one document navigation.
- Review found MCP client still in devDependencies after npm preserved its previous classification. Moved it explicitly to runtime dependencies; clean npm ci --omit=dev installed 44 packages and the real headless synthetic demo exited 0 (verification/production-{install.txt,demo.json,demo-stderr.txt}). Restored full npm ci (135 packages), audit 0. No runtime source change followed the 32-test run; production packaging was verified separately.
- Live provider credentials/configuration were absent. Browser findings are not full WCAG certification; tests used only controlled/synthetic inputs.

### 7.2 - Final documentation and honest audit, 2026-12-21

- Completed README/setup/MCP configuration/demo/live-provider instructions, safe complete env example, implemented tool/approval contracts, actual AI-failure/root-cause/fix audit and verification/final.md evidence map. Updated root demo guidance without replacing earlier lab rules. Explicitly documented static-only WCAG, exact-optional SDK compatibility, two consent stages, no autonomous writes, no live provider/manual certification, heuristic secrets, Windows-only checks and absent Slide 31. Lighthouse is inapplicable, not a claimed score.
- Reviewed documented commands against actual 7.1 clean setup/checks/production demo; all Markdown links and env variable names/JSON/blank credentials validated. No secrets in example. Transcoded the existing PowerShell-formatted stderr artifact from UTF-16 to UTF-8, preserving diagnostic wording, normalizing whitespace and documenting the shell metadata. Scoped documentation diff checks passed.

### 7.3 - Final requirements, source and Git review, 2026-12-21

- Reviewed project rules, assignment, all tool schemas/hints, actual outputs, security boundaries, modern protocol, approval/native step cap, required docs and task dependencies. [History review](verification/history-review.md) maps each earlier leaf to its focused commit; this final commit completes 7.3. Committed changes since HW2 planning are confined to HW2 and requested root AGENTS guidance. Existing unrelated dirty paths remain excluded from staging.
- Final review corrected a WCAG criterion overclaim (absent name proves 4.1.2, not automatically visible-label criterion 3.3.2) and hardened Git to an absolute trusted PATH executable outside inspected roots. Added executable-trap-in-project-CWD regression; no exploit execution is claimed. AI visual review caught cramped good-fixture focus spacing and fixed the controlled fixture layout; retained before/after screenshots and keyboard/focus observations, not fabricated human certification.
- After all code/fixture changes: dual typecheck, lint, explicit build and full suite passed **33 tests, 0 failed/cancelled/skipped**. Current raw outputs are in verification/final-*.txt. Dependency versions unchanged since the zero-vulnerability audit and successful production-only smoke. Review harness confirmed mobile/desktop focused INPUT with 3px visible outline, no overflow/console issues and zero retained browser/context counters. Evidence and exact limits are in verification/final.md and AI_Failure_Audit.md.
- Final document link/env example/evidence/status/dependency/history checks and scoped Git whitespace/staged-path checks passed before commit. All 17 WBS leaves are Done for implemented/local-verifiable scope. Live provider, external human/screen-reader conformance, non-Windows checks and absent Slide 31 remain explicitly unverified; Lighthouse is inapplicable. No real credentials or unrelated homework implementation was used or changed.

## 8. Lighthouse fixture and renewed final review (2026-12-24)

The MCP server has no frontend. Measure a separate controlled copy of the demo target; retain the intentionally inaccessible original for regression/demo behavior. Lighthouse scores apply only to this fixture, never to MCP/agent correctness.

#### 8.1 ? Establish controlled fixture and actual baseline

- **Dependencies:** 7.3.
- **Scope / acceptance:** Add reproducible loopback-only fixture harness, pin Lighthouse, run actual mobile/desktop Lighthouse and the real MCP auditor, save original source/hash/reports and prepare an exact human-review patch. Do not invoke proposal mutation or apply audited fixes before explicit human approval.
- **Tests:** Typecheck/lint/build harness; verify report URLs, versions, category settings, source hashes and real MCP structured findings; record measured baseline without inventing scores.
- **Status:** Done.

#### 8.2 ? Apply only human-approved fixture fixes and remeasure

- **Dependencies:** 8.1 and explicit human approval of exact patch/source version.
- **Scope / acceptance:** Enforce approval at the MCP proposal execution boundary; verify returned unified diff; manually apply only the approved exact edit to the controlled fixture, preserve original demo/functionality, rerun auditor/mobile+desktop Lighthouse. Save actual after reports and remaining limitations; target 100/100/100/100 without disabling audits.
- **Tests:** Exact source-version/approval binding, unchanged original demo, actual before/after evidence and fixture regression checks. If approval is absent, mark Blocked and do not fabricate after reports.
- **Status:** Done.

#### 8.3 ? Renew full requirement/failure audit and final checks

- **Dependencies:** 8.1; completion depends on 8.2 disposition.
- **Scope / acceptance:** Recheck rules, WBS/history, MCP compatibility, scanner, Playwright, approval enforcement, agent termination and docs; update README/AI_Failure_Audit with current actual test/Lighthouse evidence and gaps. Preserve unrelated work and commit scoped tasks.
- **Tests:** Clean install when dependencies change, typecheck, lint, build, complete regression suite, audit, document links/status/report consistency and staged diff/history review. No tests/metrics fabricated.
- **Status:** Done.

### 8.1 - Actual controlled fixture baseline, 2026-12-24

- HW2 has no frontend; copied the original static demo into demo/qa-target without changing demo/project or its intentionally failing semantics. Added a reproducible loopback-only measurement harness adapted from HW1's CLI methodology, with real MCP auditor and Lighthouse 13.9.1/Playwright Chromium. No service/agent Lighthouse score is claimed.
- Typecheck, lint and build passed. Actual before mobile AND desktop scores: **100 Performance / 84 Accessibility / 100 Best Practices / 82 SEO**. Raw unedited JSON/HTML, commands, source and hash, MCP findings and summaries are in verification/lighthouse-2026-12-24/before. Measurement completed without fixture changes.
- Verified failures: button-name, meta-description, mobile viewport insight; robots audit failed because the harness CSP blocked same-origin crawler metadata loading. This last item is a measurement-harness limitation, not fabricated page content failure. No Lighthouse audit was disabled.
- Prepared exact review-only patch/manifest (page metadata/label/spacing, safe GET robots endpoint and same-origin metadata CSP access) in verification/lighthouse-2026-12-24/review. Source SHA-256: 254528702fe71dab6f9d4850bedbc0d65e21c2097d3987c7d853be7dcf878412. No propose_a11y_patch invocation, approval or fix application has occurred. Await explicit human decision for 8.2. Report byte/whitespace attributes preserve actual generated artifacts.

### 8.2 - Human-approved fixture corrections and actual after reports, 2026-12-24

- User explicitly answered ?Approve this exact fixture patch and its manual application.? Saved scoped consent, manifest/patch hashes and the exact request/response evidence in review/human-approval.json and execution-approval.json. Fresh MCP audit confirmed button-name; the real propose_a11y_patch callback validated exact source version, target, edit and fresh audit/finding IDs against that consent. Returned diff matched the approved after bytes and retained applied:false.
- Only after proposal validation and host shutdown, a separate authorized developer action applied the exact reviewed page/server/robots files. Original demo/project/page.html remains byte-identical. No runtime MCP writer/apply tool was added. Approved changes preserved controls/content and added label, viewport/description/focus/touch spacing plus valid local robots metadata and same-origin metadata CSP access; MCP navigation restrictions remain unchanged.
- Typecheck/lint/build passed. New controlled-fixture regression passed: named button, keyboard/Space/click behavior, focus, 320/768/1440px reflow, no console issues, original demo intact, robots metadata and rejected POST/unknown paths.
- Real after Lighthouse mobile AND desktop: **100 Performance / 100 Accessibility / 100 Best Practices / 100 SEO**. Real MCP after audit: zero detected violations. Raw unedited reports, source/hash and summaries saved under verification/lighthouse-2026-12-24/after. No audit disabled; these are observed static-fixture runs, not MCP service metrics or full WCAG certification.

### 8.3 - Renewed final review and current evidence, 2026-12-24

- Rechecked project rules, WBS/dependencies, homework contract, core architecture, strict schemas, masked secret scanner, Playwright boundaries/cleanup, actual source-bound human approval and agent termination. Repeated material search found no source Slide 31 contract; optional live provider configuration remains absent. Existing root AGENTS and safe env example remain valid. Main README and AI_Failure_Audit now distinguish current fixture scores from service inapplicability and retain prior failures/root causes/fixes.
- After adding the approved fixture regression and preventing report-directory overwrite: full dual typecheck, lint, explicit build and **35 tests passed with 0 failed/cancelled/skipped**. Fresh clean install (201 packages) and npm audit reported **0 known vulnerabilities**. Current outputs are verification/lighthouse-2026-12-24/revalidation, not relabeled older reports.
- Actual mobile/desktop before **100/84/100/82** and after **100/100/100/100** are preserved as unedited Lighthouse HTML/JSON with commands/versions/URL/source hashes. MCP after has zero verified violations AND one retained contrast incomplete; actual computed sRGB follow-up passed (18.88:1 heading, 16.28:1 button text, 18.88:1 focus). AI reviewed mobile/desktop focus screenshots; this is not full manual WCAG certification.
- Report helper initially allowed existing output replacement; no report loss occurred. Added safe fresh run-ID reservation/refusal plus regression. New harness robots CSP issue and manifest newline staging error are documented as actual failures; deliberate baseline defects are not mislabeled accidental AI failures. The user's genuine exact-patch consent, validated MCP proposal and separate manual application are recorded; no runtime writer or weakened MCP navigation policy added.
- Final source/report hashes, structured outputs, approvals, original-demo bytes, README/env links, scoped Git history and staged whitespace/paths were checked. All 20 WBS leaves are Done for implemented/local-verifiable scope. Tests remain synthetic for LLM/provider/consent simulations except this actual conversational approval; live provider, dynamic app states, full assistive-technology review, other operating systems and unavailable slide materials remain explicit limits. Changes are confined to HW2; unrelated worktree changes preserved.
