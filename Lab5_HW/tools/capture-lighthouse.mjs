import { chromium } from '../hw1/node_modules/playwright/index.mjs';
import { fileURLToPath } from 'node:url';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1060 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  for (const hw of [1, 2, 3]) {
    await page.goto(new URL(`../evidence/hw${hw}-lighthouse-desktop.html`, import.meta.url).href);
    await page.waitForSelector('.lh-scores-container');
    await page.screenshot({ path: fileURLToPath(new URL(`../evidence/hw${hw}-lighthouse-desktop.png`, import.meta.url)), fullPage: false });
  }
} finally { await browser.close(); }
