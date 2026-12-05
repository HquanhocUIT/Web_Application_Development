# TASK DECOMPOSITION — HW1 Photo Gallery

Scope: track implementation and verification for `Lab4_HW/hw1`.

## Task 1: Initialize React Vite and Photo Gallery UI

**Status: Complete**

Create the React + Vite + JSX application in `hw1` and build the responsive Photo Gallery interface with clear, simple components.

**Acceptance criteria**
- The app starts using the documented development command.
- Gallery images and their category labels render in a responsive layout.
- UI components are understandable and use no deprecated APIs or hardcoded secrets.

## Task 2: Category Filter and Deep Linking with `useSearchParams()`

**Status: Complete**

Add category filtering and synchronize the selected category and photo ID with the URL using React Router v7 `useSearchParams()`.

**Acceptance criteria**
- Selecting a category shows only matching images; an all-categories option restores the full gallery.
- The URL query parameters reflect category and photo selection and can initialize the gallery on page load or refresh.
- Direct links and browser back/forward preserve the expected filter and photo selection.
- Invalid or repeated category/photo parameters fall back safely and show a helpful notice.

## Task 3: Native HTML5 Dialog Lightbox and Accessibility

**Status: Complete**

Use a native HTML `<dialog>` lightbox for viewing an image, with accessible open, close, and keyboard interactions.

**Acceptance criteria**
- A `photoId` deep link opens its matching photo; close control and Escape remove only `photoId`, retaining `category`.
- Native modal behavior, a focus trap, focus restoration, arrow-key photo navigation, accessible names, and meaningful alt text work.
- Responsive dialog controls, visible focus, and WCAG 2.2 AA contrast and interaction requirements are maintained.

## Task 4: Testing, Lighthouse 100/100, and `AI_FAILURE_AUDIT.md`

Verify the completed Photo Gallery behavior, measure Lighthouse performance, address findings, and record observed issues and fixes in `hw1/AI_FAILURE_AUDIT.md`.

**Status: Complete**

**Acceptance criteria**
- Gallery filtering, query-string deep links, dialog behavior, keyboard access, and responsive layouts are checked.
- Mobile and desktop Lighthouse category scores and key performance metrics are recorded in `hw1/AI_FAILURE_AUDIT.md`.
- `hw1/AI_FAILURE_AUDIT.md` documents observed findings, causes, fixes, and measured outcomes without invented failures or scores.
- Production build and gallery, deep-link, dialog, keyboard, and responsive behavior checks pass.
- Lighthouse Performance reaches 100/100 on both mobile and desktop; Accessibility, Best Practices, and SEO also reach 100/100.
- The production build and gallery, deep-link, dialog, keyboard, and responsive behavior checks pass, and the work is committed.

---

# TASK DECOMPOSITION — HW2 Full-Stack Interactive Card-Swipe Deck

Scope: track implementation and verification for `Lab4_HW/hw2`.

## Task 1: Initialize Frontend and Card Swipe UI

**Status: Complete**

Initialize the React + Vite + JSX frontend in `hw2` and build the responsive card-swipe deck interface.

**Acceptance criteria**
- The app starts with its documented development command and renders a responsive card deck.
- Sample profile cards show a photo, name, age, description, and interests in a responsive layout.
- Like, pass, swipe-up, undo, and session score controls render with semantic, accessible labels.
- The production build completes successfully.

## Task 2: Keyboard/Pointer Events, LIFO Undo, and Derived Score

**Status: Complete**

Implement equivalent keyboard and pointer actions, last-in-first-out undo, and a score derived from deck decisions.

**Acceptance criteria**
- ArrowLeft dislikes, ArrowRight likes, ArrowUp swipes up, and Backspace undoes; held-key repeats do not skip cards.
- Mouse and touch pointer swipes use a 50px threshold and choose the action from the swipe direction.
- History is a LIFO stack; undo restores the last profile, safely handles empty history, and decisions stop at the end of the deck.
- Score and action totals are derived from history with `reduce()`; likes add 10 points and other decisions subtract 5.
- Swipe logic checks and the production build pass.

## Task 3: Express + Mongoose 8 Backend and API Integration

**Status: Complete**

Build the backend API with Express and Mongoose 8, then connect the frontend to its persistence endpoints.

