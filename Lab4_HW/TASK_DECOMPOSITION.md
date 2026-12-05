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
