import { constants } from 'node:fs'
import { lstat, realpath, open, opendir } from 'node:fs/promises'
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { checkBudget, hasControl, limits, ScanError } from '../domain/report.js'
import type { SkipReason } from '../domain/report.js'

const excluded = new Set(['.git', 'node_modules', 'dist', 'build', 'coverage', 'reports', '.next', '.cache', '.venv', 'vendor'])
const deviceName = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i
export function segments(directory: string): string[] {
  if (directory === '.') return []
  const parts = directory.split('/')
  if (parts.some((part) => !part || part === '.' || part === '..' || hasControl(part) || /[\\<>:"|?*]|[. ]$/.test(part) || deviceName.test(part) || excluded.has(part.toLowerCase()))) throw new ScanError('scope')
  return parts
}

function within(root: string, target: string): boolean {
  const rel = relative(root, target)
  return !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`)
}

export async function scopedDirectory(root: string, directory: string): Promise<string> {
  let current = root
  for (const part of segments(directory)) {
    current = resolve(current, part)
    const info = await lstat(current)
    if (info.isSymbolicLink() || !info.isDirectory()) throw new ScanError('scope')
    const canonical = await realpath(current)
    if (!within(root, canonical)) throw new ScanError('scope')
  }
  if (!within(root, await realpath(current))) throw new ScanError('scope')
  return current
}

export type WalkEntry = { path: string; absolute: string; reason?: SkipReason }
export async function* walk(root: string, directory: string, signal: AbortSignal | undefined, started: number): AsyncGenerator<WalkEntry> {
  let count = 0
  async function* descend(folder: string, depth: number): AsyncGenerator<WalkEntry> {
    checkBudget(signal, started)
    const canonical = await realpath(folder)
    if (!within(root, canonical) || (await lstat(folder)).isSymbolicLink()) throw new ScanError('scope')
    const entries = await opendir(folder)
    for await (const entry of entries) {
      checkBudget(signal, started)
      const absolute = resolve(folder, entry.name)
      const path = relative(root, absolute).split(sep).join('/')
      if (++count > limits.entries) { yield { path, absolute, reason: 'entry-limit' }; return }
      if (entry.isSymbolicLink()) { yield { path, absolute, reason: 'link' }; continue }
      if (excluded.has(entry.name.toLowerCase())) { yield { path, absolute, reason: 'excluded' }; continue }
      if (entry.isDirectory()) {
        if (depth >= 40) yield { path, absolute, reason: 'depth-limit' }
        else yield* descend(absolute, depth + 1)
      } else if (entry.isFile()) yield { path, absolute }
      else yield { path, absolute, reason: 'unsupported' }
      if (count > limits.entries) return
    }
  }
  yield* descend(directory, 0)
}

export async function readScoped(root: string, absolute: string, maxBytes: number = limits.fileBytes): Promise<Buffer> {
  maxBytes = Math.min(maxBytes, limits.fileBytes)
  const canonical = await realpath(absolute)
  const path = relative(root, absolute).split(sep).join('/')
  const parts = segments(path)
  await scopedDirectory(root, parts.slice(0, -1).join('/') || '.')
  const before = await lstat(absolute)
  if (!within(root, canonical) || before.isSymbolicLink() || !before.isFile() || before.nlink > 1) throw new ScanError('scope')
  if (before.size > maxBytes) throw new RangeError('oversized')
  const file = await open(absolute, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0))
  try {
    const info = await file.stat()
    if (!info.isFile() || info.ino !== before.ino || info.dev !== before.dev) throw new ScanError('scope')
    const buffer = Buffer.alloc(maxBytes + 1)
    let offset = 0
    while (offset < buffer.length) {
      const { bytesRead } = await file.read(buffer, offset, buffer.length - offset, offset)
      if (!bytesRead) break
      offset += bytesRead
    }
    if (offset > maxBytes) throw new RangeError('oversized')
    if (await realpath(absolute) !== canonical || (await lstat(absolute)).isSymbolicLink()) throw new ScanError('scope')
    return buffer.subarray(0, offset)
  } finally { await file.close() }
}
