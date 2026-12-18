import { pathToFileURL } from 'node:url'
import { localUrl, textTool, withBrowser } from './qa-mcp.js'

export async function inspectAccessibility(address: string) {
  const url = localUrl(address)
  const executable = process.env.QA_CHROME_PATH
  return withBrowser('@playwright/mcp', [
    '--headless', '--isolated', '--allowed-origins', url.origin,
    ...(executable ? ['--executable-path', executable] : []),
  ], async (client) => {
    await textTool(client, 'browser_navigate', { url: url.href })
    const snapshot = () => textTool(client, 'browser_snapshot')
    const key = (key: string) => textTool(client, 'browser_press_key', { key })
    const landing = await snapshot()
    await key('Tab')
    await key('Enter')
    const signIn = await snapshot()
    await key('Tab')
    const afterTab = await snapshot()
    await key('Tab')
    await key('Tab')
    await key('Enter')
    const afterModeSwitch = await snapshot()
    await key('Escape')
    const afterEscape = await snapshot()
    await key('Tab')
    await key('Enter')
    const signUpAfterEnter = await snapshot()
    if (!signUpAfterEnter.includes('dialog "Create account"')) await key('Space')
    const signUp = await snapshot()
    return { landing, signIn, afterTab, afterModeSwitch, afterEscape, signUpAfterEnter, signUp }
  })
}

export async function inspectPerformance(address: string) {
  const url = localUrl(address)
  const executable = process.env.QA_CHROME_PATH
  return withBrowser('chrome-devtools-mcp', [
    '--headless', '--isolated', '--no-usage-statistics', '--no-performance-crux',
    ...(executable ? ['--executablePath', executable] : []),
  ], async (client) => {
    const pages = await textTool(client, 'list_pages')
    const pageId = Number(pages.match(/^\s*(\d+):.*\[selected\]/m)?.[1])
    if (!Number.isInteger(pageId)) throw new Error('Chrome DevTools MCP did not report a selected page.')
    await textTool(client, 'navigate_page', { pageId, type: 'url', url: url.href })
    await textTool(client, 'performance_start_trace', { pageId, reload: true, autoStop: false, ignoreCache: true })
    const paint = await textTool(client, 'evaluate_script', {
      pageId,
      function: `() => new Promise(resolve => {
        const observer = new PerformanceObserver(list => {
          const entry = list.getEntries().at(-1);
          if (entry) { clearTimeout(timer); observer.disconnect(); resolve(entry.startTime); }
        });
        const timer = setTimeout(() => { observer.disconnect(); resolve(null); }, 3000);
        observer.observe({type: 'largest-contentful-paint', buffered: true});
      })`,
    })
    await textTool(client, 'press_key', { pageId, key: 'Tab' })
    await textTool(client, 'press_key', { pageId, key: 'Enter' })
    await textTool(client, 'press_key', { pageId, key: 'Escape' })
    const trace = await textTool(client, 'performance_stop_trace', { pageId })
    const requests = await textTool(client, 'list_network_requests', { pageId })
    const timings = await textTool(client, 'evaluate_script', {
      pageId,
      function: `() => performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource'))
        .map(({name, duration, transferSize, encodedBodySize}) => ({name, duration, transferSize, encodedBodySize}))
        .sort((a, b) => b.duration - a.duration).slice(0, 8)`,
    })
    const headers = []
    for (const match of requests.matchAll(/^reqid=(\d+)\b.*$/gm)) {
      const detail = await textTool(client, 'get_network_request', { pageId, reqid: Number(match[1]) })
      const evidence = detail.split(/\r?\n/).filter((line) => /(?:^#{1,3} |access-control-|content-length|content-type|vary:|\borigin:)/i.test(line))
      headers.push({ request: match[0], evidence })
    }
    const consoleErrors = await textTool(client, 'list_console_messages', { pageId, types: ['error'] })
    return { trace, paint, requests, timings, headers, consoleErrors }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const address = process.env.QA_URL ?? 'http://127.0.0.1:4173/'
  const inspect = process.argv[2] === 'performance' ? inspectPerformance : inspectAccessibility
  console.log(JSON.stringify(await inspect(address), null, 2))
}
