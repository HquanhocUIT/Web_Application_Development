import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const sampleVideo = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const reels = [{
  _id: '65a000000000000000000001', player: 'Himass', stage: 'Quarterfinal',
  label: 'MAP CONTROL', detail: 'North lane · demo', kind: 'map', endorseCount: 2,
  video: { url: sampleVideo, frameRate: 30 },
  telemetry: { fps: 60, verticalRecoilDeg: 0.42, syncOffsetMs: 8 },
}, {
  _id: '65a000000000000000000002', player: 'TanVuu', stage: 'Final',
  label: 'AIM TRACE', detail: 'Tracking sample · demo', kind: 'aim', endorseCount: 4,
  video: { url: sampleVideo, frameRate: 60 },
  telemetry: { fps: 120, verticalRecoilDeg: 0.75, syncOffsetMs: -3 },
}];

test('visible UI has no axe WCAG 2.2 AA violations', async ({ page }) => {
  await page.route('**/api/v2/reels**', (route) => route.fulfill({ json: reels }));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('.reel-video').evaluate((video) => video.pause());
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
