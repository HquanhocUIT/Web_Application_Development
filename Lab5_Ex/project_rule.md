# Project Rules — Lab 5 Exercises

## Scope and workflow

- These rules apply to every exercise under `Lab5_Ex`.
- Before working on an exercise, review its prompt and existing source. Follow the exercise requirements while applying the standards below.
- Work only on an exercise the user has requested. Do not scaffold projects, install dependencies, or change unrelated exercises without a reason tied to the request.
- Do not create `DECOMPOSITION.md` or task decomposition documents unless the user explicitly requests one.

## Development standards

- Use modern, stable React patterns and the language, framework, and tooling required by the exercise. Prefer function components and hooks where appropriate.
- Follow React best practices: keep render logic pure, use immutable state updates, give list items stable keys, keep effects for synchronization with external systems, and derive values during render when they do not need independent state.
- Keep code clear, focused, and maintainable. Use descriptive names, small components and functions, and avoid duplication, unnecessary abstractions, and side effects in reducers or render functions.
- Use semantic HTML and native browser behavior. Add dependencies only when the task requires them and the dependency provides a clear benefit.

## Responsive design and accessibility

- Design for narrow and wide viewports. Avoid rigid dimensions that cause clipping or horizontal scrolling; use flexible layouts and responsive CSS.
- Ensure controls are usable with touch, keyboard, and pointer input, with visible focus states and adequate target sizes.
- Provide accessible names and labels for controls, meaningful alternative text for informative images, sufficient contrast, and appropriate status or error announcements.
- Respect reduced-motion preferences when motion is used.

## Verification and commits

- After completing each task, run the relevant checks for the affected exercise, such as linting, type checking, tests, production build, and manual interaction checks where applicable.
- Report the checks actually run and their results. Clearly identify checks that could not be run and why.
- Commit each completed task after its relevant checks pass. Use Conventional Commits, with a concise type and scope, for example `feat(ex0): add split state contexts` or `fix(ex2): derive pagination during render`.
- Keep each commit focused on the task. Do not stage or commit unrelated changes.
