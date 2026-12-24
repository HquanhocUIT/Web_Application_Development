# HW2 ? Web-Dev MCP server and QA agent

A strict TypeScript/Zod MCP **2026-07-28** server with three tools, a local human-review host and a bounded AI SDK 7 `ToolLoopAgent`. Runtime tools never apply patches or modify project files. [WBS](TASK_DECOMPOSITION.md), [contracts](CONTRACTS.md), [latest actual verification](verification/lighthouse-2026-12-24/README.md), [AI failure audit](AI_Failure_Audit.md).

## Setup and checks

Use Node **24.12+**, npm, Git on trusted absolute PATH entries and the package lockfile. From `Lab6_HW/HW2`:

```powershell
npm ci --ignore-scripts
npx playwright install chromium
npm run typecheck
npm run lint
npm run build
npm test
```

`typecheck` checks the complete strict project plus a second exact-optional server-core configuration. AI SDK 7 declarations are incompatible with `exactOptionalPropertyTypes: true`; SDK integration uses normal optional-property semantics, while core code keeps that extra check. Both configurations use `strict: true` and `skipLibCheck: false`. The final local suite passed **35 tests, zero failures/skips**. Tests are serialized to avoid competing browser processes. [Saved outputs and limitations](verification/lighthouse-2026-12-24/README.md) distinguish synthetic model testing from real browser/MCP execution.

On this Windows machine the existing ignored HW1 Node 24 binary was reused without modifying HW1. The system npm launcher still selected Node 22 after PATH changed; verification invoked npm's CLI explicitly with Node 24 (`node D:/node/node_modules/npm/bin/npm-cli.js ...`). A normal Node 24/npm installation can use the commands above.

## Zero-key controlled demo

```powershell
npm run build
npm run qa -- --demo
```

The demo starts a temporary loopback HTML fixture, scopes the server to `demo/project`, runs a **deterministic synthetic model**, and prints actual structured tool observations. It is not a live language-model claim. The sample credential in `config.txt` is explicitly fake. The HTML deliberately contains an unnamed button. No HW1 services, secrets or source changes are needed.

In an interactive terminal two separate exact `APPROVE <id>` decisions are required: the native agent request before proposal invocation, then the server's source-bound edit preview before diff generation. Anything else denies. Noninteractive execution denies automatically, so CI runs exercise scan/audit without invoking the proposal. Approval returns a diff with `applied: false`; applying it remains a separate manual action. The demo HTTP listener is a controlled audit target, not an MCP HTTP transport, and closes on exit.

For clean JSON output without npm banners use `node dist/src/qa.js --demo`. CLI JSON goes to its stdout; human prompts and diagnostics go to stderr. This CLI is separate from the protocol server.

## MCP configuration

Set operator-owned configuration before starting the server; there is no implicit project root:

```powershell
$env:HW2_PROJECT_ROOTS = '{"demo":"C:/absolute/authorized/project"}'
$env:HW2_AUDIT_ROUTES = '{"bad":"http://127.0.0.1:4173/bad"}'
node dist/src/server.js
```

`.env.example` lists all settings. The programs do not automatically load `.env`; set process variables or use Node's `--env-file=.env` with an ignored, edited local file. Authorize only narrow directories you are permitted to inspect, including their configuration metadata. Ignored env **contents** additionally require the scan argument `includeIgnoredEnv: true`.

Configure an MCP host to launch `node` with the absolute path to `dist/src/server.js` and those environment variables. Pin modern protocol in SDK clients:

```ts
new Client({ name: 'local-host', version: '1' }, {
  versionNegotiation: { mode: { pin: '2026-07-28' } },
})
```

