# Lab6_HW Project Rules

These mandatory rules apply to HW1 through HW6 under `Lab6_HW` and to every future implementation or revision of those homeworks. Follow the repository's `AGENTS.md` as well. This rules-only change does not authorize homework implementation.

## 1. Requirements, reuse, and scope

- Read the homework assignment and its acceptance criteria before planning or coding. Implement all stated requirements; do not invent missing requirements or silently substitute features. Record unresolved requirements as blockers.
- Inspect previous labs for compatible components, domain logic, API patterns, configuration, and tests before writing replacements. Reuse and adapt compatible code while preserving required behavior and satisfying these rules.
- Useful starting points include `../Lab3_HW` for React and TypeScript patterns, `../Lab4_HW` for component and API organization, `../Lab5_HW` for homework workflows and evidence, and `../Lab6_Ex` for authentication, uploads, MCP, and regression checks. Select code according to the actual assignment, not this list alone.
- Verify reused code against the target homework's dependencies, interfaces, security requirements, strict TypeScript settings, and tests. Previous-lab results do not establish correctness or quality for a new homework.
- Modify only the homework currently authorized and its directly required documentation within `Lab6_HW`. Do not modify unrelated homeworks, previous labs, or unrelated working-tree changes. Copy or adapt reusable code into the authorized homework rather than editing its source lab.

## 2. Work Breakdown Structure before implementation

- Create `TASK_DECOMPOSITION.md` in each homework's directory before implementing that homework.
- Use a hierarchical Work Breakdown Structure (WBS) with numbered deliverables and small, independently verifiable tasks. Map every homework requirement to a WBS task.
- For each task, record its ID, scope, dependencies, acceptance criteria, planned verification, and status. Use `Not started`, `In progress`, `Blocked`, and `Done`; explain blockers explicitly.
- Include setup, implementation, integration, security, accessibility, responsive behavior, testing, measurement where applicable, and required documentation in the WBS.
- Plan only from requirements actually available. Keep unimplemented tasks marked `Not started`; do not claim implementation progress in a planning document.

## 3. Incremental execution and Git commits

1. Select one ready WBS task and mark it `In progress` before changing its implementation.
2. Complete that task within its stated scope, including relevant documentation.
3. Run meaningful checks appropriate to the task: typecheck, lint, unit or integration tests, build, and browser or accessibility checks as applicable. Documentation-only tasks require content and diff review.
4. Record the actual commands, outcomes, evidence locations, and any limitations in the WBS or linked verification notes. Fix failures before marking the task `Done`; otherwise record its incomplete or blocked status.
5. Update the WBS status and create a focused Git commit after each completed task, including its implementation, documentation, and WBS update. Reference the WBS task ID in the commit message.
6. Inspect the diff and staged file list before committing. Stage only authorized files and preserve unrelated work. Complete the test, status update, and commit cycle before starting the next task.

## 4. Architecture and TypeScript

- Use clean architecture with clear boundaries between presentation, application use cases, domain logic, and infrastructure such as HTTP, storage, and external services. Keep domain logic independent of UI and service SDKs; inject infrastructure dependencies where needed.
- Keep modules and components focused, names clear, and abstractions proportional to the homework. Prefer pure derived data and immutable state updates; clean up subscriptions, timers, listeners, and asynchronous work.
- Use TypeScript for application code with `strict: true` in the applicable TypeScript configuration. Run typechecking explicitly; a bundler build alone is not proof of type safety.
- Define types at module and API boundaries. Validate untrusted runtime data, narrow `unknown`, and avoid unchecked casts, unjustified `any`, or suppression directives used to hide errors. Adapt reused JavaScript application logic to strict TypeScript.
- Use the owning package's manifest, lockfile, and declared scripts. For packages with `package-lock.json`, use npm and `npm ci`; keep dependency changes compatible and scoped to the homework.

## 5. Secure coding and configuration

- Validate inputs at trust boundaries, enforce authentication and authorization on the server, use safe database operations, and return useful errors without exposing sensitive information.
- Apply protections appropriate to the implemented feature, including safe rendering, upload validation, request limits, restricted origins, and safe handling of external URLs and tool inputs.
- Never hardcode secrets or commit credentials, tokens, private keys, or secret-bearing `.env` files. Keep privileged credentials on the server and redact sensitive values from logs and evidence.
- Load configuration from environment variables. Frontend build variables are public; never use them to store server secrets.
- Provide `.env.example` with every required variable, safe placeholders, and an explanation of which values are public or server-only. Ignore local secret files in Git.

## 6. UI, accessibility, and quality targets

- Build responsive interfaces for mobile, tablet, and desktop. Verify representative viewport sizes, including narrow mobile screens, and prevent unintended horizontal overflow or inaccessible controls.
- Meet WCAG 2.2 AA. Use semantic HTML, accessible names and labels, keyboard access, visible focus, sufficient contrast, accessible error messages, appropriate focus management, and reduced-motion support.
- Combine automated accessibility checks with manual keyboard and interaction review. A Lighthouse score or automated scan alone does not establish WCAG conformance.
- Deliver zero browser console warnings and errors during the verified user flows. Fix causes rather than suppressing diagnostics, and check development and production behavior where applicable.
- Target Lighthouse **100 Performance / 100 Accessibility / 100 Best Practices / 100 SEO** wherever applicable. Measure relevant production pages and mobile/desktop configurations; preserve actual reports and record the URL, tool version, configuration, and run date.
- If a category or audit is inapplicable, explain why. If a target is missed, report the measured score, remaining issues, and blockers honestly; never present a target as an achieved metric.

## 7. Required documentation and honest evidence

Each homework must include these files before completion:

- `README.md`: requirements and implemented scope, architecture and reused-code sources, prerequisites, setup and environment configuration, actual run/build/test commands, verification results, and known limitations.
- `.env.example`: documented configuration names and safe placeholder values; if no environment variables are required, state that in a comment.
- `TASK_DECOMPOSITION.md`: the WBS, current task statuses, acceptance criteria, and links to verification evidence.
- `AI_Failure_Audit.md`: observed AI mistakes or failed attempts, their impact and cause, corrections, and actual verification results. If no failures were observed, state that without inventing examples.

Never fabricate tests, test runs, metrics, screenshots, logs, implementation claims, or other evidence. Distinguish planned, executed, passed, failed, skipped, and blocked checks. Identify fixtures, mocks, simulated services, and integrations that were not tested live. Do not reuse earlier lab reports as proof of a new homework's results. Mark work complete only when its acceptance criteria are supported by recorded verification.
