import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { delimiter, isAbsolute, relative, resolve, sep } from 'node:path'
import { realpath, stat } from 'node:fs/promises'
import type { GitState } from '../domain/report.js'

const execute = promisify(execFile)

async function gitExecutable(root: string): Promise<string> {
  // Never let platform executable lookup run a git shim from the inspected project/CWD.
  for (const entry of (process.env.PATH ?? '').split(delimiter)) {
    if (!isAbsolute(entry)) continue
    try {
      const candidate = await realpath(resolve(entry, process.platform === 'win32' ? 'git.exe' : 'git'))
      const fromRoot = relative(root, candidate)
      if (!isAbsolute(fromRoot) && fromRoot !== '..' && !fromRoot.startsWith(`..${sep}`)) continue
      if ((await stat(candidate)).isFile()) return candidate
    } catch { /* Try the next operator-owned absolute PATH entry. */ }
  }
  throw new Error('Trusted Git executable unavailable.')
}

// No shell, no index refresh/locks, no hooks, no fsmonitor or credential helpers.
export async function gitRead(root: string, args: readonly string[], signal?: AbortSignal): Promise<string> {
  const result = await execute(await gitExecutable(root), ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=', '-C', root, ...args], {
    encoding: 'utf8', timeout: 3000, maxBuffer: 1024 * 1024, windowsHide: true,
    env: { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_'))), GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0' },
    ...(signal ? { signal } : {}),
  })
  return result.stdout
}

export async function gitSnapshot(root: string, signal?: AbortSignal): Promise<{ available: boolean; states: ReadonlyMap<string, GitState[]> }> {
  const states = new Map<string, GitState[]>()
  try {
    const top = (await gitRead(root, ['rev-parse', '--show-toplevel'], signal)).trim()
    const output = await gitRead(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignored=matching', '--', '.'], signal)
    const records = output.split('\0')
    const record = (gitPath: string, code: string) => {
      const path = relative(root, resolve(top, gitPath))
      if (isAbsolute(path) || path === '..' || path.startsWith(`..${sep}`)) return
      const normalized = path.split(sep).join('/') + (gitPath.endsWith('/') ? '/' : '')
      const flags: GitState[] = code === '??' ? ['untracked'] : code === '!!' ? ['ignored'] : []
      if (!flags.length) {
        if (code[0] !== ' ') flags.push('staged')
        if (code[1] !== ' ') flags.push('unstaged')
      }
      states.set(normalized, flags.length ? flags : ['unknown'])
    }
    for (let i = 0; i < records.length; i++) {
      const entry = records[i]
      if (!entry) continue
      const code = entry.slice(0, 2)
      record(entry.slice(3), code)
      if (/[RC]/.test(code)) { const original = records[++i]; if (original) record(original, code) }
    }
    return { available: true, states }
  } catch {
    return { available: false, states }
  }
}
