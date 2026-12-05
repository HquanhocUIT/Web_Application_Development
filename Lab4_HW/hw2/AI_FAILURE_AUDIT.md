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
