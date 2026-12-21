# HW2 implemented tool and execution contracts

The assignment and [project rules](../project_rules.md) govern this package. Exact tool names and schemas are in `src/domain`; all MCP inputs and structured outputs are Zod-validated. Unknown properties are rejected. Part 2 Slide 31 was not found in inspected materials.

## Local authorization and read-only tools

`HW2_PROJECT_ROOTS` maps public IDs to explicitly authorized absolute directories, canonicalized at startup. No default root or volume root. Callers select IDs and safe relative paths but cannot widen configuration. `.env` metadata is in scope; ignored env contents require per-call opt-in. Canonical checks, unsafe-segment/link/junction/hard-link rejection and file/entry/byte/time bounds apply. No scanner adapter writes, executes source, sources env files, contacts credential providers or modifies Git/index. Read-only Git arguments are fixed arrays with optional locks/fsmonitor/hooks disabled.

`scan_env_secrets({projectId,directory?,includeIgnoredEnv?})` returns typed masked findings, source locations, env Git states, coverage/skips and limitations. Assignment and known-format regexes supplement TypeScript AST literals/public refs. Values are `[REDACTED]`; no snippets or exceptions are returned. Recognized secret-like path segments are masked. Detection is heuristic and does not establish credential validity or absence.

`HW2_AUDIT_ROUTES` maps IDs to exact safe read-only HTTP(S) URLs on literal loopback addresses, with no credentials/query/fragment. `{}` disables browser targets. `audit_wcag_route({routeId,viewport?})` supports mobile/tablet/desktop. One initial main-document GET is allowed; no redirect/repeated navigation/remote subresource/frame/POST/form/download. Isolated contexts add restrictive CSP preserving original policy, block target scripts/service workers and close on success/error/cancel/deadline. Trusted inspector/axe code runs through Playwright, never model-provided JavaScript. Operators must ensure configured GET routes themselves are non-mutating.

Audits use supported ARIA snapshots, axe WCAG 2/2.1/2.2 A/AA checks and DOM/Tab observations. Returned tree data has roles, name-presence and heading levels only. Findings have stable per-report IDs, rule/criterion, engine, evidence location, static summary and violation/review/incomplete status. No raw page labels/values/HTML/selectors are sent to the model. Heading order, reflow and small-target exceptions are review items. Automation cannot certify complete AA conformance or assess blocked dynamic states.

## Proposal boundary and human approval

`propose_a11y_patch({projectId,path,auditId,findingId,before,after})` is deliberately mutating (`readOnlyHint:false`). It requires a recent server-issued verified finding, bounded allowed frontend source, unique changed fragment and safe source/context. A SHA-256 source version is produced with the standard Node library for equality checks, not as a custom security protocol. The whole edit/target/evidence/version is included in a strict preview.

Before diff execution, `ApprovalGate` requires an explicit trusted local operator decision. The local parent process receives a separate Node IPC request; MCP/stdin/tool args/page/model content never carry authority. Direct stdio without that channel denies. Only matching pending request IDs are accepted. Denial, disconnect, timeout, cancellation, absent/headless channel, stale source, changed binding or reused permit fails closed; denied bindings do not automatically re-prompt. The provided CLI asks a human to type the exact APPROVE-id phrase, and never auto-approves. Tests inject synthetic consent ports and label that simulation.

Approval is single-use with a 60s lifetime; source is reread immediately before permit consumption. Audit evidence is server-issued, bounded to 20 retained reports and expires after 5 minutes. Approved execution generates only an in-memory unified diff; `applied:false` is invariant. No source application, artifact saving, package install, shell, formatter or Git mutation tool exists. Secret-like source/input values/control characters are conservatively rejected. A human must verify that the source corresponds to the route/finding and that the patch is correct.

The parent process is a trusted local operator host, not an adversarial remote principal. A process owner can replace its own host/program; the system does not claim to stop that. External clients with only protocol access cannot self-assert approval. Never replace a real production consent callback with the fixture auto-approval adapters used in tests.

## Agent, transport and budgets

Native AI SDK 7 `ToolLoopAgent` uses `stopWhen:isStepCount(15)` and `toolApproval:{propose_a11y_patch:'user-approval'}`. Read-only tools run autonomously. The session owns history and rejects caller-supplied approval messages; a separate native human decision precedes proposal invocation, then the server's bound approval precedes execution. These are two explicit stages. Cumulative step accounting survives resumes; an exhausted fifteenth-step proposal is left unexecuted. Tool calls are serialized, capped at 45 and bounded by a 60s signal. Denied native requests are memoized.

Modern stdio is selected explicitly with `serveStdio(...,{legacy:'reject'})`; test clients pin 2026-07-28. All diagnostic/error text is fixed/redacted stderr; stdout is only MCP framing. The standalone QA CLI prints its own JSON and is not an MCP stdio endpoint. Custom host framing uses SDK parsing, a UTF-8 decoder and 10 MiB buffer bound. Parent approval traffic uses IPC, separate from stdin/stdout. Provider keys are filtered out of child environment. There is no Streamable HTTP MCP listener; any future HTTP transport requires exact localhost Origin/Host validation and new tests.

Scan limits: 2,000 entries, 256 KiB/file, 4 MiB accepted bytes, 500 findings, 200 retained skips, cooperative 10s elapsed budget. A read can probe one extra byte to detect concurrent growth. Git has 3s/1 MiB subprocess bounds. Browser inspection has 20s cleanup deadline and bounded structural evidence. Synchronous parsing is not preempted; portable path checks cannot eliminate hostile concurrent replacement. Use operator-controlled directories and review incomplete coverage.

Live model use is optional and credentialed; the deterministic demo is explicitly synthetic. No live provider verification or full manual WCAG certification was available. See [verification](verification/final.md).
