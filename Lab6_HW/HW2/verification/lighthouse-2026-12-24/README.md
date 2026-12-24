# HW2 controlled fixture Lighthouse and final review ? 2026-12-24

HW2 has no frontend application: Lighthouse is **not applicable to the MCP server, tools or agent**. Measurements below are for a separate static QA target copied from `demo/project/page.html` into `demo/qa-target/page.html`. The original intentionally inaccessible demo is byte-identical and its workflow remains covered by regression tests. No frontend/service score is fabricated.

## Actual scores and artifacts

Order: Performance / Accessibility / Best Practices / SEO. Each row is one actual completed run, not an average or a performance guarantee.

| Stage | Mobile | Desktop | Actual artifacts |
| --- | --- | --- | --- |
| Before | **100 / 84 / 100 / 82** | **100 / 84 / 100 / 82** | [mobile JSON](before/mobile.report.json), [mobile HTML](before/mobile.report.html), [desktop JSON](before/desktop.report.json), [desktop HTML](before/desktop.report.html), [summary](before/summary.json) |
| After approved patch | **100 / 100 / 100 / 100** | **100 / 100 / 100 / 100** | [mobile JSON](after/mobile.report.json), [mobile HTML](after/mobile.report.html), [desktop JSON](after/desktop.report.json), [desktop HTML](after/desktop.report.html), [summary](after/summary.json) |

Lighthouse **13.9.1**, actual browser **HeadlessChrome/161.0.0.0**, Node 24.12.0/npm 10.9.0, Windows. The exact per-run UTC fetch time, ephemeral loopback URL, user agent, configuration/throttling and source hash are retained in each JSON. Mobile used standard defaults; desktop used `--preset=desktop`. All four categories ran with normal audits; none were skipped. Chrome used `--headless=new` with its default sandbox behavior, not flags chosen to inflate scores. Reports/HTML/source snapshots are unedited; scoped Git attributes preserve their bytes/formatting. [Byte-integrity inventory](report-hashes.json).

Baseline UTC fetch times: mobile 16:02:09, desktop 16:02:20. After: mobile 16:09:34, desktop 16:09:42 on 2026-12-24. Source SHA-256 before `254528702fe71dab6f9d4850bedbc0d65e21c2097d3987c7d853be7dcf878412`; after `0887d1fc9cbdb6eb1b2be9ceb057ad8030ba7ce22c56b6a5bcc6f4df785f83c2`. [Before source](before/source.html), [after source](after/source.html).

## MCP findings, human approval and fixes

The actual [before MCP audit](before/mcp-audit.json) reported unnamed-control findings from tree/axe and a target-size review item. It did not invent SEO findings: description/viewport and robots diagnostics came from Lighthouse. The robots failure explanation was **CSP violation** in the new fixture harness, not proof of malformed robots content.

The [exact review diff](review/proposed.patch) and [versioned manifest](review/manifest.json) were prepared before mutation. The user explicitly approved this exact three-file patch and manual application in this conversation; [human approval record](review/human-approval.json) retains the scope/manifest hash. The manifest's original awaiting-review status is historical, not current approval state.

A fresh MCP audit confirmed the same issue. The real proposal execution boundary checked source version, path, before/after edit, current audit/finding IDs and the scoped human decision: [request/binding](review/execution-approval.json), [fresh audit](review/fresh-mcp-audit.json), [actual returned proposal](review/approved-mcp-proposal.json), [returned diff](review/approved-mcp.patch). It still returned `applied:false`. A separate user-authorized developer operation then applied only the reviewed page, fixture-server metadata handling and robots file: [application evidence](review/manual-application.json). Runtime MCP tools did not gain any write/apply capability. The HTML was proposed by MCP; the non-HTML harness/robots edits were separate approved developer changes because that tool intentionally limits source extensions.

Fixes: label/type for the existing button; viewport/description; readable responsive/focus/touch styling; valid safe GET robots endpoint; same-origin metadata CSP access. The fixture keeps one main landmark, the same H1 and one button; no content/control or app behavior was removed. The fixture server remains loopback/GET-only. The MCP auditor's exact-route/redirect/resource restrictions were unchanged.

The [after MCP audit](after/mcp-audit.json) has **zero verified violations and one retained color-contrast incomplete**. This was not edited into a pass. [Computed-color follow-up](after/contrast-review.json), using actual opaque rendered colors and the standard sRGB relative-luminance formula, measured H1 text **18.88:1**, button text **16.28:1**, focus outline **18.88:1** on mobile/desktop. Both text values exceed the conservative normal-text AA 4.5:1 threshold, and focus exceeds 3:1. This focused programmatic follow-up is not a replacement for full human conformance review. AI visually inspected [mobile focus](after/mobile-focus.png) and [desktop focus](after/desktop-focus.png); the automated test also checks 320/768/1440px reflow, Tab/Space/click, visible focus and zero console issues.

