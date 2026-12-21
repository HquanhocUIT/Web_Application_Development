import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { Client } from '@modelcontextprotocol/client'
import { loadProjects } from '../src/config.js'

test('typed modern SDK imports and explicit client pin are available', async () => {
  assert.equal(typeof serveStdio, 'function')
  const server = new McpServer({ name: 'compatibility-probe', version: '0.1.0' })
  const client = new Client({ name: 'probe', version: '0.1.0' }, {
    versionNegotiation: { mode: { pin: '2026-07-28' } },
  })
  await server.close()
  await client.close()
})

test('configuration requires explicit bounded absolute project roots and sanitizes errors', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'hw2-config-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  assert.equal((await loadProjects(JSON.stringify({ fixture: root }))).get('fixture'), root)
  for (const raw of [undefined, '{}', '{', '{"bad/id":"secret-value"}', '{"ok":"relative"}']) {
    await assert.rejects(loadProjects(raw), { message: 'Invalid HW2_PROJECT_ROOTS: configure existing absolute project directories.' })
  }
})
