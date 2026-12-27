# HW5: 3-tool MCP dev agent and Playwright QA

A strict-TypeScript/Zod stdio MCP service exposing exactly **scan_env_secrets**, **audit_wcag_route** and **propose_a11y_patch**, plus a bounded native ToolLoopAgent and a local human-review host. The first two tools may execute autonomously. Every proposal and any requested source replacement require explicit human approval. Default source application is off.

## Setup

Use Node 24.12+ and npm 11.7+ with this directory's independent lockfile:

```sh
npm ci --ignore-scripts
npx --no-install playwright install chromium
npm run typecheck
npm run lint
npm test
npm run build
```

Tests use isolated synthetic credentials/projects and controlled loopback HTML. They do not scan your real ignored secret files or call a real model. On Linux install the browser's OS dependencies as appropriate. This is a CLI/service, not a frontend: responsive checks are audit inputs; Lighthouse scores are not applicable to the MCP server and no scores are claimed.

Current workstation exception: drive D was full. The failed partial dependency install was preserved intact on C, then this package's own manifests/lockfile were installed and clean-installed in a C-drive store with an ignored HW5/node_modules junction. No HW2 dependencies or earlier lab files are shared/modified. This local temporary linkage is not a portable setup or something to commit; a normal npm ci needs sufficient workspace space. The failure and safe recovery are recorded in AI_Failure_Audit.md.

## MCP configuration

Set operator-owned shell variables from [.env.example](.env.example); no implicit dotenv loader exists. Restrict roots to the smallest authorized projects. Example PowerShell from HW5 (replace the absolute path with your actual authorized project):

```powershell
$env:HW5_PROJECT_ROOTS='{"demo":"D:/CODING/Web_Application_Development/Lab6_HW/HW5/demo/project"}'
$env:HW5_AUDIT_ROUTES='{"bad":"http://127.0.0.1:4173/bad"}'
node dist/src/server.js
```

Configure an MCP host with command=node, args=[absolute path to dist/src/server.js], cwd=HW5 and those environment values. `npm start --silent` is also valid; plain npm banners corrupt protocol stdout. Diagnostics/prompts go to stderr/private IPC only. No HTTP transport listener or permissive CORS is introduced. Official MCP2.6.0 client/server negotiate the pinned2026-07-28 protocol; legacy sessions are rejected.

| Variable | Meaning |
| --- | --- |
| HW5_PROJECT_ROOTS | Required JSON project IDs to existing absolute canonical directories; filesystem roots are rejected |
| HW5_AUDIT_ROUTES | Optional JSON route IDs to exact literal-loopback HTTP/HTTPS URLs, default{}; query/fragment/userinfo/remote routes rejected |
| AI_GATEWAY_API_KEY | Optional private key for a live model, never needed for --demo or local tests; never committed/forwarded to tool-server child |
| HW5_MODEL | Operator-selected supported provider/model ID for live QA; no guessed default |
| HW5_QA_PROMPT | Optional bounded human task text; must not contain credentials/private material |

The MCP tool arguments cannot widen configured roots/routes. The configured audit target must be an authorized safe GET document. A page instruction, model message or source file cannot grant approval. Direct stdio clients without the trusted local IPC consent host fail closed for proposals and writes, even if they submit approved:true.

## Exact tool contracts

| Tool | Inputs and result | Permission |
| --- | --- | --- |
| scan_env_secrets | projectId, optional directory/includeIgnoredEnv. Bounded AST+regex credential scan and Git/env state report; values are always [REDACTED]. No source evaluation. | readOnlyHint:true; no approval prompt |
| audit_wcag_route | URL and optional viewport, or legacy routeId alias. Text and structuredContent include violation Count and violations, plus findings/reviews/structural tree/limitations. | readOnlyHint:true; no approval prompt |
| propose_a11y_patch | projectId,path,auditId,findingId,before,after, optional apply:true. Returns a unified diff, original sourceVersion, approved and applied. | readOnlyHint:false; explicit human consent before diff generation/effect; apply:true requests source modification |

