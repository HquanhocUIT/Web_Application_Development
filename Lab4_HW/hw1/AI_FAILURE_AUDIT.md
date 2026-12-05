# AI Failure Audit — HW1 Photo Gallery

This file records issues observed in production builds and Lighthouse runs. Scores and metrics below come from Lighthouse CLI 12.8.2 reports; no issues or results have been inferred.

## Observed findings and fixes

| Observed issue | Cause | Fix | Verified result |
| --- | --- | --- | --- |
| A Lighthouse run against the Vite development server scored 55/100 Performance on mobile; its HTML included Vite client and React Refresh scripts. | Lighthouse was measuring the development server rather than the production build. | Use `npm run build` followed by `npm run preview` for production performance audits; README now says which URL to measure. | The final production mobile and desktop Performance scores are both 100/100. |
| Lighthouse production audit reported an error loading `/favicon.ico`. | There was no favicon declaration or local favicon asset. | Added a small local SVG favicon and linked it from `index.html`. | `errors-in-console` passes. |
| Lighthouse reported invalid `robots.txt` because the preview returned the SPA HTML fallback at `/robots.txt`. | No robots file existed in the public assets. | Added a valid `public/robots.txt` with a global allow rule. | `robots-txt` passes. |
| Lighthouse mobile Best Practices scored 96/100; only 51.91% of visible text was considered legible, with several labels at 9–11 px. | Small utility text and category badges used font sizes below 12 px. | Raised the smallest gallery, footer, and dialog text sizes to 12 px. | `font-size` passes with 100% legible text; mobile Best Practices is 100/100. |
| Earlier mobile production runs scored 99/100 Performance with LCP between 2.0 and 2.1 seconds. | The first gallery photo was the LCP resource and was near the score threshold. | Kept its HTML preload and high fetch priority, and retained eager loading only for that first image. | Final mobile LCP is 1.5 seconds and Performance is 100/100. |
| Lighthouse reported a render-blocking stylesheet request and image optimization opportunities during earlier implementation runs. | CSS was emitted separately and source photos were JPEGs. | Inline production CSS and use local WebP gallery images. | The render-blocking CSS and modern image format audits pass. The six WebP files total 210,110 bytes, down from 330,478 bytes (36.4%). |
| The initial JavaScript bundle was 320.28 kB (101.39 kB gzip). | The entry point used data-router APIs not needed for this single route. | Use React Router's `BrowserRouter`, `Routes`, and `Route`. | Final JavaScript bundle is 267.14 kB (85.02 kB gzip). |

## Verification

- `npm run build` — passed. Output: 267.14 kB JavaScript (85.02 kB gzip); production CSS is inlined into the HTML.
- Production preview was measured at `http://127.0.0.1:4173/` with Lighthouse CLI 12.8.2, using the default mobile preset and `--preset=desktop`.
- Both Lighthouse reports scored 100/100 in Performance, Accessibility, Best Practices, and SEO.

| Configuration | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 | 1.2 s | 1.5 s | 10 ms | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0 ms | 0 |

- Deep-link, filter, invalid-query, dialog, keyboard, focus, and responsive behavior checks remain as recorded during the Task 4 verification.
