# Project Rules — Lab4_HW

These rules apply to the entire `Lab4_HW` project.

## Technology

- Use modern web development standards and current, supported APIs.
- Build the frontend with React, Vite, JSX, and React Router v7.
- If a backend is needed, use Express, Mongoose 8, and `async`/`await` for asynchronous code.
- Do not use deprecated APIs or hardcode secrets. Load sensitive values from environment variables and keep them out of source control.

## Code quality

- Keep components focused, clearly named, and easy to understand.
- Prefer simple, direct solutions. Avoid unnecessary abstractions and overengineering.
- Prefer derived values over duplicated state.
- Avoid validation patterns that create `useEffect` loops; validate from events or derive validation results where practical.

## Accessibility, responsiveness, and performance

- Make every screen responsive across common viewport sizes.
- Meet WCAG 2.2 AA accessibility requirements, including keyboard access, visible focus, semantic markup, and sufficient contrast.
- Aim for a Lighthouse Performance score of 100/100. Measure and address performance costs without compromising correctness or accessibility.

## Task completion

- For each completed task, check the relevant changes and behavior, then create a Git commit for that task.
- Keep changes within `Lab4_HW`; do not modify other labs.
