# HW2 AI failure audit

This is an incremental audit, not a final homework completion claim. Implementation and test failures will be recorded with actual evidence as they occur. Planning-only evidence is preserved in the WBS. No browser accessibility, Lighthouse, live provider or remaining-tool results are claimed for the scanner increment.

## Observed failures

- During SDK documentation revalidation, URLs ending in `.html` returned inaccessible-page errors. Root cause: stale documentation URL forms in planning links. Retried the official extensionless stdio/migration URLs and verified them; package install/typecheck and actual wire tests provide separate compatibility evidence. No application files were affected.

## Remaining verification

See the WBS execution ledger for each task's actual checks. Scanner detection is heuristic; future browser/agent/approval behavior remains unimplemented. No synthetic test outcome establishes that real secrets are absent from an authorized project.

- Initial setup selected older lint dependencies: `npm audit` reported seven moderate development-tool advisories through minimatch. Updating typescript-eslint removed them, but its new visitor-keys dependency then reported the system Node 22.12 was unsupported. Corrected the package runtime baseline to Node 24.12 and selected supported ESLint 10; reused only the existing ignored HW1 runtime executable, without changing HW1. Setup checks are rerun under that runtime before completion.

- Setup verification overlapped an older test process with a clean reinstall, causing temporary missing TypeScript library/type errors. Root cause: failing to await the previous command before replacing node_modules. No application defect was inferred. Waited for both processes, then completed the clean install and sequential typecheck/lint/build/test successfully (2/2 tests). Subsequent dependency mutations and checks are kept sequential.

- WBS 2.1: ESLint rejected control-character regexes in `src/domain/report.ts` and `src/infrastructure/files.ts`. Replaced regex control checks with a shared character-code predicate, retaining rejection behavior. Typecheck, lint, build and all 5 tests then passed.

- WBS 2.2: used an obsolete `context.signal` property; strict SDK types rejected it. Inspected installed declarations and corrected to `context.mcpReq.signal`. A client test also assumed the SDK transport stderr stream was immediately observable; protocol connection passed but its duplicate stderr assertion saw an empty capture. Retained deterministic raw-process stdout/stderr assertions and kept the client test focused on modern negotiation. Final typecheck/lint/build and 8/8 tests passed.

- WBS 3.1: a redundant slash escape in the Bearer regex failed ESLint. Removed the escape without changing matches. Final typecheck/lint/build and 12/12 tests passed, including masked synthetic detection.

## Scanner increment result

WBS 3.2 final checks passed: typecheck, lint, production build through `npm test`, 17/17 tests with no skips, and npm audit with zero known advisories. See [saved actual evidence](verification/scanner.md). Final review added hard-link rejection and credential-like filename masking, tested alongside real Windows junction rejection. The initial contract described a 10-second deadline too strongly: the implementation checks a cooperative elapsed budget and cannot preempt synchronous parsing. Corrected `CONTRACTS.md`, README/evidence limitations, without claiming a hard wall-clock guarantee. Browser, mutation, agent and full-homework acceptance remain unimplemented.

Final staged diff checking reported trailing blank lines in two captured command outputs. The shell command sequence did not stop the initial commit on that failed check. Removed only trailing blank lines, added explicit exit-code gating, reran the staged check and amended the task commit; no test result was changed.

## Full HW2 implementation observations

- WBS 4.2: axe failed its event-listener check under JavaScript-disabled contexts. Changed to a normal context with an additional restrictive CSP (existing policy preserved) and network blocking; target scripts remain disabled. Actual good/bad browser tests passed. Concurrent browser/transport tests also exceeded a former 10s startup timeout; lazy imports, serialized browser execution and a 25s test budget resolved contention without disabling assertions or checks. Typecheck/lint/build and the focused 6-test suite passed.

- WBS 5.1: process.send callback was initially supplied in an incompatible overload position; strict Node types rejected it. Corrected to the fourth callback argument. ESLint then found a redundant initializer in the approval gate; changed to a definitely assigned boolean. Final typecheck/lint/build and 2/2 approval tests passed.

- WBS 6.1: initial compile exposed AI SDK declaration failures under exactOptionalPropertyTypes:true plus incorrect concurrency option naming and approval-content narrowing. Changed only the extra optional-property setting for SDK integration, retained strict:true/skipLibCheck:false, added an independent exact-optional core check, and used installed toolCallConcurrency/native content types. Final dual typecheck, lint, build and 4/4 deterministic agent tests passed.

- WBS 6.2: ForkOptions rejected windowsHide in installed Node types. Used child_process.spawn with hidden window, explicit Node executable and a separate IPC channel, preserving typed framing and cleanup. Dual typecheck/lint/build and 2/2 operator/demo tests passed; demo used no external provider.

- WBS 7.1 review: npm retained the existing development-only MCP client classification even after installing the same package with default save options. Explicitly moved the host dependency to runtime dependencies, tested a clean production-only install and successful real demo, then restored the full installation. No dependency version or application logic changed. Integration review also closed a browser cancellation-result race and repeated-document-navigation allowance; hostile page/cancellation tests and all 32 full-suite tests passed.
