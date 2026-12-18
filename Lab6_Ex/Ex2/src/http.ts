import { createServer } from 'node:http'
import { localhostHostValidation, toNodeHandler } from '@modelcontextprotocol/node'
import { createMcpHandler } from '@modelcontextprotocol/server'
import { createComponentServer, stderrLogger } from './component-server.js'

const host = '127.0.0.1'
const port = Number(process.env.MCP_PORT ?? '3002')
const allowedOrigins = new Set(
  (process.env.MCP_ALLOWED_ORIGINS ?? 'http://127.0.0.1:5173,http://localhost:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean),
)

if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error('MCP_PORT must be a valid TCP port.')
}
for (const entry of allowedOrigins) {
  const url = new URL(entry)
  if (!['http:', 'https:'].includes(url.protocol) || url.origin !== entry) {
    throw new Error('MCP_ALLOWED_ORIGINS must contain exact HTTP(S) origins without paths.')
  }
}

const report = (error: Error) => console.error('MCP HTTP error:', error)
const handler = createMcpHandler(createComponentServer, { onerror: report, logger: stderrLogger })
const handleMcpRequest = toNodeHandler(handler, { onerror: report })
const validateHost = localhostHostValidation()

const http = createServer((req, res) => {
  if (req.url?.split('?', 1)[0] !== '/mcp') {
    res.writeHead(404).end()
    return
  }
  if (!validateHost(req, res)) return

  const origin = req.headers.origin
  res.setHeader('Vary', 'Origin')
  if (origin !== undefined && !allowedOrigins.has(origin)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Origin not allowed.')
    return
  }
  if (origin !== undefined) res.setHeader('Access-Control-Allow-Origin', origin)

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, MCP-Protocol-Version, MCP-Method, MCP-Name, MCP-Session-Id, Last-Event-ID',
    }).end()
    return
  }

  void handleMcpRequest(req, res).catch((error: Error) => {
    report(error)
    if (res.headersSent) res.destroy()
    else res.writeHead(500).end()
  })
})

http.on('error', (error) => {
  report(error)
  process.exitCode = 1
})
http.on('close', () => void handler.close().catch(report))
http.listen(port, host, () => {
  const address = http.address()
  if (address && typeof address !== 'string') {
    console.error(`Lab6 MCP HTTP listening on http://${host}:${address.port}/mcp`)
  }
})
