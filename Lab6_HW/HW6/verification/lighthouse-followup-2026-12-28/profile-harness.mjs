import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
const root='D:/CODING/Web_Application_Development/Lab6_HW/HW6/';
const require=createRequire(root+'package.json');
const {chromium}=require('@playwright/test');
const {startMonitoringServer}=await import('file:///'+root+'tests/support/monitoring-server.ts');
const host=await startMonitoringServer();const browser=await chromium.launch({headless:true});
try {
 const page=await browser.newPage({viewport:{width:412,height:823},isMobile:true});
 const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
 await cdp.send('Profiler.enable');await cdp.send('Profiler.start');
 await page.goto(host.origin);await page.waitForTimeout(4000);const {profile}=await cdp.send('Profiler.stop');
 await writeFile(process.env.TEMP+'/hw6-startup.cpuprofile',JSON.stringify(profile));
 const weights=new Map();profile.samples.forEach((id,i)=>weights.set(id,(weights.get(id)||0)+profile.timeDeltas[i]));
 const rows=profile.nodes.map(n=>({...n.callFrame,ms:(weights.get(n.id)||0)/1000})).sort((a,b)=>b.ms-a.ms).slice(0,30);
 console.log(JSON.stringify(rows,null,2));
} finally {await browser.close();await host.close();}
