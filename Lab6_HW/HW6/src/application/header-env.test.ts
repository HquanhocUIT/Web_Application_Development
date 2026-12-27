import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { expect, test } from 'vitest'

test('security headers use the same production env files and shell precedence as the client build', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'hw6-header-env-'))
  if (!resolve(directory).startsWith(resolve(join(tmpdir(), 'hw6-header-env-')))) throw new Error('Unexpected fixture path')
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('VITE_')))
  const script = resolve('scripts/secure-headers.ts'), loader = pathToFileURL(resolve('node_modules/tsx/dist/loader.mjs')).href
  const run = (overrides: Record<string, string> = {}) => execFileSync(process.execPath, ['--import', loader, script], {
    cwd: directory, env: { ...env, ...overrides }, stdio: 'pipe', encoding: 'utf8', windowsHide: true, timeout: 5000,
  })
  try {
    await mkdir(join(directory, 'dist'))
    await writeFile(join(directory, 'dist/index.html'), '<!doctype html><style>body{color:#111}</style><title>Fixture</title>')
    await writeFile(join(directory, '.env.production'), 'VITE_SENTRY_DSN=https://public@file.ingest.invalid/1\nVITE_TRACE_API_ORIGIN=https://api.s3t-lab6.uit.edu.vn/\n')
    run()
    const fromFile = await readFile(join(directory, 'dist/_headers'), 'utf8')
    expect(fromFile).toContain('https://file.ingest.invalid')
    expect(fromFile).toContain('https://api.s3t-lab6.uit.edu.vn')
    expect(fromFile).not.toMatch(/unsafe-inline|unsafe-eval/)
    run({ VITE_SENTRY_DSN: 'https://public@env.ingest.invalid/1', VITE_TRACE_API_ORIGIN: '' })
    const fromShell = await readFile(join(directory, 'dist/_headers'), 'utf8')
    expect(fromShell).toContain('https://env.ingest.invalid')
    expect(fromShell).not.toContain('file.ingest.invalid')
    expect(fromShell).not.toContain('api.s3t-lab6.uit.edu.vn')
    run({ VITE_SENTRY_TUNNEL: '/monitoring/envelope', VITE_TRACE_API_ORIGIN: '' })
    expect(await readFile(join(directory, 'dist/_headers'), 'utf8')).not.toContain('ingest.invalid')
    await writeFile(join(directory, '.env.production'), 'VITE_API_KEY=synthetic-private-canary\n')
    let errorOutput = ''
    try { run() } catch (error) {
      if (error && typeof error === 'object' && 'stderr' in error) errorOutput = String(error.stderr)
      else throw error
    }
    expect(errorOutput).toContain('Privileged frontend configuration name rejected')
    expect(errorOutput).not.toContain('synthetic-private-canary')
  } finally { await rm(directory, { recursive: true, force: true }) }
}, 25_000)
