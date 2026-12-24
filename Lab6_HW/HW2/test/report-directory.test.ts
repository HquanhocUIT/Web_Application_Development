import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { test } from 'node:test'
import { reserveReportDirectory } from './report-directory.js'
import { fixture } from './fixtures.js'

test('measurement refuses to overwrite prior reports and rejects unsafe run IDs', async (t) => {
  const { root } = await fixture(t)
  const directory = await reserveReportDirectory(root, 'actual-baseline', 'before')
  await writeFile(join(directory, 'sentinel.json'), '{"actual":true}\n')
  await assert.rejects(reserveReportDirectory(root, 'actual-baseline', 'before'), /existing reports were not overwritten/)
  assert.equal(await readFile(join(directory, 'sentinel.json'), 'utf8'), '{"actual":true}\n')
  assert.notEqual(await reserveReportDirectory(root, 'actual-baseline', 'after'), directory)
  for (const id of ['../outside', 'C:/outside', '', 'spaces not allowed']) await assert.rejects(reserveReportDirectory(root, id, 'before'))
  await assert.rejects(reserveReportDirectory(root, 'valid-run', '../outside'))
})
