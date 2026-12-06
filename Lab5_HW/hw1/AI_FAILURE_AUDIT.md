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
