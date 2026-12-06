# AI Failure Audit — HW1 Esports Reels

This audit records issues observed while checking the HW1 implementation. Demo player names, telemetry, stages, and evidence tiles remain explicitly simulated data. No claim about a real incident is made.

## 1. Evidence count failed WCAG contrast

**Observed:** Lighthouse Accessibility was 90/100 on the initial mobile and desktop audits. The `color-contrast` audit reported 4.29:1 for the 8px “00 ITEMS” label against its panel background; WCAG AA requires at least 4.5:1 for this text.

**Cause:** The original gray was too close in luminance to the dark panel.

**Before:**

```css
.evidence-count{color:#737a84;font:8px var(--mono);letter-spacing:.08em}
```

**After:**

```css
.evidence-count{color:#9ba3ad;font:8px var(--mono);letter-spacing:.08em}
```

**Verification:** Lighthouse Accessibility rose from 90 to 100 on mobile and desktop. The axe WCAG 2.2 AA scan reports no violations.

## 2. Timeline used an invalid ARIA label

**Observed:** Lighthouse `aria-prohibited-attr` flagged the timeline `div` because it had `aria-label` without a role that supports a name.

**Cause:** The visual timeline was given an accessible name but no semantic role.

**Before:**

```jsx
<div className="timeline-track" aria-label="Round timeline, demo markers at 18 seconds, 42 seconds, and 1 minute 6 seconds">
```

**After:**

```jsx
<div className="timeline-track" role="img" aria-label="Round timeline, demo markers at 18 seconds, 42 seconds, and 1 minute 6 seconds">
```

**Verification:** Lighthouse's prohibited-ARIA finding cleared; the axe scan reports no violations.

## 3. Profile button's accessible name omitted visible text

**Observed:** The axe WCAG scan flagged `label-content-name-mismatch` on the `NX` profile button.

**Cause:** Its `aria-label` replaced the visible text with “Open profile menu,” so the accessible name did not include the visible “NX” text.

**Before:**

```jsx
<button className="avatar-button" aria-label="Open profile menu">NX</button>
```

**After:**

```jsx
<button className="avatar-button" aria-label="Open profile menu for NX">NX</button>
```

**Verification:** The axe WCAG 2.2 AA scan reports no violations.

## 4. Browser test initially reused an unrelated local server

**Observed:** The first Playwright run loaded a different app already listening on port 4174; the test expected the Vanta evidence grid but received a relationship-demo page.

**Cause:** The initial test setup reused any server found at that port, without verifying the application identity.

**Before:**

```js
baseURL: 'http://127.0.0.1:4174',
reuseExistingServer: !process.env.CI,
```

**After:**

```js
baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4189',
```

The test now requires the HW1 Vite server to be started explicitly on port 4189 (or a URL supplied with `PLAYWRIGHT_BASE_URL`).

**Verification:** All five Playwright checks passed against the HW1 app on its dedicated port.

## Verification record

- `npm test`: 9 tests passed.
- `npm run test:browser -- --workers=1`: 5 tests passed in Chrome. Checks covered actual video play state, CSS vertical scroll snap, API-fed telemetry, combined player/stage filters, aborted stale fetch, updated endorsement count, and axe WCAG 2.2 AA.
- `npm run test:concurrency:memory`: 12 concurrent HTTP requests against a temporary MongoDB Replica Set produced one HTTP 200, eleven HTTP 409, `endorseCount=1`, and one stored signature.
- `npm run build`: passed.
- Lighthouse 12.8.2, local production build: mobile Performance 100/100, Accessibility 100/100, Best Practices 93/100, SEO 91/100; desktop Performance 100/100, Accessibility 100/100, Best Practices 96/100, SEO 91/100.

The Lighthouse run used the production Vite preview with the API unavailable, so the measurement covers the frontend shell, fallback sample media, and API error state rather than a database-populated feed. Browser behavior and database concurrency were checked separately as described above. No failed score or test result is omitted from the findings above.

