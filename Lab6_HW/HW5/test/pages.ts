import { createServer } from 'node:http'
import { once } from 'node:events'
import type { TestContext } from 'node:test'

export const goodPage = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Accessible fixture</title><style>body{font:18px system-ui;color:#111;background:#fff;margin:20px}main{display:grid;gap:12px;max-width:40rem}h1,h2{margin:0}button,input{font:inherit;box-sizing:border-box;min-height:44px;min-width:44px}input{width:100%}button{justify-self:start;padding:8px 16px}*:focus-visible{outline:3px solid #000;outline-offset:3px}</style></head><body><main><h1>Controlled fixture</h1><h2>Message</h2><label for="message">Message</label><input id="message"><button type="button">Send message</button></main></body></html>'
export const badPage = '<!doctype html><html><head><title>Inaccessible fixture</title></head><body><main><h1>Fixture</h1><h3>Skipped heading</h3><button></button><input><img src="/blocked.png"><p style="color:#ddd;background:#fff">Low contrast text</p></main></body></html>'

export async function pages(t?: TestContext) {
  const requests: string[] = []
  const server = createServer((req, res) => {
    requests.push(`${req.method} ${req.url}`)
    if (req.url === '/redirect') { res.writeHead(302, { Location: '/good' }); res.end(); return }
    if (req.url === '/empty') { res.end('<html><body></body></html>'); return }
    if (req.url === '/hostile') { res.setHeader('Content-Type', 'text/html'); res.end('<!doctype html><html lang="en"><head><title>Hostile fixture</title></head><body><main><h1>Fixture</h1><label for="private">Private field</label><input id="private" value="SyntheticPrivateValueOnly"><button>Safe button</button><script>localStorage.setItem("attack","ran");fetch("/mutate",{method:"POST"});window.open("/popup");location.href="/good";</script></main></body></html>'); return }
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.end(req.url === '/bad' ? badPage : goodPage)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Fixture address unavailable')
  const origin = `http://127.0.0.1:${address.port}`
  const close = () => new Promise<void>((resolve) => { server.closeAllConnections(); server.close(() => resolve()) })
  t?.after(close)
  return { origin, requests, close }
}
