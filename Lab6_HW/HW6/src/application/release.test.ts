import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { expect, test } from 'vitest'

test.each(['valid', 'private-map', 'canary'] as const)('release packaging enforces public-asset boundary: %s (synthetic CI context)', async (scenario) => {
  const directory = await mkdtemp(join(tmpdir(), 'hw6-release-test-'))
  if (!resolve(directory).startsWith(resolve(join(tmpdir(), 'hw6-release-test-')))) throw new Error('Unexpected test cleanup target')
  try {
    await mkdir(join(directory, 'dist'))
    await writeFile(join(directory, 'dist/index.html'), scenario === 'canary' ? 'hw6-private-build-canary-do-not-publish' : '<!doctype html><title>Controlled fixture</title>')
    if (scenario === 'private-map') await writeFile(join(directory, 'dist/private.map'), '{}')
    const execute = () => execFileSync(process.execPath, ['--import', pathToFileURL(resolve('node_modules/tsx/dist/loader.mjs')).href, resolve('scripts/prepare-release.ts')], {
      cwd: directory, stdio: 'pipe', windowsHide: true,
      env: { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_REPOSITORY: 'HquanhocUIT/Web_Application_Development', GITHUB_SHA: 'a'.repeat(40), GITHUB_RUN_ID: '1', GITHUB_EVENT_NAME: 'pull_request', GITHUB_REF: 'refs/pull/1/merge' },
    })
    if (scenario === 'valid') {
      execute()
      const manifest: unknown = JSON.parse(await readFile(join(directory, 'artifacts/release/release.json'), 'utf8'))
      expect(manifest).toMatchObject({ sourceCommit: 'a'.repeat(40), checksPassedBeforePackaging: null, publication: expect.stringContaining('Candidate only') })
      expect(await readFile(join(directory, 'artifacts/release/dist/index.html'), 'utf8')).toContain('Controlled fixture')
    } else {
      let stderr = ''
      try { execute() } catch (error) {
        if (error && typeof error === 'object' && 'stderr' in error && Buffer.isBuffer(error.stderr)) stderr = error.stderr.toString('utf8')
        else throw error
      }
      expect(stderr).toContain(scenario === 'private-map' ? 'Private maps/environment files cannot be published' : 'Private build canary leaked')
    }
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