The exact [mcp-dev-agent/tools/auditWcag.ts](mcp-dev-agent/tools/auditWcag.ts) exports `registerWcagTool(server: McpServer)` and the shared `parseA11ySnapshot` parser. It uses the supported [locator.ariaSnapshot API](https://playwright.dev/docs/api/class-locator#locator-aria-snapshot) through headless Chromium; deprecated page.accessibility.snapshot examples are not copied. Zod validates URL shape and the handler resolves only an exact operator-authorized route. Supplying both URL and routeId or neither fails validation. `violation Count === violations.length`; counts are automated finding occurrences, not unique DOM nodes or a conformance certificate. Heading-rank skips and incomplete checks are exposed separately as review candidates. Unlabeled buttons and missing accessible names/labels are detected by structural checks plus axe AA.

Fresh contexts have no logged-in profile, service workers/downloads are blocked, application scripts/frames/subresources/redirects are blocked and all contexts/browsers close on success/error/cancellation. This intentionally audits a static CSP-isolated document, not dynamic SPA states. Raw names, input values, page HTML and page-derived selectors are withheld from model output. Structural tree roles/named booleans/heading levels remain. Automated WCAG2.2AA, target-size/reflow/heading heuristics and contrast incompletes need manual interpretation; full human screen-reader/cross-browser certification is not claimed.

## Approval and JSX source changes

Default proposals do not modify files. `apply:true` is an operation request, **not approval**. The native agent suspends before mutating-tool invocation with `toolApproval:{propose_a11y_patch:'user-approval'}`. After that permission, the server independently asks the trusted human channel, binding the exact project/path/before/after/apply operation and full source-version hash. Noninteractive/missing/denied/expired/stale/replayed consent fails closed. A proposal-only approval cannot authorize a subsequent write.

The human prompt distinguishes source modification from proposal-only and requires the exact generated APPROVE identifier. Prompt content is terminal-escaped; inputs/tool/page text never become consent. Reports/diffs are generated only inside the approved execution gate; read-only input/source/safety preflight is allowed before it. The operation needs a recent stored verified audit finding; the human must check that the selected source actually corresponds to the finding. The tool does not prove that DOM-to-JSX mapping.

JSX before text must uniquely select one complete JSX element/self-closing element/fragment. The range is checked against a TypeScript AST and the replacement must be one syntactically valid JSX expression; no project code is executed. This is a bounded exact-node refactor, not arbitrary semantic refactoring or a guarantee that the edited project typechecks. The whole source must pass the conservative credential/control-character safety filter, so legitimate complex source may be rejected rather than exposed. HTML/CSS receive bounded exact-snippet replacement with human review, not JSX parsing.

Only existing authorized source files (.html,.jsx,.tsx,.css) are writable. Paths, canonical parents and regular single-link files are checked; junctions/symlinks/hardlinks/traversal/device/alternate paths are rejected. UTF8 BOM and CRLF outside the approved snippet are preserved. Result/diff schemas are validated before mutation. An approved write stages a same-directory temporary file, revalidates source, syncs it and atomically replaces the target. No package/shell/Git/source execution or automatic commit occurs.

Concurrent writes within a server process use a canonical-path mutex, including Windows case aliases. This is not an OS-level source-version compare-and-swap against an uncooperative external writer or another server process; use a trusted single-writer workspace. Atomic replacement may change inode/platform metadata; only ordinary file mode preservation is attempted, not a promise to reproduce all ACLs/xattrs. An interrupted transport can lose the receipt after an approved replacement; inspect the actual source before retrying. The tool does not claim rollback after an unknown transport outcome. Run the edited project's own typecheck/tests and repeat an appropriate audit after human-approved application.

## Demo and operator workflow

```sh
npm run qa -- --demo
```

This starts a controlled local fixture and uses a deterministic synthetic model with the real MCP host. Noninteractive execution autonomously scans/audits and denies proposal invocation; interactive execution asks separately for native invocation and server execution approval. The demo's default proposal does not apply source changes. It is not live provider evidence.

For explicit human application without a model, first run your authorized static target at the configured URL. To host only the provided demo HTML in another terminal, this Node command reads that file without executing it:

```sh
node --input-type=module -e "import {createServer} from 'node:http'; import {readFile} from 'node:fs/promises'; createServer(async(req,res)=>{if(req.method!=='GET'||req.url!=='/bad'){res.writeHead(404).end();return;}res.setHeader('Content-Type','text/html');res.end(await readFile('demo/project/page.html'));}).listen(4173,'127.0.0.1')"
```

Save this operator-controlled JSON to a local request file (use apply:false for a diff only; change to true only when requesting a source change):

```json
{"projectId":"demo","path":"page.html","routeId":"bad","before":"<button></button>","after":"<button type=\"button\">Send</button>","apply":false}
```

```sh
node dist/src/review-patch.js --request /absolute/path/to/request.json
```

The CLI performs a fresh read-only audit, selects its first verified violation and presents its context; check source correspondence yourself. It asks before invoking the mutation and the server asks again at execution. Both approvals are required; a headless invocation denies without calling the mutation. The same JSON can target an authorized .tsx/.jsx file with a complete before/after JSX node. Requests may not supply approval flags/tokens. Keep private data out of prompts/request files; do not use a real credential file as a test target.

## Architecture, compatibility and evidence

```mermaid
flowchart LR
  Agent[Native ToolLoopAgent / cumulative 15 steps] --> Read[Autonomous scan / authorized static audit]
  Agent --> Native[Explicit human tool-invocation approval]
  Native --> MCP[Typed MCP proposal call]
  MCP --> Gate[Independent IPC human approval / source version / operation]
  Gate --> Diff[Bounded unified diff / JSX AST validation]
  Diff --> Apply[Only if apply:true / scoped atomic replacement]
```

`src/domain` owns schemas/approval/report structures; `application` owns scanning/proposal orchestration; injected `infrastructure` owns filesystem/Git/browser/AST/diff operations. `mcp-dev-agent/tools` supplies HW5 registrations, `presentation` owns MCP/native agent/operator/IPC host, and `server.ts` wires production ports. `review-patch.ts` is the direct operator CLI. The agent keeps stopWhen:isStepCount(15), a cumulative 15-step/45-call/60-second session budget across approval resumes, one-shot run and sequential tool execution. A sixteenth step is not allowed. Model/page text cannot reset budgets or grant consent.

Adapted HW2's scan/path/Git/masking/approval/stdio/agent and controlled Playwright patterns into HW5; Lab6_Ex/Ex2 older examples informed comparison but incompatible v1 imports were not reused. HW2's auditor lacked URL/count aliases and its proposer was diff-only; those differences are implemented explicitly here. Installed MCP server/client2.6.0, AI7.1.16, Playwright1.66.1 and Zod4.6.7 were verified by typecheck and actual protocol/browser/agent execution. [SDK registerTool/schema docs](https://ts.sdk.modelcontextprotocol.io/v2/api/%40modelcontextprotocol/server/server/mcp) support the modern imports/output contract. Prior homework tests/reports are not evidence for HW5.

Final verification passed **44 tests, 0 failures/skips**, both strict typechecks, ESLint, build and a clean install. npm audit reported zero known dependency vulnerabilities at run time. Actual counts, command exit codes and limitations are in [verification/final/README.md](verification/final/README.md), [WBS](TASK_DECOMPOSITION.md) and [AI Failure Audit](AI_Failure_Audit.md). The final machine TAP includes source-approval/denial, actual MCP/IPC/Chromium, secret masking/path/no-write checks, JSX/BOM/CRLF and concurrency, direct bypass denial, human CLI and 15-step budgets. No live language-model/API-provider run, general dynamic-app audit or full WCAG certification is claimed. Fixture Lighthouse scores are reported separately from this service. No other homework or unrelated dirty files were modified.

## Follow-up verification

An additive HW5 section in repository-root AGENTS.md documents this package without changing HW2 permissions. Follow-up WBS tasks 5.1?6.1 cover refreshed integration evidence and controlled fixture Lighthouse measurements; previous verification/final results remain historical. .env.example still lists every supported configuration variable and introduces no approval bypass. New measurements and human consent are recorded only when actually executed.


## Controlled Lighthouse target

`demo/lighthouse-target/page.html` is a separate copy of the intentionally inaccessible `demo/project/page.html`. The earlier `demo/qa-target` and original demo stay intact. This tiny static HTML is an audit input, not a frontend application or a proxy for MCP service quality. The loopback-only test server accepts only its exact Host and GET /qa, /robots.txt and /favicon.ico, with unchanged restrictive CSP/security headers in both stages. Application scripts, forms and remote resources remain disallowed.

After setup/build, `npm run measure:lighthouse -- before fresh-run-id` audits the current fixture through real MCP and runs pinned Lighthouse 13.9.1 on mobile defaults and the desktop preset. Use `after` for a separate stage and always choose a fresh safe run ID; an existing/partial stage is refused. Stage names label when the current source was measured; rerunning ?before? after a fix does not recreate the historical baseline. The matching Chromium is installed by the normal Playwright setup command. Raw reports are generated on the temporary drive to accommodate this host's limited D space, then saved losslessly as .json.gz and .html.gz under verification/<run-id>/<stage>, with source snapshots/hashes, actual commands, summaries and full MCP results. Gzip preserves the report bytes; no category is skipped or score edited.

Decompress a report using Python: `python -c "import gzip,pathlib; p=pathlib.Path('verification/RUN/before/mobile.report.html.gz'); p.with_suffix('').write_bytes(gzip.decompress(p.read_bytes()))"`, then open the HTML. Substitute the actual run ID and stage. JSON can be decompressed the same way. Baseline/fix consent/evidence are recorded in the WBS and AI failure audit as they occur. A prepared external review diff does not invoke the production mutating tool; its invocation and application both require explicit human approval bound to the exact source/operation. Historical review artifacts retain their original awaiting-review state; actual later consent and source-bound execution receipts are stored separately.


Actual follow-up baseline (2026-12-27): mobile and desktop **100/84/100/91** on the separate deliberately inaccessible fixture, not the MCP server. [Reports and scoped patch review](verification/lighthouse-2026-12-27/README.md) retain full lossless reports, MCP findings and source hashes. The session user approved the exact one-file patch. Real source-bound MCP application succeeded, and after mobile/desktop scores are both **100/100/100/100**; the MCP auditor reports zero confirmed violations with one contrast incomplete retained and checked separately using actual rendered colors. Root guidance is committed in f9d9390. The post-approved-fix full suite is 47/47; the earlier focused harness/browser run was 8/8. Subsequent actual results are recorded in the WBS rather than inferred.