**Acceptance criteria**
- Profile and swipe Mongoose 8 models support validated profiles and persisted swipe decisions.
- `GET /api/profiles` uses `find().lean()`; POST swipe, history read, and last-swipe undo routes use async/await and try/catch.
- Frontend loads profiles/history from the API, persists choices and undo, and presents loading and error states.
- `MONGODB_URI` comes from the environment; `.env.example` documents local MongoDB and `.env` is ignored.
- API route checks, a standalone MongoDB persistence integration check, and the production build pass.

## Task 4: Testing, Lighthouse 100/100, and AI Failure Audit

**Status: Verified; mobile Performance target remains 99/100**

Verify the complete card-swipe experience, measure Lighthouse, address findings, and record observed failures and fixes in `hw2/AI_FAILURE_AUDIT.md`.

**Acceptance criteria**
- Keyboard/pointer actions, LIFO undo, derived score, API persistence, and responsive behavior are checked.
- Production build and mobile/desktop Lighthouse Performance and Accessibility results are recorded accurately.
- `hw2/AI_FAILURE_AUDIT.md` documents only observed issues, their causes, fixes, and measured results.
- Desktop Lighthouse Performance reaches 100/100; the measured mobile score is 99/100, so the mobile score acceptance criterion remains unmet.
- The verified work is committed; the recorded results distinguish checks that passed from the unmet mobile score target.

---

# TASK DECOMPOSITION — HW3 Full-Stack Esports Fair-Play Appeal Tribunal

Scope: track implementation and verification for `Lab4_HW/hw3`, following `project_rules.md`.

## Task 1: Frontend UI, Dossier Routing, and Derived Matrix

**Status: Complete**

Initialize React + Vite + JSX with React Router v7 and build the responsive tribunal interface with sample dossiers.

**Acceptance criteria**
- Dossier list and detail views have clear navigation; direct URLs, refresh, Back/Forward, and unknown dossier routes behave safely.
- `FairPlayAppealPortal.jsx` renders the Himass and TanVuu dossiers at `/dossier/:playerID`; `computeMatrix()` derives the displayed comparisons from `dossierData` and is memoized with `useMemo()`.
- Each dossier presents its case summary and evidence with semantic markup, visible focus, and accessible keyboard navigation.
- All dossier names, values, and evidence labels are clearly marked fictional UI examples, not allegations or records about real people.
- The matrix is derived directly from dossier data and applicable rules, without duplicated state or invented scoring rules.
- Components remain simple and focused; the production build passes.

## Task 2: Appeal Form, Context, and Zero-Drift SLA Timer

**Status: Implemented; database round-trip verification pending**

Implement the appeal form, shared appeal data through React Context, and a deadline-based SLA timer.

**Acceptance criteria**
- The form has accessible labels and error messages; event-based or derived validation prevents invalid submissions without useEffect validation loops.
- Context shares appeal data across relevant views without duplicating derived validation or matrix state.
- Remaining SLA time is derived from an absolute deadline and `Date.now()`; it does not decrement a stored counter.
- On `visibilitychange` back to a visible tab, the timer requests the authoritative deadline from `GET /api/appeals/:appealId`; it retains the last deadline if the API is unavailable.
- Expired deadlines display zero safely; interval and event listener cleanup, keyboard operation, accessible names, validation, and duplicate-submit prevention are checked.

## Task 3: Backend Express, Mongoose 8, and API Integration

**Status: Implemented; MongoDB round-trip unavailable in this runtime**

Build the Express + Mongoose 8 backend for dossiers and appeals, then integrate the frontend with persisted data.

**Acceptance criteria**
- Validated dossier and appeal models support dossier reads and appeal submission/history through documented API routes.
- `POST /api/appeals` returns the persisted appeal ID and SLA deadline; `GET /api/appeals/:appealId` returns the authoritative deadline for tab-resume synchronization.
- Routes use async/await, try/catch, appropriate HTTP statuses, and safe validation; invalid requests and missing dossiers return helpful errors.
- Frontend loading, empty, success, and error states work; saved appeals and their SLA deadlines remain consistent after refresh using persisted server data.
- MongoDB connects through `process.env.MONGODB_URI`; `.env.example` is provided, `.env` stays ignored, and no secrets, deprecated flags, or Mongoose callbacks are committed.

## Task 4: Testing, Lighthouse 100/100, and AI Failure Audit

**Status: Production Performance verified at 100 on mobile and desktop; full persistence and WCAG checks remain outstanding**

