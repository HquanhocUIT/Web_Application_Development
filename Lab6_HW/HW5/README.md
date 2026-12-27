# HW5: three-tool MCP dev agent and Playwright QA

Strict TypeScript/Zod stdio MCP service with exactly three tools, a bounded native ToolLoopAgent, and a trusted local human-review host. Compatible HW2 scanning, path/Git guards, browser, approval and agent patterns were adapted into this independent package. Older Lab6_Ex/Ex2 examples were inspected; incompatible MCP v1 imports were not reused. Prior lab reports do not establish HW5 results.

The controlled Lighthouse fixture reached **100/100/100/100 on mobile and desktop** after the user-approved exact MCP source change. These are static fixture scores: **Lighthouse is not applicable to the MCP service itself**. Actual reports, approval receipts and limits are linked below.

## Setup and checks

Use Node 24.12+ and npm 11.7+ from this owning directory:

```sh
npm ci --ignore-scripts
npx --no-install playwright install chromium
npm run typecheck
npm run lint
npm run build
npm test
```

Both main strict and exact-optional core configs are typechecked. Tests use synthetic credentials/models/consent, isolated projects and actual controlled headless Chromium/MCP/IPC. They do not inspect real ignored secrets or call a real model/provider. Install browser OS dependencies as appropriate on Linux. The newest completed post-source-change suite passed **47 tests, zero failures/cancellations/skips/todos**. The final owning-lockfile clean install, strict typechecks, lint, build and full **47-test** revalidation also passed; [actual final evidence](verification/followup-2026-12-27/task-6-1/README.md) records commands, counts and limitations.

This workstation initially had insufficient D space: partial dependencies were preserved intact on C, and this package's own manifest/lockfile were installed in an independent C-drive store with an ignored HW5/node_modules junction. No HW2 dependencies are shared. That local temporary linkage is not portable; normal setup needs sufficient workspace disk. See the failure audit for exact locations and recovery.

## Configuration and MCP host

Use operator-owned shell variables from [.env.example](.env.example); no implicit dotenv loader exists. No variable grants approval. Narrow roots/routes to authorized projects. PowerShell example from HW5:

```powershell
$env:HW5_PROJECT_ROOTS='{"demo":"D:/CODING/Web_Application_Development/Lab6_HW/HW5/demo/project"}'
$env:HW5_AUDIT_ROUTES='{"bad":"http://127.0.0.1:4173/bad"}'
node dist/src/server.js
```

An MCP host uses command=node, args=[absolute path to dist/src/server.js], cwd=HW5 and those variables. `npm start --silent` also works; plain npm banners corrupt protocol stdout. MCP stdout is JSON-RPC only; diagnostics/prompts use redacted stderr/private IPC. No HTTP MCP transport listener exists. Official split MCP server/client 2.6.0 actually negotiate pinned 2026-07-28; legacy sessions are rejected.

| Variable | Purpose |
| --- | --- |
| HW5_PROJECT_ROOTS | Required JSON project IDs to existing absolute canonical narrow directories; filesystem roots rejected |
| HW5_AUDIT_ROUTES | Optional exact literal-loopback HTTP/HTTPS safe GET route IDs, default {}; remote/userinfo/query/fragment rejected |
| AI_GATEWAY_API_KEY | Optional private live-model key; leave blank for local --demo/tests; not forwarded to the child tool server |
| HW5_MODEL | Operator-selected supported provider/model ID for live QA; no guessed default |
| HW5_QA_PROMPT | Optional bounded human task text; exclude credentials/private data |

## Tool contracts

| Tool | Input and output | Permission |
| --- | --- | --- |
| scan_env_secrets | projectId, optional directory/includeIgnoredEnv; bounded AST+regex static scan and Git/env state; all found credential values [REDACTED] | readOnlyHint:true; autonomous within authorized roots |
| audit_wcag_route | Zod URL and optional viewport, or legacy routeId alias; text plus structuredContent with violationCount/violations, findings/reviews/structural tree/diagnostics/limits | readOnlyHint:true; autonomous for exact authorized routes |
| propose_a11y_patch | projectId,path,auditId,findingId,before,after, optional apply:true; unified diff, sourceVersion, approved and applied | readOnlyHint:false; human approval before invocation and independent source-bound execution approval |

