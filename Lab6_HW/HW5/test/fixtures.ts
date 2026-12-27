import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, readdir, readFile, rm, lstat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { TestContext } from 'node:test'
import { createScanner } from '../src/application/scan.js'
import { readScoped, scopedDirectory, walk } from '../src/infrastructure/files.js'
import { gitSnapshot } from '../src/infrastructure/git.js'
import { detect } from '../src/infrastructure/detect.js'

const execute = promisify(execFile)
export async function fixture(t: TestContext) {
  const root = await mkdtemp(join(tmpdir(), 'hw5-synthetic-'))
  // mkdtemp supplies an absolute, isolated directory; never remove repository paths.
  if (resolve(root) !== root || !root.includes('hw5-synthetic-')) throw new Error('Invalid fixture root')
  t.after(() => rm(root, { recursive: true, force: true }))
  const git = async (...args: string[]) => (await execute('git', ['--no-optional-locks', '-c', 'core.hooksPath=', '-c', 'core.fsmonitor=false', '-C', root, ...args], { windowsHide: true })).stdout
  const scan = createScanner(new Map([['fixture', root]]), { directory: scopedDirectory, walk, read: readScoped, git: gitSnapshot, detect })
  return { root, git, scan }
}

export async function snapshot(root: string): Promise<Record<string, string>> {
  const result: Record<string, string> = {}
  async function collect(directory: string, prefix: string): Promise<void> {
    for (const name of (await readdir(directory)).sort()) {
      const absolute = join(directory, name), path = prefix + name
      const info = await lstat(absolute)
      if (info.isSymbolicLink()) { result[path] = '[link]'; continue }
      if (info.isDirectory()) await collect(absolute, path + '/')
      else result[path] = (await readFile(absolute)).toString('base64')
    }
  }
  await collect(root, '')
  return result
}
