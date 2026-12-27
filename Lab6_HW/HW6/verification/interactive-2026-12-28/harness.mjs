import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
const root='D:/CODING/Web_Application_Development/Lab6_HW/HW6/';
const {chromium,expect}=createRequire(root+'package.json')('@playwright/test');
const {startMonitoringServer}=await import('file:///'+root+'tests/support/monitoring-server.ts');
const {applicationVitals,envelopeItems}=await import('file:///'+root+'tests/support/envelopes.ts');
const {readVital}=await import('file:///'+root+'src/observability/vitals.ts');
const out=root+'verification/interactive-2026-12-28';await mkdir(out);
const results={startedAt:new Date().toISOString(),node:process.version,scope:'Real web-vitals callbacks and Sentry SDK distributions, production monitoring bundle, synthetic DSN/local collector. Actual browser input at two viewports, no CPU/network throttling; viewport emulation is not physical mobile hardware, field p75 or hosted ingestion.',sessions:[]};
const host=await startMonitoringServer();let browser;
try {
 browser=await chromium.launch({headless:true});results.browser=browser.version();
 for(const width of [390,1440]) {
  await fetch(host.origin+'/__verification/clear');const context=await browser.newContext({viewport:{width,height:900}});const page=await context.newPage();const diagnostics=[];
  page.on('console',m=>{if(['warning','error'].includes(m.type()))diagnostics.push(m.text());});page.on('pageerror',e=>diagnostics.push(e.message));
  await page.addInitScript(()=>new PerformanceObserver(list=>{const e=list.getEntries().at(-1);if(e)document.documentElement.dataset.realLcp=String(e.startTime);}).observe({type:'largest-contentful-paint',buffered:true}));
  await page.goto(host.origin);await expect(page.getByTestId('streak-count')).toHaveText('3');await page.waitForFunction(()=>Number(document.documentElement.dataset.realLcp)>0);
  await page.getByRole('button',{name:/Still here\. Still singing\./}).click();await page.getByRole('dialog').getByRole('button',{name:'Next story'}).click();await page.keyboard.press('Escape');await page.getByRole('button',{name:'All',exact:true}).click();await page.waitForTimeout(500);await page.goto('about:blank');
  let envelopes=[];await expect.poll(async()=>{envelopes=await (await fetch(host.origin+'/__verification/envelopes')).json();return new Set(applicationVitals(envelopeItems(envelopes)).map(s=>s.name)).size;},{timeout:12000}).toBe(3);
  const samples=applicationVitals(envelopeItems(envelopes));const latest=['LCP','INP','CLS'].map(name=>samples.filter(s=>s.name===name).sort((a,b)=>b.timestamp-a.timestamp)[0]).map(s=>({...s,...readVital(s)}));
  expect(diagnostics).toEqual([]);results.sessions.push({width,diagnostics,samples,latest,allObservedLatestTargetsMet:latest.every(s=>s.meetsTarget)});
  await writeFile(out+'/'+width+'-envelopes.json',JSON.stringify(envelopes,null,2)+'\n');await context.close();
 }
 results.finishedAt=new Date().toISOString();await writeFile(out+'/summary.json',JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results));
} finally {await browser?.close();await host.close();}
