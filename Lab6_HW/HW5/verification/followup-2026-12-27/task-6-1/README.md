# HW5 final follow-up verification

Actual clean-install revalidation completed on 2026-12-27; exact UTC timestamps are in commands.json. Node v24.12.0/npm 11.7.0. All six commands exited 0: independent owning-lockfile npm ci --ignore-scripts --no-audit in the C-drive store, both strict no-emit configs, ESLint, build, full Node TAP suite and npm audit.

- [commands.json](commands.json): actual executable arguments, cwd, versions and timestamps. The install used byte-identical owning manifests/lockfile; HW5's ignored junction points only to its own store.
- [tests.log](tests.log): **47 passed, 0 fail/cancel/skip/todo**, 115039.5785 ms; actual headless Playwright/MCP/IPC/native-agent and unit/integration cases. [summary.json](summary.json) parses actual outcomes, not targets.
- [clean-install.log](clean-install.log), [typecheck.log](typecheck.log), [lint.log](lint.log), [build.log](build.log), [audit.log](audit.log): current passing outputs; zero known dependency advisories is time-specific.
- [raw-logs.zip](raw-logs.zip) and [log-provenance.json](log-provenance.json): exact captured command bytes and hashes; only EOF blank padding was normalized in readable copies.
- [scan-tool-result.json](scan-tool-result.json), [tool-schema-review.json](tool-schema-review.json): supplementary actual MCP synthetic-only masked scan, typed structuredContent/text parity, annotations, no approval prompts, unchanged files/index and rejected traversal. No real ignored credentials were inspected.
- [source-sha256.json](source-sha256.json): actual source/config/test/fixture hashes; docs/evidence excluded to avoid circular inventories. [review.json](review.json): source/config/consent/report/archive/history/scope/link checks.

[Actual before/after Lighthouse workflow](../../lighthouse-2026-12-27/README.md): fixture mobile/desktop 100/84/100/91 before and 100/100/100/100 after the real user-approved one-file MCP application. Service itself has no frontend, so Lighthouse is not applicable to the MCP server. One axe contrast incomplete is retained; computed-color/keyboard/reflow/console checks are separate evidence, not full WCAG certification.

Deterministic models and most test consent are synthetic. The exact session-user fixture decision and actual applied:true MCP receipt are real and explicitly separate. No live provider, dynamic/authenticated app, human terminal/assistive-technology conformance or general application/traffic performance result is claimed. Existing reports and unrelated dirty work were preserved. See the main README, WBS and AI failure audit for setup and limits.
