import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execute = promisify(execFile)

// No shell, no index refresh/locks, no hooks, no fsmonitor or credential helpers.
export async function gitRead(root: string, args: readonly string[], signal?: AbortSignal): Promise<string> {
  const result = await execute('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=', '-C', root, ...args], {
    encoding: 'utf8', timeout: 3000, maxBuffer: 1024 * 1024, windowsHide: true,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: '0', GIT_TERMINAL_PROMPT: '0' },
    ...(signal ? { signal } : {}),
  })
  return result.stdout
}
