import assert from 'node:assert/strict'
import { test } from 'node:test'
import { confirm } from '../src/presentation/operator.js'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { snapshot } from './fixtures.js'

test('operator prompt requires the exact explicit decision and denies noninteractive/error input', async () => {
  let displayed = ''
  assert.equal(await confirm({ path: 'page.html', before: '<button></button>' }, { interactive: true, question: async (prompt) => { displayed = prompt; const id = /Type APPROVE ([a-f0-9-]+)/.exec(prompt)?.[1]; return `APPROVE ${id}` } }), true)
  assert.match(displayed, /No source will be written/)
  assert.match(displayed, /page.html/)
  for (const reply of ['', 'yes', 'approved:true', 'APPROVE wrong']) assert.equal(await confirm({}, { interactive: true, question: async () => reply }), false)
  assert.equal(await confirm({}, { interactive: false, question: async () => { throw new Error() } }), false)
  assert.equal(await confirm({}, { interactive: true, question: async () => { throw new Error() } }), false)
})

test('headless synthetic demo exercises the real host and refuses proposal invocation', { timeout: 30000 }, async () => {
  const directory = fileURLToPath(new URL('../../demo/project/', import.meta.url))
  const before = await snapshot(directory)
  const { stdout, stderr } = await promisify(execFile)(process.execPath, [fileURLToPath(new URL('../src/qa.js', import.meta.url)), '--demo'], { windowsHide: true, timeout: 25000 })
  const result = JSON.parse(stdout)
  assert.equal(result.mode, 'synthetic-demo')
  assert.equal(result.result.steps, 4)
  assert.equal(result.result.toolCalls, 2)
  assert.deepEqual(result.observations.map((item: { tool: string }) => item.tool), ['scan_env_secrets', 'audit_wcag_route'])
  assert.match(stderr, /deterministic synthetic model/)
  assert.deepEqual(await snapshot(directory), before)
})
