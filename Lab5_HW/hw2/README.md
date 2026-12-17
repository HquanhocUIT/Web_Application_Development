# HW2 — Evidence and Appeal Copilot

Run `npm install` then `npm run dev`. Validate with `npm test`, `npm run typecheck` and `npm run build`.

The dashboard and local copilot use explicitly simulated data. Drafting requires visible confirmation and produces an unsaved editable draft. No external AI provider or appeal submission is connected.

| Human interface | Agent interface |
| --- | --- |
| Profiles, telemetry and timeline | `queryEvidenceTelemetry` and `compareBanTimeline`, read-only |
| Editable draft with Confirm/Decline and keyboard focus management | `draftCommunityAppeal`, strict Zod/JSON-schema validation, injection rejection and consent gate |
| Unsupported browsers retain the full human interface | `document.modelContext`, with legacy detection and registration AbortSignal cleanup |
| Draft remains local to the page | `llms.txt` and `robots.txt` describe the demo |

Verified 17 December 2026: 9/9 tests, typecheck/build, native Chrome tool discovery/execution and denied/accepted consent, responsive checks, zero axe WCAG AA violations, and desktop Lighthouse 100/100/100/100. Native preview checks used an isolated experimental browser; normal Chrome fallback was checked separately.

See [current review](../TASK_REVIEW.md), [audit](../AI_FAILURE_AUDIT.md), [report](../reports/HW2_Bao_cao_kiem_thu.docx), and `../evidence/hw2-native-webmcp.json`.
