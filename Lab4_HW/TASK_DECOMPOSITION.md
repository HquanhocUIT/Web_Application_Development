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
