# HW2 Web-Dev MCP server

This increment implements a strict TypeScript/Zod read-only secret scanner over modern MCP stdio. The accessibility audit, proposal tool and QA agent remain future WBS tasks. See [contracts](CONTRACTS.md) and [WBS](TASK_DECOMPOSITION.md).

Use Node 24.12 or newer and npm from this directory:

```powershell
npm ci --ignore-scripts
npm run typecheck
npm run lint
npm test
npm run build
$env:HW2_PROJECT_ROOTS = '{"demo":"C:/absolute/authorized/project"}'
node dist/src/server.js
```

The operator must authorize every configured directory, including the possibility of reading local configuration. Do not configure a drive root, home directory, or broad repository tree unnecessarily. The server does not load `.env` automatically. `.env.example` documents the only required setting; no service credentials or network services are needed.

Launch through an MCP host with command `node`, absolute argument `.../HW2/dist/src/server.js`, the environment setting above, and protocol pinned to `2026-07-28`. Alternatively `npm start --silent` avoids npm banners; plain `npm start` is unsuitable for protocol stdout. stdout belongs exclusively to MCP; diagnostics go to stderr. No HTTP port is opened.

Call `scan_env_secrets` with `{ "projectId": "demo" }`, optionally `directory` for a relative subtree. Set `includeIgnoredEnv: true` only when you intend to read ignored env contents. Findings use constant `[REDACTED]` values; Git env states and partial coverage are separate from credential findings. The tool cannot write, execute source, validate credentials remotely or select arbitrary roots.

Architecture: domain detection/schema modules; application scan orchestration; injected infrastructure for scoped filesystem/Git; MCP presentation and startup configuration. Adapted patterns from `Lab6_Ex/Ex2` include canonical containment, strict tool registration, stderr diagnostics and real-child client tests. Modern serving replaces its legacy stdio connection. HW1 strict compiler and evidence practices informed setup; no HW1 code or service configuration is modified.

Tests create disposable synthetic repositories/credentials outside the project. Never use a real key to test detection. Verification commands and actual results are recorded in the WBS; unrun future checks are not claimed. No browser UI is delivered, so responsive UI, browser console and Lighthouse scores do not apply to this increment.

Limits and incomplete coverage are explicit. Static detection cannot resolve every dynamically built/encoded credential or certify that a key works. Non-supported/binary/oversized/excluded files and parser/Git failures are reported. Git status is observed without changing the index. Paths can reveal project structure; reports are sensitive even with masked values. Portable Node path checks cannot eliminate concurrent hostile filesystem replacement; scan only operator-controlled directories without concurrent untrusted writers. Runtime environment authorization is local configuration, not multi-user remote authentication.

The package requires Node 24.12+ for the selected current lint tooling. During local verification the existing ignored HW1 Node executable was reused without modifying HW1. On this Windows machine the system npm launcher pins Node 22 despite PATH; verification therefore used Node 24 to invoke `D:/node/node_modules/npm/bin/npm-cli.js` explicitly. A normal installation with Node 24/npm on PATH can use the commands above directly.

Actual incremental evidence is in [verification/scanner.md](verification/scanner.md). Root `AGENTS.md` expansion, browser audit, human-approved proposal and QA agent remain future WBS tasks; this is not a claim that all HW2 requirements are complete.
