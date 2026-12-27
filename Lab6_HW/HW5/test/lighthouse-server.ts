import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

// Controlled audit target only: this is not an MCP HTTP transport.
export const lighthouseRoot = resolve('demo/lighthouse-target')
export const lighthouseSource = resolve(lighthouseRoot, 'page.html')
export async function serveLighthouseFixture() {
  const server = createServer((request, response) => {
    const address = server.address()
    if (!address || typeof address === 'string' || request.headers.host !== `127.0.0.1:${address.port}` || request.method !== 'GET') { response.writeHead(404).end(); return }
    if (request.url === '/favicon.ico') { response.writeHead(204).end(); return }
    const path = request.url === '/qa' ? lighthouseSource : request.url === '/robots.txt' ? resolve(lighthouseRoot, 'robots.txt') : undefined
    if (!path) { response.writeHead(404).end(); return }
    void readFile(path).then((body) => {
      response.writeHead(200, {
        'Content-Type': request.url === '/qa' ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8',
        'Content-Length': body.length, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; object-src 'none'; form-action 'none'; frame-ancestors 'none'",
      }); response.end(body)
    }, () => { response.writeHead(500).end() })
  })
  server.listen(0, '127.0.0.1'); await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Fixture unavailable.')
  return { url: `http://127.0.0.1:${address.port}/qa`, close: () => new Promise<void>((done) => { server.closeAllConnections(); server.close(() => done()) }) }
}
