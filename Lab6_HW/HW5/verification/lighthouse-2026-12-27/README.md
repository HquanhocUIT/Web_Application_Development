# HW5 controlled Lighthouse QA demonstration

HW5 ships an MCP CLI/service, not a frontend. **Lighthouse is not applicable to the MCP server, tools or agent.** These are actual measurements of a tiny separate static fixture, copied from the intentionally inaccessible demo into demo/lighthouse-target/page.html. Original demo/project and existing demo/qa-target remain unchanged. The baseline harness was configured securely up front; server CSP, Host/method/route restrictions and robots handling are identical before/after.

## Executed baseline

Order: Performance / Accessibility / Best Practices / SEO. Each result is one actual run, not an average or a performance guarantee.

| Stage | Mobile | Desktop | Evidence |
| --- | --- | --- | --- |
| Before | **100 / 84 / 100 / 91** | **100 / 84 / 100 / 91** | [summary](before/summary.json), [MCP result](before/mcp-tool-result.json), [source](before/source.html) |
| After | Not executed: explicit patch consent pending | Not executed: explicit patch consent pending | No after scores or reports are claimed |

Actual Lighthouse 13.9.1, Node v24.12.0 and HeadlessChrome/161.0.0.0 on Windows. Mobile used standard simulated throttling/screen defaults; desktop used --preset=desktop. All four requested categories ran, with no skipped audits or runtime warnings. Mobile fetch time: 2026-12-27T16:36:35.001Z; the exact desktop time, ephemeral authorized loopback URL, browser user agent, full configuration and source hash are in the summary/raw reports. Each measurement uses --headless=new with the normal browser sandbox; security was not relaxed for scores.

Raw reports are saved losslessly as [mobile JSON](before/mobile.report.json.gz), [mobile HTML](before/mobile.report.html.gz), [desktop JSON](before/desktop.report.json.gz) and [desktop HTML](before/desktop.report.html.gz). Gzip reduces disk usage and preserves exact original bytes. The summary records compressed/raw SHA256 and lengths; decompression/hashes were actually checked. Actual [mobile command](before/mobile-command.json) and [desktop command](before/desktop-command.json) retain executable, flags and stdout/stderr. Original uncompressed outputs were also retained in the temporary C-drive folder recorded in summary.json. No report was edited to change findings or scores.

Baseline source SHA256: 2b11ee16282317b81493f6e5ea23d3b5fcc511a02c991058bb6ee57bf495461c. The actual MCP response includes text and structuredContent with violationCount:2 and two finding occurrences (ARIA accessible-name and axe button-name) for the **same** unnamed button, not two separate broken controls. A target-size review item is retained. Diagnostics reported zero console issues, zero blocked requests and no overflow for the controlled static audit. Lighthouse's scored failures were button-name and meta-description; mobile also listed viewport-insight. These are real intentionally-bad test inputs, not invented AI defects in the MCP implementation.

## Exact human review and approval boundary

[proposed.patch](review/proposed.patch), [manifest](review/manifest.json) and [candidate HTML](review/proposed-after.html) are external review artifacts, **not an executed MCP proposal or applied fix**. The candidate reuses the already-existing compatible HW5 QA HTML: it names the same button, adds viewport/description metadata, and gives the existing control visible keyboard focus and 44px dimensions. It does not remove controls or change MCP security. Only demo/lighthouse-target/page.html is in the requested write scope.

The current session explicitly asks for human approval. Root AGENTS.md requires ?explicit human consent before invocation AND an independent approval at the server execution boundary.? Therefore neither propose_a11y_patch nor source application for this review has executed while that decision is pending. Synthetic consent exercised by automated integration tests is **not** treated as permission for this fixture edit. The manifest binds original/updated source hashes and operation; a fresh MCP audit must confirm the same named-button issue before an approved invocation. After a real decision, record its exact scope, gate binding, returned proposal/diff/application and fresh after reports. A historical awaiting-review manifest is not authority by itself.

## Regression and reproduction

The fresh pre-fixture suite passed 44 tests; new harness/report guards and focused real browser/MCP checks passed 8 tests with strict typecheck/lint/build. [WBS](../../TASK_DECOMPOSITION.md) and verification/followup-2026-12-27 contain actual commands/logs. The full suite including both new harness tests passed 46 tests, with zero failures/cancellations/skips/todos; strict typecheck/lint/build and npm audit all passed (zero known advisories). Actual logs are in verification/followup-2026-12-27/task-5-2-full.

After setup/build: npm run measure:lighthouse -- before fresh-run-id. The after stage uses the current source, not a reconstructed baseline; existing/partial stage folders are refused. Use a fresh run ID for new evidence. To inspect compressed HTML, decompress with Python gzip (see main README) and open the resulting report. No live model/provider or authenticated/dynamic app was measured. Automated accessibility, a tiny static page's scores and synthetic consent tests cannot certify complete WCAG conformance, real application performance, MCP server security or live human terminal/assistive-technology interaction.
