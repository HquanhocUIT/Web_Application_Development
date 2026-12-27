# Actual HW5 final evidence

Execution completed 2026-12-27 at 14:51:06 UTC (21:51:06 Asia/Saigon), using Node v24.12.0 and npm 11.7.0. These files belong to fresh HW5 execution, not copied HW2 results.

- [commands.json](commands.json): exact arguments/cwd/exit codes and runtime. All six commands exited 0.
- [clean-install.log](clean-install.log): npm ci with scripts disabled in the independent C-drive dependency store, using identical owning package manifests/lockfile. HW5 uses an ignored local junction because D was full; see the audit.
- [typecheck.log](typecheck.log), [lint.log](lint.log), [build.log](build.log): both no-emit checks, ESLint and production compile pass.
- [tests.log](tests.log): explicit Node TAP reporter, 44 passed, 0 failed/cancelled/skipped/todo, duration 105326.5687 ms. Tests include actual Chromium, MCP stdio/IPC and deterministic synthetic-model approval/termination scenarios. No source project was run/evaluated by the scanner or refactor.
- [audit.log](audit.log): actual npm audit JSON, zero known advisories at run time; not a universal security guarantee.
- [summary.json](summary.json): parsed actual final command/test counts; Lighthouse marked inapplicable, not given a fabricated score.
- [review.json](review.json): final source/docs/config/history/scope review, after the test run.
- [source-sha256.json](source-sha256.json): SHA256 of the tested source, tool entries, test/config/lockfile and safe env example; permits comparison with these results. Docs/evidence are excluded to avoid self-referential hashes.

Equivalent suite command after build: node --test --test-concurrency=1 --test-reporter=tap dist/test/*.test.js. The command ledger enumerates every file because the runner used explicit subprocess arguments rather than shell glob expansion.

Read [AI_Failure_Audit.md](../../AI_Failure_Audit.md) for observed failures and limits. [raw-command-logs.zip](raw-command-logs.zip) preserves exact captured command bytes; [log-provenance.json](log-provenance.json) records hashes. Only trailing blank padding was removed from the readable typecheck/lint/build logs to satisfy the Git whitespace check. Other readable logs are byte-identical. The separate earlier BOM failure log has documented encoding/display normalization and an archived intermediate stream; it is not a successful final test run. The service has no frontend; deliberate controlled inaccessible HTML is an audit input, so no Lighthouse report is required or claimed. No live model/provider integration, real user source mutation or complete manual WCAG conformance review was performed.
