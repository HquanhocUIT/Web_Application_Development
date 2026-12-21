# Production optimization evidence

Final default Chromium 161 / Lighthouse 13.9.1 run: desktop **84/100/100/100**, mobile **69/100/100/100** (Performance/Accessibility/Best Practices/SEO). The 100 Performance target remains unmet. Main entry: 359105 -> 290672 bytes (19.06% smaller). LCP discovery, image delivery and render-blocking audits pass. Current build/CSP interoperability data is in `build-verification.json`.

Final typecheck/lint/build, 45 client tests, 31 backend tests and 25 Playwright tests passed; terminal transcripts are in `checks/`. Eight current axe reports have zero violations; screenshots are alongside them. JSON data is retained; HTML trailing whitespace and text-log encoding/whitespace are normalized for version control.

`lighthouse/` and the top-level summary/console observations describe the final build. Numbered iteration directories preserve intermediate/rejected builds: 1 Mini/lazy/preload; 2 inline CSS/redundant-gradient experiment; 3 rejected raster artwork; 4 rejected stylesheet encoding mistake; 5 before the malformed-URL guard. The first cold-development preload warning is retained separately. No rejected run is presented as final acceptance.

Separate sibling folders retain the original baseline, GPU-overlap trace, installed-Chrome-159 control and software-renderer control. Controls were intermediate builds and different runtime configurations; their better scores are not substituted for final standard-renderer scores. The software-renderer mobile result was 99/100/100/100; this is a diagnostic, not a standard mobile pass. Exact device/tool/time/configuration and diagnostics are in the JSON/HTML reports. Live providers/content and production deployment remain unverified.
