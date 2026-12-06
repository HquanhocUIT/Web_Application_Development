# Project Rules — Lab5_HW

These rules apply to all three Homework projects in `Lab5_HW`.

## Technology

- Use React and Vite for frontend projects, Express 5 for backend APIs, and Mongoose 8 for MongoDB integration.
- Use supported APIs and current versions compatible with these standards.

## Code quality and state

- Keep code simple and components focused, clearly named, and easy to understand. Avoid unnecessary abstractions and overengineering.
- When global state is needed, use separate State and Dispatch Contexts (Split State/Dispatch Context) so consumers only subscribe to the context they need.
- Prefer pure derived values over duplicated state. Do not use `useEffect` to calculate data that can be derived during rendering or in a memoized pure calculation.
- Use `async`/`await` for asynchronous code. Clean up side effects such as event listeners, timers, subscriptions, and resources. Use `AbortController` to cancel fetches or other abortable asynchronous work when appropriate.

## Secrets and configuration

- Never hardcode secrets or credentials in source code.
- Provide a `.env.example` with required variable names and safe placeholder values; never put real secrets in it.
- Ensure `.env` files containing local secrets are ignored by Git.

## Accessibility, responsiveness, and performance

- Make all interfaces responsive across common viewport sizes.
- Meet WCAG 2.2 AA, including semantic markup, keyboard access, visible focus indicators, and sufficient color contrast.
- Aim for a Lighthouse Performance score of 100/100. Address measurable performance costs without compromising correctness or accessibility.

## Task completion and project boundaries

- After completing each task, check the relevant changes and behavior, then create a Git commit for that task.
- Keep work within `Lab5_HW`; do not modify any earlier Lab projects.
- Preserve the existing order of the three Homework projects. Do not reorder them.