The exact [mcp-dev-agent/tools/auditWcag.ts](mcp-dev-agent/tools/auditWcag.ts) exports registerWcagTool(server: McpServer) and shared parseA11ySnapshot. Real headless Chromium uses supported [locator.ariaSnapshot](https://playwright.dev/docs/api/class-locator#locator-aria-snapshot), not removed page.accessibility.snapshot. The URL must exactly match operator configuration; both URL+routeId or neither fail validation. violationCount equals violations.length and counts finding occurrences, not unique DOM nodes. Heading skips/incompletes/heuristics remain reviews rather than automatically proven failures. The same unnamed baseline button generated two findings from different engines.

Fresh browser contexts block page scripts, frames, resources, redirects, form submissions, downloads and logged-in profiles; cleanup and time/cancellation bounds apply. This audits a static CSP-isolated document, not authenticated/dynamic SPA state. Raw page names, values, HTML and page-derived selectors do not reach model output. The scanner never evaluates source, disables Git hooks/fsmonitor/traps and bounds files/bytes/time. Ignored env content requires explicit includeIgnoredEnv; reports can be partial and do not certify absence of secrets. Traversal, unsafe alternate/device paths, links/junctions/hardlinks and unconfigured scopes are rejected.

## Human approval and JSX changes

Default is proposal-only. apply:true requests an operation; it is not consent. Native ToolLoopAgent uses stopWhen:isStepCount(15), toolApproval:{propose_a11y_patch:'user-approval'}, sequential tools and cumulative 15-step/45-call/60-second budgets across resumes. No sixteenth step is permitted. Only the two read-only tools are autonomous.

The native/operator approval happens before mutating MCP invocation. The server independently asks trusted human IPC, binding exact project/path/before/after/apply and SHA256 source version. Missing/denied/expired/stale/replayed/cancelled consent fails closed, including direct stdio clients without the reviewed host. Source/model/page text or approved:true tool arguments cannot grant authority. A real session user's exact versioned patch approval can authorize its trusted one-shot operator workflow; receipts document that decision, not a general file-based permission mechanism. Synthetic approvals are restricted to isolated tests.

Read-only preflight and an external exact review artifact may precede consent, but diff generation by the production proposal tool and any source effect occur within the approved gate. A recent verified audit finding is required; the human must confirm DOM-to-source correspondence, which the tool cannot prove. A proposal-only approval cannot authorize application.

Only existing scoped .html/.jsx/.tsx/.css files are writable. JSX before must uniquely select one complete AST element/self-closing element/fragment; replacement must be one syntactically valid JSX expression. No source runs. HTML/CSS use bounded exact-snippet replacement. Whole-source secret/control filters may conservatively reject valid complex source. Approved writes validate result/diff before mutation, preserve UTF8 BOM/CRLF outside edits, revalidate source/parents and sync a same-directory temporary before atomic replacement. There is no general writer, package/shell/Git execution or automatic commit tool.

Per-process canonical-path locking does not provide OS compare-and-swap against uncooperative external writers/other server processes. Use a trusted single-writer workspace. Inode/platform ACL/xattr preservation is not promised; ordinary mode preservation is attempted. Transport interruption can lose a receipt after an approved replacement: inspect actual content before retrying. No rollback after an unknown outcome is claimed. Run the edited project's own typecheck/tests and repeat its audit.

## Demo and direct operator workflow

```sh
npm run qa -- --demo
```

This uses a deterministic synthetic model with the real MCP host and a controlled target. Headless runs autonomously scan/audit and deny mutating invocation. Interactive runs ask separately at invocation and server execution; the default proposal does not apply source. No live model run is claimed.

For manual source review, host your explicitly authorized static target and set roots/routes. A minimal server for the original intentionally bad demo is:

```sh
node --input-type=module -e "import {createServer} from 'node:http'; import {readFile} from 'node:fs/promises'; createServer(async(req,res)=>{if(req.method!=='GET'||req.url!=='/bad'){res.writeHead(404).end();return;}res.setHeader('Content-Type','text/html');res.end(await readFile('demo/project/page.html'));}).listen(4173,'127.0.0.1')"
```

Save an operator request (apply:false means diff only; true requests separately reviewed application):

```json
{"projectId": "demo", "path": "page.html", "routeId": "bad", "before": "<button></button>", "after": "<button type=\"button\">Send</button>", "apply": false}
```

```sh
node dist/src/review-patch.js --request /absolute/path/to/request.json
```

The CLI performs a fresh audit, selects its first verified finding for human source correspondence review, then asks before invocation and independently at the server. Both approvals are required; headless invocation denies without the mutation. Complete JSX before/after nodes can target authorized TSX/JSX. No approval tokens/flags are accepted in requests.

## Controlled Lighthouse fixture and actual evidence

[Before/after evidence](verification/lighthouse-2026-12-27/README.md) preserves actual compressed raw JSON/HTML, source snapshots, commands/config/browser/URL/times, manifests, real user approval, MCP invocation/execution/application receipts, rendered-color follow-up and focus screenshots.

| Stage | Mobile P/A/BP/SEO | Desktop P/A/BP/SEO | MCP confirmed findings |
| --- | --- | --- | --- |
| Before | 100/84/100/91 | 100/84/100/91 | 2 occurrences for the same unnamed button |
| After exact user-approved MCP change | 100/100/100/100 | 100/100/100/100 | 0; one contrast incomplete retained |

A separate demo/lighthouse-target copy preserves original demo/project and existing demo/qa-target. Its loopback test server accepts only exact Host, GET and /qa, /robots.txt or /favicon.ico. CSP/security headers and crawler policy are identical before/after. The approved HTML patch preserves the control and adds its name, viewport/description, dimensions and visible focus. This is a tiny static QA input, not a frontend product or a measure of MCP performance/security.

Actual Lighthouse 13.9.1 and matching Chromium run mobile defaults and --preset=desktop, all four categories with normal sandbox/security. To measure the current fixture after setup/build:

```sh
npm run measure:lighthouse -- after fresh-run-id
```

Run IDs are bounded; an existing/partial stage is refused. Stage names describe the current source measurement; using before on fixed source does not recreate the historical baseline. Raw reports are produced on the temporary drive, then saved losslessly as .json.gz/.html.gz with original/compressed hashes. For inspection:

```sh
python -c "import gzip,pathlib; p=pathlib.Path('verification/lighthouse-2026-12-27/after/mobile.report.html.gz'); p.with_suffix('').write_bytes(gzip.decompress(p.read_bytes()))"
```

The after axe contrast incomplete remains in raw output. Actual opaque rendered colors measured strong text/focus ratios at 320/768/1440px; AI inspected focus screenshots and automated keyboard/reflow/console regression passed. These checks and perfect Lighthouse scores do not replace human screen-reader/cross-browser review or certify full WCAG 2.2 AA.

## Architecture and review records

```mermaid
flowchart LR
  Agent[Native ToolLoopAgent / cumulative 15 steps] --> Read[Autonomous scan / exact static audit]
  Agent --> Consent[Human invocation approval]
  Consent --> MCP[Typed MCP request]
  MCP --> Gate[Independent source-bound human execution gate]
  Gate --> Diff[Validated unified diff / bounded JSX AST refactor]
  Diff --> Apply[Only if approved apply:true / scoped atomic replacement]
```

src/domain owns schemas/policies; application owns use cases; injected infrastructure owns filesystem/Git/browser/AST/diff. mcp-dev-agent/tools supplies required registrations, presentation owns MCP/native agent/IPC/operator, server.ts wires ports and review-patch.ts is the human CLI. Root [AGENTS.md](../../AGENTS.md) has additive scoped HW5 guidance; HW2 permissions are unchanged.

[WBS](TASK_DECOMPOSITION.md), [AI Failure Audit](AI_Failure_Audit.md) and [original final evidence](verification/final/README.md) retain the incremental history. New follow-up execution logs are under verification/followup-2026-12-27; historical outputs are not relabeled current. Current dependencies include MCP server/client 2.6.0, AI 7.1.16, Playwright 1.66.1 and Zod 4.6.7, verified through strict compilation and actual protocol/browser/agent execution. No real ignored-secret scan, live provider run, dynamic-app audit, full WCAG certificate or live terminal-human/assistive-technology session is claimed. Only the authorized controlled HTML fixture received the real user's approved source modification. Unrelated work remains untouched.
