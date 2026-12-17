import { expect, test } from '@playwright/test';

const sampleVideo = '/media/flower.mp4';
const reels = [
  {
    _id: '65a000000000000000000001', player: 'Himass', stage: 'Quarterfinal',
    label: 'MAP CONTROL', detail: 'North lane · demo', kind: 'map', endorseCount: 2,
    video: { url: sampleVideo, frameRate: 30 },
    telemetry: { fps: 60, verticalRecoilDeg: 0.42, syncOffsetMs: 8 },
  },
  {
    _id: '65a000000000000000000002', player: 'TanVuu', stage: 'Final',
    label: 'AIM TRACE', detail: 'Tracking sample · demo', kind: 'aim', endorseCount: 4,
    video: { url: sampleVideo, frameRate: 60 },
    telemetry: { fps: 120, verticalRecoilDeg: 0.75, syncOffsetMs: -3 },
  },
];

async function mockReelApi(page) {
  await page.route('**/api/v2/reels**', async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({ json: reels });
    } else {
      await route.fulfill({ status: 200, json: { ...reels[0], endorseCount: 3 } });
    }
  });
}

test('feed playback, scroll snapping, and telemetry use the selected reel', async ({ page }) => {
  await mockReelApi(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const feed = page.locator('.reel-feed');
  const video = page.locator('.reel-video');
  await expect(feed).toBeVisible();
  await expect.poll(() => feed.evaluate((node) => getComputedStyle(node).scrollSnapType)).toContain('y');
  await expect(video).toHaveAttribute('src', sampleVideo);
  await expect(video).toHaveJSProperty('muted', true);
  const telemetry = page.locator('.telemetry-compact .telemetry-reading strong');
  await expect(telemetry.nth(0)).toHaveText('60');
  await expect(telemetry.nth(1)).toContainText('0.42');
  await expect(telemetry.nth(2)).toContainText('+8');
  await expect(page.getByRole('button', { name: 'Pause sample video' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.playback-notice')).toHaveCount(0);
});
test('player and stage filters combine and expose their selected state', async ({ page }) => {
  await mockReelApi(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.evidence-tile')).toHaveCount(2);

  const playerFilters = page.getByRole('group', { name: 'Filter evidence by player' });
  const stageFilters = page.getByRole('group', { name: 'Filter evidence by tournament stage' });
  await playerFilters.getByRole('button', { name: 'Himass' }).click();
  await stageFilters.getByRole('button', { name: 'Quarterfinal' }).click();
  await expect(page.locator('.evidence-tile')).toHaveCount(1);
  await expect(playerFilters.getByRole('button', { name: 'Himass' })).toHaveAttribute('aria-pressed', 'true');
  await expect(stageFilters.getByRole('button', { name: 'Quarterfinal' })).toHaveAttribute('aria-pressed', 'true');
  await playerFilters.getByRole('button', { name: 'TanVuu' }).click();
  await stageFilters.getByRole('button', { name: 'Final', exact: true }).click();
  await expect(page.locator('.evidence-tile')).toHaveCount(1);
  await expect(page.locator('.telemetry-compact .telemetry-reading strong').nth(0)).toHaveText('120');
  await expect(page.locator('.telemetry-compact .telemetry-reading strong').nth(1)).toContainText('0.75');
});

test('filter changes abort the previous API fetch', async ({ page }) => {
  let firstRequestStarted;
  const firstRequest = new Promise((resolve) => { firstRequestStarted = resolve; });
  let requestCount = 0;
  await page.route('**/api/v2/reels**', async (route) => {
    requestCount += 1;
    if (requestCount === 1) {
      firstRequestStarted();
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({ json: reels }).catch(() => {});
      return;
    }
    await route.fulfill({ json: reels });
  });
  const aborted = new Promise((resolve) => {
    page.on('requestfailed', (request) => {
      if (request.url().includes('/api/v2/reels')) resolve(request.failure()?.errorText);
    });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await firstRequest;
  await page.getByRole('group', { name: 'Filter evidence by player' }).getByRole('button', { name: 'Himass' }).click();
  await aborted;
  await expect(page.locator('.evidence-tile')).toHaveCount(1);
});

test('Endorse updates the visible count from the API response', async ({ page }) => {
  await mockReelApi(page);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Endorse/ }).click();
  await expect(page.locator('.endorse-count')).toHaveText('3');
});

