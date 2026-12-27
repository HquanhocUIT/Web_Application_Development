import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { request } from 'node:http'
import { fixture } from './fixtures.js'
import { serveLighthouseFixture, lighthouseSource } from './lighthouse-server.js'
import { reserveReportDirectory } from './report-directory.js'

test('controlled Lighthouse fixture is exact-loopback-host GET-only with stable security and crawler metadata', async (t) => {
  const server = await serveLighthouseFixture(); t.after(() => server.close())
  const page = await fetch(server.url)
  assert.equal(page.status, 200); assert.equal(await page.text(), await readFile(lighthouseSource, 'utf8'))
  assert.match(page.headers.get('content-security-policy') ?? '', /script-src 'none'/)
  assert.match(page.headers.get('content-security-policy') ?? '', /connect-src 'self'/)
  assert.equal(page.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(await (await fetch(new URL('/robots.txt', server.url))).text(), 'User-agent: *\nAllow: /\n')
  for (const path of ['/../page.html', '/qa?file=private', '/outside', '/.env']) assert.equal((await fetch(new URL(path, server.url))).status, 404)
  assert.equal((await fetch(server.url, { method: 'POST' })).status, 404)
  const status = await new Promise<number | undefined>((done, fail) => {
    const req = request(server.url, { headers: { Host: 'attacker.invalid' } }, (res) => { res.resume(); done(res.statusCode) }); req.on('error', fail); req.end()
  }); assert.equal(status, 404)
})

test('Lighthouse stages reject unsafe IDs and never overwrite an existing or partial report', async (t) => {
  const { root } = await fixture(t)
  const directory = await reserveReportDirectory(root, 'fixture-run', 'before')
  const sentinel = join(directory, 'sentinel.json'); await writeFile(sentinel, 'actual prior evidence')
  await assert.rejects(reserveReportDirectory(root, 'fixture-run', 'before'))
  for (const run of ['../escape', 'a/b', '..', '']) await assert.rejects(reserveReportDirectory(root, run, 'before'))
  await assert.rejects(reserveReportDirectory(root, 'safe', 'invalid'))
  assert.equal(await readFile(sentinel, 'utf8'), 'actual prior evidence')
})
