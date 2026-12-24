import { test as base, expect } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

export const test = base.extend<{ diagnosticsGuard: void }>({
  diagnosticsGuard: [async ({ page }, use, info) => {
    const diagnostics: string[] = []
    page.on('console', (message) => { if (['warning', 'error'].includes(message.type())) diagnostics.push(message.text()) })
    page.on('pageerror', (error) => diagnostics.push(error.message))
    await use()
    await writeFile(info.outputPath('browser-diagnostics.json'), JSON.stringify({ url: page.url(), diagnostics }, null, 2))
    expect(diagnostics, 'Browser console warnings/errors and uncaught errors').toEqual([])
  }, { auto: true }],
})