The server uses modern `serveStdio(..., { legacy: 'reject' })`; upgrading a dependency alone does not select modern serving. See [official modern SDK migration](https://ts.sdk.modelcontextprotocol.io/v2/migration/support-2026-07-28). stdout is reserved for MCP messages. Use the compiled entry directly or `npm start --silent`; plain npm startup banners corrupt protocol framing. There is **no Streamable HTTP MCP listener**.

Direct external stdio hosts can use the read-only tools. A direct host without the separate trusted local approval channel receives rejection for proposals, even if its own UI says approved. Use `npm run qa` or embed `openReviewedHost` from `src/presentation/host.ts` with a real operator consent function. The provided CLI is the reference human-review workflow; custom hosts must never auto-approve. Local process owners remain trusted and can replace their own host; this is not a multi-user remote authorization service.

## Tool API

| Tool | Input | readOnlyHint | Output |
| --- | --- | --- | --- |
| `scan_env_secrets` | `{ projectId, directory?: '.', includeIgnoredEnv?: false }` | `true` | Masked AST/regex findings, env Git states, bounded coverage/skips and limitations |
| `audit_wcag_route` | `{ routeId, viewport?: 'desktop' }` (`mobile`, `tablet` also supported) | `true` | Audit ID, structural accessibility tree, verified/review/incomplete findings, criteria and diagnostics |
| `propose_a11y_patch` | `{ projectId, path, auditId, findingId, before, after }` | `false` | Human-approved, source-versioned unified diff, `applied: false` |

Unknown arguments are rejected. Tool callers cannot configure roots or URLs, assert approval, request application or run shell commands. All results are Zod-validated. Safe errors omit raw source, paths and exception details.

The scanner combines non-executing TypeScript AST and regex analysis. It reports clean/staged/unstaged/untracked/ignored/unknown env metadata, including deleted and renamed files, without index mutation. Git resolves to an absolute executable outside the inspected root; relative PATH entries and project-local executable traps are ignored. Values are always `[REDACTED]`; filenames with recognized credential patterns are masked. Examples with real-looking literals still get flagged. Dynamic/encoded/unknown/short secrets and excluded formats may be missed; no finding means no certification and no credential is remotely validated.

The auditor uses supported `locator.ariaSnapshot()` plus axe A/AA rules and DOM/Tab observations. Configured targets must be safe read-only **exact HTTP(S) URLs on literal `127.0.0.1` or `[::1]`**, without credentials/query/fragment. Arbitrary URL arguments, DNS hosts, redirects, repeated navigation, subresources, frames, submissions and downloads are blocked. A fresh context adds restrictive CSP while preserving existing policy; target scripts cannot run. This is a **static document audit**, not a dynamic app-flow audit. Axe and trusted inspector functions execute through Playwright; the model cannot provide JavaScript. Only roles, name-presence and heading levels are returned from the tree; page text/values, raw HTML and page-derived selectors are withheld.

Missing control names, labels, alt text, language and other axe-testable AA failures are reported. Heading skips, target spacing exceptions and reflow need review; incomplete contrast/other checks are not passes. Full screen-reader, keyboard/focus, semantics, exceptions and dynamic-state conformance still need human assessment. Accessible fixtures are checked at 320/768/1440px with zero observed console issues/overflow. No public UI is shipped, so Lighthouse/SEO scores are inapplicable.

Proposals require a server-issued recent verified finding, a unique source fragment and an allowed `.html`, `.jsx`, `.tsx` or `.css` path. The human sees exact arguments, project/path and source version. The server independently rereads source before consuming a single-use 60s permit. Audit evidence expires after 5 minutes. No diff is generated after denial, missing channel, expiry, changed source or invalid evidence. Secret-like source, input `value=` attributes and unsafe terminal controls are conservatively rejected, including harmless cases. Source-to-DOM mapping and whether an edit truly fixes the finding remain human review responsibilities.

## Agent and optional live model

The native configuration is `stopWhen: isStepCount(15)` and `toolApproval: { propose_a11y_patch: 'user-approval' }`. Read-only tools execute autonomously; proposal calls suspend for human review. Private history, cumulative prepare-step accounting, 45 tool-call/60s budgets and a check before eager approved execution prevent approval resumes from restarting the run. A denied edit is not prompted again in that session. Fifteen means **model steps**, not necessarily fifteen tool calls.

For a live AI Gateway model, set server-only `AI_GATEWAY_API_KEY`, a supported `HW2_MODEL` provider/model ID, explicit project/route config and optional `HW2_QA_PROMPT`, then run `npm run qa`. No live credentials/configuration were available during verification; this integration is implemented but **not tested live**. Provider keys stay in the host and are not forwarded to the MCP child or browser. Treat reports and model prompts as sensitive despite masking; detection is heuristic.

## Architecture, reuse and limits

`domain` holds schemas/approval policy; `application` orchestrates scans/proposals and stores short-lived evidence; `infrastructure` implements bounded read-only filesystem/Git, Playwright/axe and diff adapters; `presentation` implements typed MCP, private agent sessions and trusted local host/operator IO. No project-write capability is injected. Source/page/tool content cannot authorize actions. Prior-lab reuse is documented in the WBS: Ex2 registration/path/diff/lifecycle patterns were adapted, replacing legacy stdio and AI SDK 6 approval behavior; HW1 strict/evidence/browser-test patterns informed validation. Previous labs and HW1 were not modified.

Scan limits are 2,000 visited entries, 256 KiB/file, 4 MiB accepted bytes, 500 findings and 200 retained skips; the 10s budget is cooperative and cannot preempt synchronous parsing. Browser sessions have 20s cleanup deadlines; snapshots/reports are bounded. Filesystem canonical checks reject links/junctions and hard links but do not defeat hostile concurrent path replacement; use operator-controlled roots without untrusted writers. Browser/child resources close in finally blocks and cancellation paths. Verification ran on Windows only. Original Part 2 Slide 31 source remains unavailable; no additional contract is claimed.

## Lighthouse QA target and renewed review

The MCP service itself has no frontend and Lighthouse is not applicable to it. A separate `demo/qa-target/page.html` was measured and corrected only after the user approved the exact versioned patch. Both mobile and desktop improved from **100/84/100/82** to **100/100/100/100** (Performance/Accessibility/Best Practices/SEO). These are actual single-run static-fixture scores, not service or full WCAG metrics. The original intentionally inaccessible `demo/project` remains unchanged.

[Actual before/after HTML/JSON, approval chain, source hashes and final checks](verification/lighthouse-2026-12-24/README.md) are saved. After MCP auditing has zero verified violations and one retained contrast incomplete; rendered-color follow-up passed, without rewriting that incomplete finding. The latest clean install/typecheck/lint/build and **35-test** regression suite pass; dependency audit reports zero known vulnerabilities. The earlier [2026-12-21 verification](verification/final.md) remains historical.

To measure the current corrected fixture after build, use `node dist/test/measure-fixture.js after qa-recheck-2026-12-25`. Choose a fresh lowercase/hyphenated run ID; existing stage reports are refused rather than overwritten. Lighthouse is a pinned development QA dependency, not needed by the production MCP server. No further runtime environment variables are required for this harness.
