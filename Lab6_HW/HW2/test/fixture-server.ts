import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

export const fixtureRoot = resolve('demo/qa-target')
export const fixturePath = resolve(fixtureRoot, 'page.html')

export async function serveQaFixture() {
  const server = createServer((request, response) => {
    if (request.method !== 'GET' || !['/qa', '/favicon.ico', '/robots.txt'].includes(request.url ?? '')) { response.writeHead(404); response.end(); return }
    if (request.url === '/favicon.ico') { response.writeHead(204); response.end(); return }
    if (request.url === '/robots.txt') {
      void readFile(resolve(fixtureRoot, 'robots.txt')).then((body) => { response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' }); response.end(body) }, () => { response.writeHead(404); response.end() }); return
    }
    void readFile(fixturePath).then((body) => {
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length,
        'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; object-src 'none'; form-action 'none'; frame-ancestors 'none'",
      }); response.end(body)
    }, () => { response.writeHead(500); response.end() })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Fixture unavailable.')
  return { url: `http://127.0.0.1:${address.port}/qa`, close: () => new Promise<void>((done) => { server.closeAllConnections(); server.close(() => done()) }) }
}
