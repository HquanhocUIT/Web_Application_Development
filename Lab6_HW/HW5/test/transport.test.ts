import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { scanReportSchema } from '../src/domain/report.js'

const executable = fileURLToPath(new URL('../src/server.js', import.meta.url))

test('official client pins modern stdio, discovers server and closes cleanly', { timeout: 25000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'hw5-wire-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const fake = 'ghp_' + 'ProtocolFixtureOnly'.repeat(2)
  await writeFile(join(root, 'fixture.ts'), `const apiKey: string = '${fake}';`)
  const transport = new StdioClientTransport({ command: process.execPath, args: [executable],
    env: { HW5_PROJECT_ROOTS: JSON.stringify({ fixture: root }) }, stderr: 'pipe' })
  const client = new Client({ name: 'hw5-test', version: '1.0.0' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  t.after(() => client.close())
  const errors: Error[] = []
  client.onerror = (error) => errors.push(error)
  await client.connect(transport)
  assert.equal(client.getProtocolEra(), 'modern')
  assert.equal(client.getNegotiatedProtocolVersion(), '2026-07-28')
  assert.equal(client.getServerVersion()?.name, 'hw5-webdev-qa')
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map((tool) => tool.name), ['scan_env_secrets', 'audit_wcag_route', 'propose_a11y_patch'])
  assert.equal(tools[0]?.annotations?.readOnlyHint, true)
  const result = await client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture' } })
  assert.ok(!result.isError)
  assert.equal(scanReportSchema.parse(result.structuredContent).findings.length, 1)
  assert.ok(!JSON.stringify(result).includes(fake))
  const traversal = await client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture', directory: '../outside' } })
  assert.equal(traversal.isError, true)
  const unauthorized = await client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'outside' } })
  assert.equal(unauthorized.isError, true)
  const invalid = await client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture', includeIgnoredEnv: 'yes' } })
  assert.equal(invalid.isError, true)
  const unknownArgument = await client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture', absoluteRoot: 'outside' } })
  assert.equal(unknownArgument.isError, true)
  const controller = new AbortController()
  const pending = client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture' } }, { signal: controller.signal })
  controller.abort()
  await assert.rejects(pending)
  await new Promise((resolve) => setTimeout(resolve, 100))
  const recovered = await client.callTool({ name: 'scan_env_secrets', arguments: { projectId: 'fixture' } })
  assert.ok(!recovered.isError)
  assert.deepEqual(errors, [])
  await client.close()
})

test('raw stdio rejects legacy requests and emits only JSON-RPC stdout', { timeout: 25000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'hw5-framing-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const child = spawn(process.execPath, [executable], {
    env: { ...process.env, HW5_PROJECT_ROOTS: JSON.stringify({ fixture: root }) }, windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  })
  t.after(() => { if (child.exitCode === null) child.kill() })
  let stdout = '', stderr = ''
  child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString() })
  child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString() })
  const exited = once(child, 'exit')
  const response = once(child.stdout, 'data')
  child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'legacy', version: '1' } } }) + '\n')
  await response
  child.stdin.end()
  await exited
  const messages: unknown[] = stdout.trim().split('\n').map((line) => JSON.parse(line))
  assert.equal(messages.length, 1)
  assert.match(JSON.stringify(messages), /2026-07-28/)
  assert.match(JSON.stringify(messages), /-32022/)
  assert.match(stderr, /HW5 MCP: ready/)
})

test('startup failure returns no stdout or sensitive error details', { timeout: 25000 }, async () => {
  const child = spawn(process.execPath, [executable], {
    env: { ...process.env, HW5_PROJECT_ROOTS: 'synthetic-private-value' }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  })
  let stdout = '', stderr = ''
  child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString() })
  child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString() })
  const [code] = await once(child, 'exit')
  assert.equal(code, 1)
  assert.equal(stdout, '')
  assert.equal(stderr, 'HW5 MCP: startup\n')
})
