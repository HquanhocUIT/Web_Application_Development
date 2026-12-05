# AI Failure Audit — HW1 Photo Gallery

This audit records issues observed while building and measuring the app. No functional gallery defects were observed in the checks below.

## Observed findings

| Observed issue | Cause | Fix | Verified result |
| --- | --- | --- | --- |
| Initial mobile Lighthouse run scored 96/100 Performance. The LCP photo was not discoverable from the initial HTML. | The image URL was first exposed after the client rendered the React gallery. | Added an HTML preload with high fetch priority for the first photo. | The LCP discovery audit passes; final measured mobile LCP is 2.1 s. |
| Lighthouse reported a render-blocking CSS request with an estimated 150 ms saving. | The production stylesheet was a separate request even though the page is client-rendered. | Inline the built stylesheet into `index.html` during production build. | The render-blocking audit passes; mobile Performance improved from 98 to 99 in the measured runs. |
| Lighthouse reported image-format and image-delivery opportunities. | Gallery photos were JPEG files despite being local and already small. | Converted all six images to local WebP files and updated their references. | Combined image size decreased from 330,478 bytes to 210,110 bytes (36.4%); `uses-optimized-images` and `modern-image-formats` pass. |
| The initial JavaScript bundle was 320.28 kB (101.39 kB gzip). | The entry point used data-router APIs that the app did not need. | Use `BrowserRouter`, `Routes`, and `Route` for the existing route. | Final JavaScript bundle is 267.14 kB (85.02 kB gzip). |

## Verification

- Production build: `npm run build` — passed.
- Browser checks: category filters and URL updates, direct photo links, invalid query fallback, Back/Forward, native dialog open/close, Escape, arrow navigation, focus wrapping/restoration, and 390 px/desktop grid layouts — passed.
- Lighthouse CLI 12.8.2 against the production preview (`http://127.0.0.1:4173/`), Performance and Accessibility categories:

| Configuration | Performance | Accessibility | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile (default Lighthouse preset) | 99/100 | 100/100 | 1.2 s | 2.1 s | 10 ms | 0 |
| Desktop (`--preset=desktop`) | 100/100 | 100/100 | 0.3 s | 0.5 s | 0 ms | 0 |

**Open acceptance item:** mobile Performance is 99/100, so the requested 100/100 mobile target has not been achieved. The score and remaining gap are reported as measured; no score has been inferred or rounded up.
