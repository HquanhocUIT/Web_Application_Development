import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'

export function localUrl(value: string): URL {
  const url = new URL(value)
  if (!['http:', 'https:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ||
      url.username || url.password) throw new Error('QA requires a localhost HTTP(S) URL.')
  return url
}

const newClient = () => new Client({ name: 'lab6-local-qa', version: '1.0.0' })

export async function connectComponents(address: string) {
  const client = newClient()
  await client.connect(new StreamableHTTPClientTransport(localUrl(address)))
  return client
}

export async function withBrowser<T>(name: '@playwright/mcp' | 'chrome-devtools-mcp', args: string[], run: (client: Client) => Promise<T>) {
  const root = new URL(`../node_modules/${name}/`, import.meta.url)
  const manifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'))
  const bin = manifest.bin[name === '@playwright/mcp' ? 'playwright-mcp' : name]
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL(bin, root)), ...args],
    stderr: 'pipe',
  })
  transport.stderr?.on('data', (chunk) => process.stderr.write(chunk))
  const client = newClient()
  try {
    await client.connect(transport)
    return await run(client)
  } finally {
    await client.close()
  }
}

export async function textTool(client: Client, name: string, args: Record<string, unknown> = {}) {
  const result = await client.callTool({ name, arguments: args })
  const text = 'content' in result && Array.isArray(result.content)
    ? result.content.flatMap((item) => item.type === 'text' ? [item.text] : []).join('\n') : ''
  if (result.isError) throw new Error(`${name}: ${text}`)
  return text
}
