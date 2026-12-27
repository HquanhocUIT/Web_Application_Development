import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink, link } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { checkBudget, limits, safePath } from '../src/domain/report.js'
import { readScoped, scopedDirectory, segments, walk } from '../src/infrastructure/files.js'

test('rejects traversal, cross-platform absolute/alternate paths and excluded scopes', () => {
  for (const path of ['../x', '/tmp', 'C:/x', 'a\\b', 'a/../b', 'a//b', 'x:stream', '//server/share', 'NUL.txt', 'a.', 'node_modules/x']) assert.throws(() => segments(path))
  assert.deepEqual(segments('src/components'), ['src', 'components'])
  assert.deepEqual(segments('.'), [])
  assert.equal(safePath('src/ghp_' + 'X'.repeat(36) + '.ts'), 'src/[REDACTED]')
})

test('bounded reads and walk reject links and preserve fixture contents', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'hw5-files-'))
  const outside = await mkdtemp(join(tmpdir(), 'hw5-outside-'))
  t.after(async () => { await rm(root, { recursive: true, force: true }); await rm(outside, { recursive: true, force: true }) })
  await mkdir(join(root, 'src'))
  await mkdir(join(root, 'node_modules'))
  await writeFile(join(root, 'src', 'sample.ts'), 'export const value = 1')
  await writeFile(join(root, 'big.txt'), Buffer.alloc(limits.fileBytes + 1))
  await symlink(outside, join(root, 'escape'), process.platform === 'win32' ? 'junction' : 'dir')
  await writeFile(join(outside, 'private.txt'), 'synthetic-outside-value')
  await link(join(outside, 'private.txt'), join(root, 'hardlink.txt'))
  assert.equal(await scopedDirectory(root, 'src'), join(root, 'src'))
  await assert.rejects(scopedDirectory(root, 'escape'))
  await assert.rejects(readScoped(root, join(root, 'big.txt')), RangeError)
  await assert.rejects(readScoped(root, join(outside, 'anything')))
  await assert.rejects(readScoped(root, join(root, 'hardlink.txt')))
  const contents = await readFile(join(root, 'src', 'sample.ts'))
  assert.deepEqual(await readScoped(root, join(root, 'src', 'sample.ts')), contents)
  const entries = []
  for await (const entry of walk(root, root, undefined, Date.now())) entries.push(entry)
  assert.equal(entries.find((x) => x.path === 'escape')?.reason, 'link')
  assert.equal(entries.find((x) => x.path === 'node_modules')?.reason, 'excluded')
  assert.deepEqual(await readFile(join(root, 'src', 'sample.ts')), contents)
})

test('cancellation and elapsed budget use fixed safe errors', () => {
  assert.throws(() => checkBudget(AbortSignal.abort('synthetic-private-value'), Date.now()), { message: 'Scan cancelled.' })
  assert.throws(() => checkBudget(undefined, Date.now() - limits.milliseconds - 1), { message: 'Scan time limit reached.' })
})
