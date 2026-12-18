import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { MockLanguageModelV3 } from 'ai/test'
import { componentSchema, createQaAgent, reviewProposal } from '../dist/qa-agent.js'

const toolName = 'read_frontend_component'
const componentPath = 'Ex0/src/components/AuthForm.tsx'
const source = await readFile(new URL(`../../${componentPath}`, import.meta.url), 'utf8')

async function assertReadAndRecovery(client) {
  const { tools } = await client.listTools()
  assert.deepEqual(tools.map((tool) => tool.name), [toolName])

  for (const [path, text] of [
    ['Ex0/src/ComponentThatDoesNotExist.tsx', 'Component file does not exist.'],
    ['Ex0/src/../../../outside.tsx', 'Component path is outside the allowed frontend scope or is not a JSX/TSX file.'],
  ]) {
    const result = await client.callTool({ name: toolName, arguments: { path } })
    assert.deepEqual(result, { isError: true, content: [{ type: 'text', text }] })
  }

  const result = await client.callTool({ name: toolName, arguments: { path: componentPath } })
  assert.ok(!result.isError)
  assert.deepEqual(result.structuredContent, { path: componentPath, source })
}

test('stdio uses MCP framing and keeps diagnostics on stderr', { timeout: 15000 }, async (t) => {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../dist/server.js', import.meta.url))],
    stderr: 'pipe',
  })
  const client = new Client({ name: 'lab6-stdio-test', version: '1.0.0' })
  t.after(() => client.close())
  const protocolErrors = []
  client.onerror = (error) => protocolErrors.push(error)
  let diagnostics = ''
  transport.stderr?.on('data', (chunk) => { diagnostics += chunk })

  await client.connect(transport)
  await assertReadAndRecovery(client)
  assert.match(diagnostics, /listening on stdio/)
  assert.deepEqual(protocolErrors, [])
})

test('Streamable HTTP accepts an allowed Origin and rejects an unlisted Origin', { timeout: 15000 }, async (t) => {
  const origin = 'http://localhost:5173'
  const child = spawn(process.execPath, [fileURLToPath(new URL('../dist/http.js', import.meta.url))], {
    env: { ...process.env, MCP_PORT: '0', MCP_ALLOWED_ORIGINS: origin },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  })
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit')
      child.kill()
      await exited
    }
  })

  const address = await new Promise((resolve, reject) => {
    let diagnostics = ''
    child.stderr.on('data', (chunk) => {
      diagnostics += chunk
      const ready = diagnostics.match(/listening on (http:\/\/127\.0\.0\.1:\d+\/mcp)/)
      if (ready) resolve(ready[1])
    })
    child.once('error', reject)
    child.once('exit', (code) => reject(new Error(`HTTP server exited (${code}): ${diagnostics}`)))
  })

  const rejected = await fetch(address, {
    method: 'POST',
    headers: { Origin: 'http://localhost:5174', 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  })
  assert.equal(rejected.status, 403)
  assert.equal(await rejected.text(), 'Origin not allowed.')

  const preflight = await fetch(address, { method: 'OPTIONS', headers: { Origin: origin } })
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin)

  const client = new Client({ name: 'lab6-http-test', version: '1.0.0' })
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(address), { requestInit: { headers: { Origin: origin } } }))
    await assertReadAndRecovery(client)
    await t.test('QA agent reads via MCP, proposes a diff and leaves source intact without approval', async () => {
      const answer = (content, unified) => ({
        content, finishReason: { unified, raw: undefined }, warnings: [],
        usage: { inputTokens: { total: 10 }, outputTokens: { total: 10 } },
      })
      const call = (toolCallId, toolName, input) => answer([
        { type: 'tool-call', toolCallId, toolName, input: JSON.stringify(input) },
      ], 'tool-calls')
      const before = source.match(/ {2}useEffect\(\(\) => \{\r?\n {4}const dialog = dialogRef\.current\r?\n {4}if \(dialog && !dialog\.open\) dialog\.showModal\(\)\r?\n {2}}, \[\]\)/)?.[0]
      assert.ok(before)
      const after = [
        '  useEffect(() => {',
        '    const dialog = dialogRef.current',
        '    if (!dialog) return',
        '    if (!dialog.open) dialog.showModal()',
        "    dialog.querySelector('input')?.focus()",
        '  }, [mode])',
      ].join(before.includes('\r\n') ? '\r\n' : '\n')
      const model = new MockLanguageModelV3({ doGenerate: [
        call('read', 'read_frontend_component', { path: componentPath }),
        call('diff', 'propose_component_diff', { path: componentPath, before, after }),
        answer([{ type: 'text', text: 'Diff prepared for review.' }], 'stop'),
      ] })
      const { agent, proposals } = createQaAgent(model, async (path) => {
        const result = await client.callTool({ name: toolName, arguments: { path } })
        return componentSchema.parse(result.structuredContent)
      }, {})
      assert.equal((await agent.generate({ prompt: 'Verify the tool and propose a focus fix.' })).text, 'Diff prepared for review.')
      assert.equal(model.doGenerateCalls.length, 3)
      assert.equal(proposals.length, 1)
      assert.match(proposals[0].diff, /\+.*querySelector/)
      assert.match(proposals[0].diff, /\+.*\[mode\]/)
      let writes = 0
      const write = async () => { writes += 1 }
      assert.equal(await reviewProposal(proposals[0], undefined, write), 'pending')
      assert.equal(await reviewProposal(proposals[0], 'NO', write), 'denied')
      assert.equal(await reviewProposal(proposals[0], 'APPLY wrong-id', write), 'denied')
      assert.equal(writes, 0)
      assert.equal(await readFile(new URL(`../../${componentPath}`, import.meta.url), 'utf8'), source)
    })
  } finally {
    await client.close()
  }
})
