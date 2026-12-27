import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

export interface SimulatedFeedReply { status: number; body: unknown; delayMs?: number; retryAfter?: string }
export async function startMonitoringServer(port = 4198, directory = 'dist-monitoring', feed?: (loadClient: boolean) => SimulatedFeedReply) {
  const envelopes: string[] = []
  let storedBytes = 0
  const compressed = new Map<string, Buffer>()
  const headerText = await readFile(resolve(directory, '_headers'), 'utf8').catch(() => '')
  const securityHeaders = headerText.split('/assets/*')[0]?.split('\n').filter((line) => line.startsWith('  ') && line.includes(':')).map((line) => {
    const index = line.indexOf(':'); return [line.slice(0, index).trim(), line.slice(index + 1).trim()] as const
  }) ?? []
  const origin = `http://127.0.0.1:${port}`
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', origin)
      if (request.headers.host !== new URL(origin).host || url.origin !== origin) { response.writeHead(403).end(); return }
      response.setHeader('X-Content-Type-Options', 'nosniff')
      response.setHeader('Referrer-Policy', 'no-referrer')
      for (const [name, value] of securityHeaders) response.setHeader(name, value)
      if (request.headers.origin && request.headers.origin !== origin) { response.writeHead(403).end(); return }
      if (request.method === 'POST' && url.pathname === '/monitoring/envelope') {
        const chunks: Buffer[] = []
        let bytes = 0
        for await (const chunk of request) {
          const next = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
          bytes += next.byteLength
          if (bytes > 2 * 1024 * 1024) { response.writeHead(413).end(); return }
          chunks.push(next)
        }
        if (envelopes.length >= 1000 || storedBytes + bytes > 8 * 1024 * 1024) { response.writeHead(429).end(); return }
        envelopes.push(Buffer.concat(chunks).toString('utf8'))
        storedBytes += bytes
        response.writeHead(200, { 'Content-Type': 'application/json' }).end('{}'); return
      }
      if (request.method !== 'GET') { response.writeHead(405).end(); return }
      if (url.pathname === '/__verification/envelopes') { response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(envelopes)); return }
      if (url.pathname === '/__verification/clear') { envelopes.length = 0; storedBytes = 0; response.writeHead(200).end('cleared'); return }
      if (url.pathname === '/demo/football.json' && feed) {
        const result = feed(request.headers['x-hw6-load'] === '1')
        if (result.delayMs) await new Promise((done) => setTimeout(done, result.delayMs))
        response.writeHead(result.status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(result.retryAfter ? { 'Retry-After': result.retryAfter } : {}) }).end(JSON.stringify(result.body)); return
      }
      if (!(/^\/(?:assets\/[a-zA-Z0-9_.-]+\.(?:js|css)|favicon\.svg|robots\.txt|demo\/football\.json)?$/.test(url.pathname))) { response.writeHead(404).end(); return }
      const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
      const content = await readFile(resolve(directory, name))
      const type = name.endsWith('.html') ? 'text/html; charset=utf-8' : name.endsWith('.js') ? 'text/javascript' : name.endsWith('.css') ? 'text/css' : name.endsWith('.svg') ? 'image/svg+xml' : name.endsWith('.json') ? 'application/json' : 'text/plain'
      const gzip = content.length > 512 && request.headers['accept-encoding']?.includes('gzip')
      let body: Uint8Array = content
      if (gzip) {
        const encoded = compressed.get(name) ?? gzipSync(content)
        compressed.set(name, encoded)
        body = encoded
        response.setHeader('Content-Encoding', 'gzip')
        response.setHeader('Vary', 'Accept-Encoding')
      }
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': name.startsWith('assets/') ? 'public, max-age=31536000, immutable' : name === 'demo/football.json' ? 'no-store' : 'no-cache' }).end(body)
    } catch { response.writeHead(404).end() }
  })
  await new Promise<void>((done, fail) => { server.once('error', fail); server.listen(port, '127.0.0.1', done) })
  return { server, envelopes, origin, close: () => new Promise<void>((done, fail) => { server.closeAllConnections(); server.close((error) => error ? fail(error) : done()) }) }
}
