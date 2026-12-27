# HW5 three-tool MCP development agent

Work in this package with Node24.12+/npm11.7 and its own npm lockfile. Run npm ci --ignore-scripts, npm run typecheck, npm run lint, npm test and npm run build. The original HW2 core/tests are adapted here, without importing source packages or old verification reports. Exact HW5 tool wrappers and approved source modification are tracked separately in TASK_DECOMPOSITION.md.

Direct stdio: node dist/src/server.js, or npm start --silent. stdout is MCP frames only; diagnostics/prompts use stderr/IPC. Configure HW5_PROJECT_ROOTS and HW5_AUDIT_ROUTES as narrow operator-owned mappings in the shell; no dotenv loader is implied. Direct clients without a trusted approval host fail closed on proposals. npm run qa -- --demo uses controlled fixtures and a deterministic model; it is not a live-provider receipt. Noninteractive confirmation denies. Never configure real secrets in the fixture projects.