## HW2 — Agentic WebMCP Evidence & Chat Copilot

The dashboard's player names, telemetry, and timeline are simulated. The native WebMCP checks below use only this demo's local values and do not establish facts about any real player or case.

### 1. Visible labels did not match accessible names

**Observed:** The first desktop axe WCAG 2.2 AA scan reported `label-content-name-mismatch` (serious) for the brand link and review-analyst button. The link's `aria-label` replaced its visible `C casework.` text with “Casework home”; the button's label omitted its visible “RA” text.

**Before:**

```jsx
<a className="brand" href="#top" aria-label="Casework home">
  <span className="brand-icon">C</span><span>casework<span className="brand-dot">.</span></span>
</a>
<button className="user-chip" aria-label="Signed in as review analyst">RA</button>
```

**After:**

```jsx
<a className="brand" href="#top">
  <span className="brand-icon" aria-hidden="true">C</span>
  <span>casework<span className="brand-dot">.</span></span>
</a>
<button className="user-chip" aria-label="RA, signed in as review analyst">RA</button>
```

**Cause:** The accessible names replaced or omitted visible label text, which can make speech-input users unable to activate the controls by their visible names.

**Verification:** The repeated axe WCAG 2.2 AA scans report zero violations at desktop 1440×900 and mobile 390×844 after the fix.

### Verification record

- `npm run build`: passed for the production Vite build.
- `npm run typecheck`: passed.
- `npm test`: 9 tests passed, including all three tool results, invalid Zod input, sanitization, prompt-injection rejection, consent denied/missing, consent-before-commit ordering, and AbortSignal cleanup.
- Chrome 158 browser checks against the local app: 8 Human/Agent interface checks passed. Covered unsupported-browser fallback, manual draft consent and Escape/decline behavior, prompt-injection rejection in chat, responsive mobile layout without horizontal overflow, all three tool registrations, telemetry/timeline results, invalid tool input, concurrent consent (only the confirmed draft was committed), and React StrictMode effect cleanup (all 3 registration signals aborted before re-registration).
- Native WebMCP check: Chrome 158 with the local `#enable-webmcp-testing` flag enabled in a temporary isolated profile exposed all 3 tools through `document.modelContext.getTools()` and executed them with `executeTool()`. Read values were FPS stability 97.4 and timeline offset 42 ms; invalid input returned `INVALID_INPUT`; a declined draft returned `CONSENT_REQUIRED` with no state change; an approved draft updated the editor. No external AI agent was connected. Navigating away removed the document's WebMCP context.
- Axe WCAG 2.2 AA: 0 violations on desktop and mobile after the accessible-name fix.
- Lighthouse 12.8.2 on the production preview, Chrome 158.0.8127.89: mobile Performance 100/100 and Accessibility 100/100; desktop Performance 100/100 and Accessibility 100/100. Scores were read from the saved JSON reports. Lighthouse wrote each report successfully; the local process could not terminate its Chrome child (`taskkill` access denied) and was interrupted after report generation.

The native API remains an early-preview feature; the unflagged browser path was also checked and displays the supported fallback state. The WebMCP calls above were direct local API invocations, not a live AI conversation or a connection to verified evidence.

## HW3 — Multi-Room Real-Time Chat

The chat and auth UI was checked using the production Vite build in desktop Chrome and mobile viewport emulation. Live Google, MongoDB Change Stream, Pusher, and Lighthouse runs were unavailable because the workspace has no corresponding credentials/configuration and package registry access was blocked. No service result or Lighthouse score is claimed.

### 1. Desktop drawer layout did not switch to its two-column layout

**Observed:** At a 1280 px viewport, the first browser check measured the open room drawer at the width of the entire chat frame instead of the intended 250 px sidebar. The container query attempted to change the grid on `.chat-frame`, which was itself the named query container; a container query only matches descendants. A second selector-specificity issue left the drawer absolutely positioned after that first correction.

**Before:**

