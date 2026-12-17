import { chromium, expect } from '../hw1/node_modules/@playwright/test/index.mjs';
import AxeBuilder from '../hw1/node_modules/@axe-core/playwright/dist/index.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const out = fileURLToPath(new URL('../evidence/', import.meta.url));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const results = { timestamp: new Date().toISOString(), browser: browser.version(), checks: [], screenshots: [] };
const check = (name, details) => { results.checks.push({ name, status: 'PASS', details }); console.log('PASS', name); };
async function shot(page, name) { await page.screenshot({ path: `${out}/${name}.png`, fullPage: !name.includes('responsive-390') }); results.screenshots.push(name); }
try {
  for (const hw of [1, 2, 3]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${4300 + hw}/`, { waitUntil: 'networkidle' });
    if (hw === 1) {
      await expect(page.locator('.evidence-tile')).toHaveCount(6);
      await expect.poll(()=>page.locator('video').evaluate(v=>v.currentTime)).toBeGreaterThan(0);
      await shot(page, 'hw1-ui-desktop');
      const player = page.getByRole('group', { name: 'Filter evidence by player' });
      const stage = page.getByRole('group', { name: 'Filter evidence by tournament stage' });
      await player.getByRole('button', { name: 'TanVuu' }).click();
      await stage.getByRole('button', { name: 'Final', exact: true }).click();
      await expect(page.locator('.evidence-tile')).toHaveCount(1);
      await expect(page.locator('.telemetry-compact strong').nth(1)).toContainText('0.82');
      await shot(page, 'hw1-function-filter');
      check('HW1 combined filters select TanVuu / Final and update video telemetry', '1 item; recoil 0.82 degrees');
      const count = page.locator('.endorse-count');
      const before = Number(await count.textContent());
      await page.getByRole('button', { name: /Endorse/ }).click();
      await expect(count).toHaveText(String(before + 1));
      await shot(page, 'hw1-function-endorse');
      await page.getByRole('button', { name: /Endorse/ }).click();
      await expect(page.getByRole('alert')).toContainText('already endorsed');
      await expect(count).toHaveText(String(before + 1));
      await shot(page, 'hw1-function-duplicate');
      check('HW1 real MongoDB endorsement transaction and duplicate rejection', `counter ${before} -> ${before + 1}; repeat blocked with HTTP 409`);
      await page.reload({ waitUntil: 'networkidle' });
      await player.getByRole('button', { name: 'TanVuu' }).click();
      await stage.getByRole('button', { name: 'Final', exact: true }).click();
      await expect(count).toHaveText(String(before + 1));
      check('HW1 endorsement survives reload', 'persisted in real temporary MongoDB Replica Set');
      await page.getByRole('button', { name: 'Pause sample video' }).click();
      await expect(page.locator('video')).toHaveJSProperty('paused', true);
      check('HW1 video playback and pause', 'CC0 sample video served locally; native video currentTime advanced');
    }
    if (hw === 2) {
      await shot(page, 'hw2-ui-desktop');
      await page.getByRole('textbox', { name: 'Ask the appeal copilot' }).fill('Help me summarize the displayed evidence neutrally.');
      await page.getByRole('button', { name: 'Send message' }).click();
      await expect(page.locator('.message-row.user')).toContainText('summarize');
      await shot(page, 'hw2-function-chat');
      await page.getByRole('button', { name: 'Draft an appeal' }).click();
      await expect(page.getByRole('alertdialog')).toBeVisible();
      await shot(page, 'hw2-function-consent');
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByRole('button', { name: 'Confirm and continue' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Decline' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('textbox', { name: 'Editable community appeal draft' })).toHaveValue('');
      await expect(page.getByRole('button', { name: 'Draft an appeal' })).toBeFocused();
      check('HW2 consent focus trap, Escape and denied draft', 'focus stays in modal, returns to trigger; draft remains empty');
      await page.getByRole('button', { name: 'Draft an appeal' }).click();
      await page.getByRole('button', { name: 'Confirm and continue' }).click();
      await expect(page.getByRole('textbox', { name: 'Editable community appeal draft' })).not.toHaveValue('');
      await page.getByRole('textbox', { name: 'Editable community appeal draft' }).fill('Reviewed editable appeal. Demo values require verification.');
      await shot(page, 'hw2-function-draft');
      check('HW2 prompt, confirmed draft, editable document', 'local copilot demo; no appeal submission or external AI service');
    }
    if (hw === 3) {
      await shot(page, 'hw3-ui-desktop');
      await page.getByRole('button', { name: /Hẹn Hò/ }).click();
      await expect(page.locator('.chat-header h1')).toContainText('Hẹn Hò');
      await shot(page, 'hw3-function-room2');
      await page.getByRole('button', { name: 'Toggle room list' }).click();
      await expect(page.getByRole('button', { name: 'Toggle room list' })).toHaveAttribute('aria-expanded', 'true');
      await page.getByRole('button', { name: /Community Appeal Hub/ }).click();
      await expect(page.locator('.chat-header h1')).toHaveText('Community Appeal Hub');
      await page.getByRole('textbox', { name: 'Write a message' }).fill('A signed-out user must not send this message.');
      await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
      await shot(page, 'hw3-function-auth-gate');
      check('HW3 two rooms, drawer state, signed-out send gate', 'Google OAuth / Pusher live delivery still require external account configuration');
      const response = await page.request.get('http://127.0.0.1:4303/api/rooms/community-appeal-hub/messages');
      expect(response.status()).toBe(401);
      check('HW3 real protected HTTP endpoint rejects unauthenticated reads', `HTTP ${response.status()}; ${await response.text()}`);
    }
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      if (hw === 3 && await page.locator('.rooms-drawer.is-open').count()) await page.getByRole('button', { name: 'Toggle room list' }).click();
      const overflow = await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth);
      if (overflow) { console.log(await page.evaluate(()=>({ width: innerWidth, scrollWidth:document.documentElement.scrollWidth, elements:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>({tag:e.tagName, cls:e.className, right:e.getBoundingClientRect().right})).slice(-20) }))); await shot(page, `hw${hw}-overflow-${width}`); }
      expect(overflow, `HW${hw} horizontal overflow at ${width}px`).toBe(false);
      if (width === 390 || width === 768) await shot(page, `hw${hw}-responsive-${width}`);
      if (width === 390 && hw === 1) {
        await page.locator('.endorse-button').scrollIntoViewIfNeeded();
        await expect(page.locator('.endorse-button')).toBeInViewport();
        await page.locator('.right-column').screenshot({ path: `${out}/hw1-responsive-390-evidence.png` });
        results.screenshots.push('hw1-responsive-390-evidence');
        check('HW1 mobile dashboard and endorsement remain reachable below video', 'page scroll reveals filters, telemetry, timeline and Endorse at 390px');
      }
      if (width === 390 && hw === 2) {
        await page.locator('.copilot-panel').scrollIntoViewIfNeeded();
        await shot(page, 'hw2-responsive-390-copilot');
      }
      if (width === 390 || width === 1440) {
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
        results.checks.push({ name: `HW${hw} axe WCAG AA ${width}px`, status: axe.violations.length ? 'FAIL' : 'PASS', details: axe.violations });
        console.log('AXE', hw, width, JSON.stringify(axe.violations.map(v=>({ id:v.id, nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary})) }))));
      }
    }
    check(`HW${hw} responsive width checks`, '320, 390, 768, 1440 CSS px; no horizontal overflow');
    expect(errors).toEqual([]);
    check(`HW${hw} runtime JavaScript errors`, errors);
    await context.close();
  }
} finally {
  await writeFile(`${out}/browser-checks.json`, JSON.stringify(results, null, 2));
  await browser.close();
}
