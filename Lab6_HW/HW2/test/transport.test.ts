import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'

const executable = fileURLToPath(new URL('../src/server.js', import.meta.url))

test('official client pins modern stdio, discovers server and closes cleanly', { timeout: 10000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'hw2-wire-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const transport = new StdioClientTransport({ command: process.execPath, args: [executable],
    env: { HW2_PROJECT_ROOTS: JSON.stringify({ fixture: root }) }, stderr: 'pipe' })
  const client = new Client({ name: 'hw2-test', version: '1.0.0' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  t.after(() => client.close())
  const errors: Error[] = []
  client.onerror = (error) => errors.push(error)
  await client.connect(transport)
  assert.equal(client.getProtocolEra(), 'modern')
  assert.equal(client.getServerVersion()?.name, 'hw2-webdev-qa')
  assert.deepEqual(errors, [])
  await client.close()
})

test('raw stdio rejects legacy requests and emits only JSON-RPC stdout', { timeout: 10000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'hw2-framing-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const child = spawn(process.execPath, [executable], {
    env: { ...process.env, HW2_PROJECT_ROOTS: JSON.stringify({ fixture: root }) }, windowsHide: true,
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
  assert.match(stderr, /HW2 MCP: ready/)
})

test('startup failure returns no stdout or sensitive error details', { timeout: 10000 }, async () => {
  const child = spawn(process.execPath, [executable], {
    env: { ...process.env, HW2_PROJECT_ROOTS: 'synthetic-private-value' }, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'],
  })
  let stdout = '', stderr = ''
  child.stdout.on('data', (chunk: Buffer) => { stdout += chunk.toString() })
  child.stderr.on('data', (chunk: Buffer) => { stderr += chunk.toString() })
  const [code] = await once(child, 'exit')
  assert.equal(code, 1)
  assert.equal(stdout, '')
  assert.equal(stderr, 'HW2 MCP: startup\n')
})
