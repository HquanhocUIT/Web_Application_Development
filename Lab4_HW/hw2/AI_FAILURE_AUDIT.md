# AI Failure Audit — HW2 Interactive Card Swipe Deck

This audit records observed Task 4 checks and Lighthouse runs only. Lighthouse was CLI 12.8.2 against the Express production build at `http://127.0.0.1:4174/`; the API used a temporary standalone MongoDB 8.2.6 instance for the run.

## Observed issues and fixes

| Observed issue | Cause | Fix | Verified result |
| --- | --- | --- | --- |
| The first Lighthouse run against Vite preview logged failed `/api` requests and remote resource failures. | Vite preview was serving the client without the Express API, and the UI also requested Google Fonts and remote sample photos. | Audited the actual Express production server; removed the external font request and moved sample photos to local WebP files. | Production audit has no console errors. The Vite-only run is not used as the final score. |
| Production mobile Performance first measured 92/100 with FCP 2.3 s and LCP 3.0 s. The stylesheet blocked rendering and Express did not compress built assets. | The initial production path transferred a separate stylesheet and uncompressed JavaScript/CSS; the LCP photo was not locally responsive. | Inline the small production stylesheet, add Express compression, preload the LCP portrait, and serve local responsive 480px/720px WebP portraits. | Final measured mobile Performance is 99/100; FCP 1.2 s, LCP 1.9 s, TBT 30 ms, CLS 0. |
| The initial mobile accessibility audit measured 96/100; a desktop audit identified insufficient contrast for the top-bar note. Lighthouse also found a brand link name mismatch in the initial preview. | Small muted text had inadequate contrast, and the brand's `aria-label` did not match its visible label. | Darkened muted text, increased small utility text sizes, and removed the mismatched accessible name override. | Final mobile and desktop Accessibility scores are both 100/100. |
| Lighthouse reported a missing favicon and invalid/missing `robots.txt` in the initial preview. | The app had no local favicon or robots asset. | Added a small local SVG favicon and a valid `public/robots.txt`. | Final Best Practices and SEO scores are 100/100 on mobile and desktop. |

## Verification

- `npm test` — passed, 7 tests total: keyboard mapping, 50px pointer threshold/direction, LIFO undo and empty history, deck end behavior, derived score, API validation/routes, and Mongoose schema validation.
- MongoDB integration — passed against temporary standalone MongoDB 8.2.6: `GET /api/profiles`, `POST /api/swipe`, `GET /api/swipe/history`, disconnect/reconnect Mongoose and read the saved history again, `DELETE /api/swipe/history/last`, and verify history is empty. This exercised the real Mongoose models and routes without requiring a replica set. The temporary tool and data were not committed.
- `npm run build` — passed. Vite emitted a 9.85 kB HTML file (3.30 kB gzip) with inline CSS and a 268.70 kB JavaScript bundle (85.28 kB gzip). The six local WebP files total 382,200 bytes.
- Lighthouse ran on the Express production server with the default mobile preset and `--preset=desktop` for desktop.

| Preset | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 99 | 100 | 100 | 100 | 1.2 s | 1.9 s | 30 ms | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0 |

The mobile Performance result is one point below the requested 100/100 target. This audit records the observed 99/100 result rather than claiming the target was reached.

HW1 audit content remains in `../hw1/AI_FAILURE_AUDIT.md` and was not modified.

## Follow-up: database setup and production startup

These observations come from the subsequent local setup session. They do not replace the Lighthouse measurements above.

| Observed issue | Cause | Fix | Verified result |
| --- | --- | --- | --- |
| The deck displayed an unreadable API response; local checks found no listener on ports 27017 or 3000. | The initial configuration pointed to local MongoDB, but MongoDB was not installed. Without a database connection, the API does not start. | The user configured MongoDB Atlas in the ignored `.env` file instead of installing a local database. | The user supplied logs confirming the MongoDB connection and HTTP listener, followed by a screenshot of the production UI showing three saved decisions and a derived score of -15. This confirms startup and history loading, not a new complete persistence test. |
| Visiting the API server root returned `{"error":"Route was not found."}`. A supplied PowerShell environment command also failed in CMD. | Serving the built frontend requires production mode; the documented shell-specific command was unsuitable for CMD. Later empty `netstat` output and connection-refused `curl` output also showed that no server was running at those times. | Added `npm run server:production`, which sets production mode before importing the server, and documented building and keeping that server terminal running. | A local check with a stubbed database connection verified that the production root returns HTML with status 200. The user's final browser screenshot confirms that the production UI loads at `http://127.0.0.1:3000/`. |
| The startup callback could print `listening` even when opening the HTTP port failed. | Express 5 passes a listen error into the callback; the original callback ignored that argument. This is a confirmed code defect, but it does not establish why every earlier browser request failed. | Await the listen callback, reject on errors, disconnect Mongoose after startup failure, and log database connection progress. Limit server selection to 15 seconds. | An occupied-port check with a stubbed database connection verified `EADDRINUSE`, exit code 1, and no success message. A separate startup check verified HTML 200 when the port was available. |

Follow-up checks: `npm test` passed all 7 existing tests, and `npm run build` passed. The real `.env` is ignored and is not tracked by Git.

The user's Lighthouse screenshot at `http://localhost:5173/` showed Performance 61, Accessibility 95, Best Practices 96, and SEO 100. That was a Vite development-server result; it does not establish production scores. No new production Lighthouse report was supplied or completed during this follow-up. The last recorded production measurements remain mobile Performance 99/100 and desktop Performance 100/100, from the earlier temporary-database run. A mobile production score of 100/100 remains unverified.