Verify the complete tribunal workflow, optimize the production build, and document actual findings in `hw3/AI_FAILURE_AUDIT.md`.

**Acceptance criteria**
- Check dossier route refresh fallback (HTTP 200 for both sample dossiers and an unknown dossier URL), derived matrix and form behavior by source review, SLA arithmetic/expiry tests, API validation errors, and live API health/dossier reads. Appeal persistence after submit and refresh was not exercised.
- Review responsive styles and source semantics, labels, error associations, visible focus, and keyboard controls. This source review does not replace a full browser/assistive-technology WCAG 2.2 AA audit.
- HW3 production build passes; six automated tests pass. Lighthouse 12.8.2 measured production Performance 100/100 on mobile and desktop; mobile Accessibility 96, Best Practices 96, SEO 91; desktop Accessibility 96, Best Practices 100, SEO 91. The 100/100 performance target is met.
- `hw3/AI_FAILURE_AUDIT.md` records the measured reports and remaining verification limits; `hw3/README.md` documents setup and run instructions. Full WCAG 2.2 AA and appeal persistence-after-refresh checks remain outstanding.

---

# TASK DECOMPOSITION — HW4 Situationship Analyzer

Scope: plan the implementation and verification for `Lab4_HW/hw4`, following `project_rules.md`. The analyzer is a fictional relationship state-machine demonstration.

## Task 1: Frontend UI and Finite State Machine

**Status: Complete**

**Progress:** Implemented the Vietnamese responsive interface and explicit four-state reducer. `npm run build` passes.

Build the responsive React + Vite + JSX interface and represent relationship progression with an explicit finite state machine.

**Acceptance criteria**
- The interface presents the current relationship state and available transitions clearly across desktop and mobile layouts.
- State transitions are defined explicitly; invalid transitions do not alter the current state.
- Components are focused, accessible, and use the documented development and production build commands.

## Task 2: Asymmetric Effort Reducer and Derived State

**Status: Complete**

**Progress:** Added immutable effort signals, reducer-driven logging, derived totals and imbalance warning. Four focused logic checks pass; production build passes.

Track each participant's effort through a reducer and derive comparison summaries from recorded actions.

**Acceptance criteria**
- Reducer actions update the correct participant and preserve prior state immutably.
- Effort totals and asymmetry summaries are derived from reducer data without duplicated state.
- Reducer behavior handles empty history and invalid actions safely and has focused checks.

## Task 3: Ghosting Timer, `AbortController`, and Accessibility

**Status: Complete**

**Progress:** Added the five-second absolute-deadline response timer, abort cleanup on scenario/view changes and unmount, labeled message input, and live red-flag alert. Seven logic checks pass; production build passes.

Add the ghosting timeout behavior and safely cancel asynchronous work when the active scenario changes or unmounts.

**Acceptance criteria**
- Timer state is calculated from an absolute timestamp, cleans up scheduled work, and handles expiration safely.
- `AbortController` cancels stale requests or asynchronous scenario work; aborted work does not update the active scenario.
- Keyboard operation, visible focus, semantic labels, status announcements, responsive behavior, and WCAG 2.2 AA are checked.

## Task 4: Testing, Lighthouse 100/100, and AI Failure Audit

**Status: Checks complete; Lighthouse target unverified**

**Progress:** Nine automated tests and the production build pass. Chromium checks covered FSM, effort logging, keyboard form submission, timer cancellation/timeout, labels/status semantics, and 375px layout without horizontal overflow. Contrast samples below 4.5:1 were darkened. Lighthouse could not run because the CLI was unavailable and the npm registry request stalled; mobile and desktop scores are recorded as not measured in `hw4/AI_FAILURE_AUDIT.md`.

Verify the complete analyzer, measure production Lighthouse, and document observed failures and fixes in `hw4/AI_FAILURE_AUDIT.md`.

**Acceptance criteria**
- State transitions, reducer rules, derived summaries, timer expiry/cleanup, abort behavior, and responsive interactions are checked.
- Production build passes; Lighthouse mobile and desktop results are measured and recorded accurately, targeting Performance 100/100.
- `hw4/AI_FAILURE_AUDIT.md` records only real failures, causes, corrections, and measured results; the completed work is committed.

Lighthouse mobile and desktop scores remain unverified in this environment; the Performance 100/100 target is not claimed as achieved.
