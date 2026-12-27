import assert from 'node:assert/strict'
import { test } from 'node:test'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fixture, snapshot } from './fixtures.js'
import { openReviewedHost } from '../src/presentation/host.js'
import { scanReportSchema } from '../src/domain/report.js'
test('HW5 scanner is autonomous/read-only and masks synthetic values through real MCP', async (t) => {
  const { root, git } = await fixture(t)
  await git('init', '--quiet')
  const secret = 'ghp_' + 'SyntheticHW5Only'.repeat(3)
  await writeFile(join(root, 'config.ts'), `export const apiKey: string = '${secret}';`)
  await writeFile(join(root, '.env'), `API_TOKEN=${secret}\n`)
  const before = await snapshot(root)
  let approvals = 0
  const host = await openReviewedHost({ roots: JSON.stringify({ fixture: root }) }, async () => { approvals++; return false })
  t.after(() => host.close())
  const listing = await host.client.listTools()
  assert.equal(listing.tools.find((tool) => tool.name === 'scan_env_secrets')?.annotations?.readOnlyHint, true)
  const result = await host.client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture' } })
  const report = scanReportSchema.parse(result.structuredContent)
  assert.ok(report.findings.length > 0)
  assert.ok(!JSON.stringify(result).includes(secret))
  assert.equal(approvals, 0)
  assert.deepEqual(await snapshot(root), before)
  assert.equal((await host.client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture', directory: '../outside' } })).isError, true)
})