```css
.chat-frame { container-type: inline-size; container-name: chat-frame; }

@container chat-frame (min-width: 600px) {
  .chat-frame { grid-template-columns: 250px minmax(0, 1fr); }
  .rooms-drawer { position: relative; width: auto; }
}
```

**After:** A `.chat-content` grid is nested inside `.chat-frame`; the query styles that descendant and its explicit expanded state. The desktop rule also resets `.rooms-drawer.is-open` at equal selector specificity.

```jsx
<div className="chat-frame">
  <div className={`chat-content${drawerOpen ? ' drawer-expanded' : ''}`}>
    <RoomSidebar />
    <ChatRoom />
  </div>
</div>
```

```css
@container chat-frame (min-width: 600px) {
  .chat-content.drawer-expanded { grid-template-columns: 250px minmax(0, 1fr); }
  .rooms-drawer.is-open { position: relative; width: auto; }
}
```

**Cause:** The initial CSS targeted the query container instead of a descendant and did not override the more specific mobile `.rooms-drawer.is-open` positioning rule.

**Verification:** Chrome measured 599 px content as one column and 600 px as `250px 350px`. At desktop 1280×900, the room drawer measured 250 px and the conversation began immediately after it. Mobile 390×844 and desktop axe WCAG 2.2 AA scans reported zero violations; no horizontal overflow was present.

### 2. Initial accessibility scan found two real markup defects

**Observed:** The first axe scan reported `aria-prohibited-attr` for a `span` with `aria-label` but no role, and `label-content-name-mismatch` for the brand link whose `aria-label` replaced its visible “commonroom” text.

**Before:**

```jsx
<a className="brand" href="#home" aria-label="Common Room home">commonroom</a>
<span className="online-dot" aria-label="2 rooms available" />
```

**After:**

```jsx
<a className="brand" href="#home">commonroom</a>
<span className="online-dot" role="img" aria-label="2 rooms available" />
```

**Cause:** The link's accessible name omitted the visible text, and `aria-label` is not permitted on a generic span without a valid role.

**Verification:** Repeated Chrome axe WCAG 2.2 AA scans at 390×844 and 1280×900 reported zero violations.

### 3. Pusher authorization header callback was initially asynchronous

**Observed during code review:** An initial assistant implementation returned a Promise from `channelAuthorization.headersProvider`. The installed `pusher-js` 8.3.0 implementation calls the provider synchronously and immediately iterates its return value, so an async provider would not attach the Firebase Authorization header.

**Before:**

```js
headersProvider: async () => ({ Authorization: `Bearer ${await getFirebaseIdToken()}` }),
```

**After:**

```js
headersProvider: () => ({ Authorization: `Bearer ${getCachedFirebaseIdToken()}` }),
```

Firebase `onIdTokenChanged` refreshes the cached token before the authenticated user is exposed to the chat UI. The API still verifies every Pusher authorization request.

**Cause:** The callback was written as if `pusher-js` awaited provider results; its source contract is synchronous.

**Verification:** Auth middleware and HTTP endpoint tests pass, and the production build passes. The browser could not make a live private-channel subscription because Pusher/Firebase credentials are absent; real Pusher authorization remains unverified.

### HW3 verification record

- `npm test` in HW1: 9 passed. HW1 browser suite: 5 passed. MongoDB Replica Set endorsement concurrency check: one success, eleven conflicts, one signature and counter.
- HW2 `npm test`: 9 passed; typecheck passed.
- HW3 `npm test`: 5 passed, including HTTP 401 for missing/invalid Bearer tokens on chat and Pusher endpoints; production build passed.
- Chrome checked both room names, mobile/desktop drawer behavior, `aria-expanded`, 599/600 px container widths, ≥44×44 px visible controls, no horizontal overflow, no page errors, and zero axe WCAG 2.2 AA violations at mobile and desktop viewports.
- Lighthouse, live Google OAuth, MongoDB Change Streams, Pusher delivery, 20+ messages over one actual WebSocket, and deployment were not verified. Do not infer scores, live delivery, or URLs from the local checks above.