## Renewed implementation verification

| Check | Actual result | Saved output |
| --- | --- | --- |
| Clean `npm ci --ignore-scripts --no-fund` | Passed; 201 installed packages | [install](revalidation/install.txt) |
| `npm run typecheck` | Passed; strict integration plus exact-optional core, dependency declarations checked | [output](revalidation/typecheck.txt) |
| `npm run lint` | Passed, no reported errors/warnings | [output](revalidation/lint.txt) |
| `npm run build` | Passed | [output](revalidation/build.txt) |
| `npm test` | **35 passed, zero failed/cancelled/skipped**, 72,801.7752 ms | [actual output](revalidation/tests.txt) |
| `npm audit --json` | **0 known vulnerabilities** | [actual JSON](revalidation/npm-audit.json) |

The final suite ran after the approved fixture changes and report-preservation guard. It covers exact MCP 2026-07-28 negotiation, strict tool schemas/hints, masked AST/regex/Git states, traversal/junction/hard-link/trusted-Git safeguards, real Playwright good/bad/hostile targets and cleanup, real IPC approved/denied/no-channel proposals, stale/replayed/expired source-bound permits, native SDK approvals and the cumulative 15-model-step cap, controlled demo and fixture functionality. Added regression verifies existing reports cannot be overwritten and unsafe run IDs are rejected. Historical 2026-12-21 evidence is preserved separately, not relabeled as current.

## Final requirement review

| Requirement | Current review/evidence |
| --- | --- |
| MCP 2026-07-28 compatibility | Exact pinned revision/modern era, legacy rejection, actual child/host messages and strict schemas pass in current regression. |
| `scan_env_secrets` | AST + regex, masked synthetic credentials, env staged/unstaged/untracked/ignored/deleted/renamed states, readOnlyHint:true and scoped read-only filesystem/Git tests pass. |
| Playwright accessibility auditor | Supported `locator.ariaSnapshot`, structured axe/DOM findings, authorized literal-loopback URLs and browser cleanup pass. Zero verified after violations; incomplete contrast explicitly retained. |
| `propose_a11y_patch` | Unified diff, readOnlyHint:false, actual human-scoped execution for this patch; unchanged source unless separately authorized developer application. Default-deny/direct-no-IPC, stale/expiry/replay/schema tests pass. |
| Native agent policy | Exact ToolLoopAgent/isStepCount(15)/user-approval mapping, private history and cumulative resume termination tests pass; no sixteenth model call. Read-only tools remain autonomous. |
| Transport security | MCP stays stdio-only with stderr diagnostics, exact protocol framing and no Streamable HTTP listener. The loopback fixture HTTP server is an audit target, not a tool transport. |
| Clean architecture/TypeScript/Zod | Existing injected boundaries unchanged; strict integration and exact-optional core checks pass without dependency-check suppression. |
| Required docs and repository guidance | README, safe env example, AI failure audit and WBS reviewed; existing comprehensive root AGENTS guidance retained. No unrelated homework changes. |
| Incremental history | 8.1 baseline `4a3fae7`, 8.2 approved fixes `97e7983`, 8.3 this final review commit. [Full WBS/history review](revalidation/history-review.md). |
| Part 2 Slide 31 | Rechecked local presentation paths and Lab6/Lab5 DOCX reports; no source contract found. This remains an explicit gap, not a passed contract check. |

## Reproduction and limitations

From HW2 after setup/build: `node dist/test/measure-fixture.js after qa-recheck-2026-12-25` measures the current fixed fixture into a **fresh** run ID. The default run ID is `lighthouse-2026-12-24`; an existing stage is refused, including partial runs. Use a new safe lowercase/hyphenated ID. Do not overwrite the historical baseline or interpret a measurement of the fixed source as its old baseline. The historical baseline fixture server is in commit `4a3fae7`; approved changes are in `97e7983`. Actual Lighthouse CLI arguments are saved in each `*-command.json`.

The static fixture is tiny, contains no service calls or application logic, and cannot establish real-world app performance, dynamic React accessibility, MCP server performance/security or complete WCAG conformance. One axe contrast incomplete remains recorded even though computed follow-up passed. No live model/provider credentials were available; LLM tests are explicitly synthetic, while Git/MCP/Playwright/Lighthouse and this user's patch approval are real. No live terminal-human or assistive-technology session is claimed. Windows only; cooperative scan/parse budgets and filesystem replacement limits remain. Original Part 2 Slide 31 materials remain unavailable. See the main AI failure audit and contracts for the full limitations.
