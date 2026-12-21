# Scanner increment verification — 2026-12-21

Scope: WBS 1.1, 1.2, 2.1, 2.2, 3.1 and 3.2. This verifies the typed read-only MCP scanner increment, not all HW2 functionality.

Environment: Windows; Node 24.12.0; npm 10.9.0 invoked through its CLI using Node 24. The existing ignored HW1 Node binary was reused without modifying HW1. System Node 22.12 was insufficient for current lint dependencies. The standalone HW2 lockfile pins MCP server/client 2.6.0, Zod 4.6.7, TypeScript 5.9.3, ESLint 10.17.0 and typescript-eslint 8.76.0.

Final commands ran from `Lab6_HW/HW2` with that Node binary first on PATH. On this Windows installation `node D:/node/node_modules/npm/bin/npm-cli.js` was used instead of the system npm launcher:

| Command | Actual result | Saved output |
| --- | --- | --- |
| `npm ci --ignore-scripts --no-fund` | Passed during 1.2: 107 installed packages; no known advisories | WBS 1.2 ledger; raw install transcript not retained |
| `npm run typecheck` | Passed, including dependency declarations (`skipLibCheck: false`) | [typecheck.txt](typecheck.txt) |
| `npm run lint` | Passed, no reported warnings/errors | [lint.txt](lint.txt) |
| `npm test` | Passed: 17 tests, 0 failed/skipped; includes TypeScript production build | [tests.txt](tests.txt) |
| `npm audit --json` | 0 known vulnerabilities at this run | [npm-audit.json](npm-audit.json) |

All credential material was generated synthetic fixture data. Tests used disposable OS-temp repositories and never scanned actual ignored project secrets. Git fixture creation/commits belong to the test harness; scanner adapters only read. Tree snapshots compare every file's bytes, including `.git/index`, before/after scanner calls. Timestamps/access times are not compared.

Verified behaviors:

- TypeScript AST: typed multiline declarations, object properties, assignment expressions, binding defaults and public secret-like env references. Regex: env/JSON assignments, known credential prefixes and Bearer values. Overlaps deduplicate; placeholders/ordinary safe values are filtered; outputs never contain the synthetic matched values. Syntax failures and finding limits are explicit.
- Git env configurations: clean, staged, unstaged, both staged/unstaged, untracked, ignored, deleted and renamed paths, including spaces. Ignored env values are excluded until explicit opt-in. Nested project roots cannot receive parent/sibling findings. Missing Git context is `unknown`, never claimed clean.
- Safety: traversal/UNC/alternate stream/device-name rejection, real Windows junction escape and hard-link rejection, oversized/binary/invalid-UTF8/unsupported files, subtree isolation, byte/entry/finding/skip limits, cancellation and elapsed-budget errors. Cancellation is cooperative; synchronous parsing is not interrupted mid-operation.
- Actual child process with official MCP client pinned to `2026-07-28`: exact negotiated version and modern era, discovery, one registered tool, `readOnlyHint: true`, validated scanner result, wrong-type/unknown argument rejection, unauthorized root/traversal rejection, request cancellation and subsequent successful call.
- Separate raw child process: legacy opening returns `-32022`, each stdout line parses as an MCP message, diagnostics are on stderr and EOF exits. Startup with malformed private-looking config exits 1, emits no stdout, and gives only a fixed stderr diagnostic. The official client also reported no protocol parsing errors during successful scanner flows.

Known limits: heuristic secret detection can miss dynamic/encoded/unknown formats and can flag non-sensitive literals. No credential is remotely validated. Metadata can reveal project structure; handle reports as sensitive. Excluded files and ignored env content without opt-in remain uninspected; coverage/skips are returned. Portable Node canonicalization cannot eliminate malicious concurrent filesystem replacement; operator-controlled roots are required. The 10-second budget is checked at asynchronous/processing boundaries, not enforced through a preemptive worker. Git processes have separate 3-second deadlines and 1 MiB output limits. Tests ran on Windows only.

Not run/not delivered: live secrets/provider verification, Playwright WCAG audit, proposal approvals/diffs, ToolLoopAgent, root `AGENTS.md` expansion or full HW2 final acceptance. There is no public browser UI or HTTP listener, so browser responsiveness/console checks and Lighthouse scoring do not apply to this increment. Slide 31 source remains unavailable.

Saved lint/typecheck output has trailing blank lines removed for Git whitespace checks; command text/results are unchanged.
