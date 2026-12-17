import lighthouse from '../../Lab3_HW/node_modules/lighthouse/core/index.js';
import * as chromeLauncher from '../../Lab3_HW/node_modules/chrome-launcher/dist/index.js';
import { mkdir, writeFile } from 'node:fs/promises';
const root = new URL('../evidence/', import.meta.url);
await mkdir(root, { recursive: true });
for (const hw of process.argv.slice(2).map(Number).length ? process.argv.slice(2).map(Number) : [1, 2, 3]) {
  const chrome = await chromeLauncher.launch({ chromePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', chromeFlags: ['--headless=new', '--no-first-run', '--no-default-browser-check', '--window-size=1440,900'] });
  try {
    const result = await lighthouse(`http://127.0.0.1:${4300 + hw}/`, {
      port: chrome.port, output: ['html', 'json'], logLevel: 'error',
    }, { extends: 'lighthouse:default', settings: { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1, requestLatencyMs: 0, downloadThroughputKbps: 0, uploadThroughputKbps: 0 } } });
    if (result.lhr.runtimeError) throw new Error(`Lighthouse navigation failed: ${result.lhr.runtimeError.message}`);
    await writeFile(new URL(`hw${hw}-lighthouse-desktop.html`, root), result.report[0]);
    await writeFile(new URL(`hw${hw}-lighthouse-desktop.json`, root), result.report[1]);
    console.log(JSON.stringify({ hw, scores: Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k, Math.round(v.score*100)])), findings: Object.values(result.lhr.audits).filter(a=>a.score!==null && a.score<1).map(a=>({ id:a.id, score:a.score, title:a.title, displayValue:a.displayValue, details:a.details?.items?.slice(0,3) })) }));
  } finally { await chrome.kill(); }
}
