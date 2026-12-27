import { randomUUID } from 'node:crypto'
import { lstat, open, realpath, rename, unlink } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { readScoped, scopedDirectory, segments } from './files.js'
import { limits } from '../domain/report.js'
const active = new Set<string>()

/** Existing-file atomic replacement after approval; no general write or shell API. */
export async function applyScoped(root: string, path: string, expected: string, updated: string, signal?: AbortSignal): Promise<void> {
  const parts = segments(path), absolute = resolve(root, ...parts)
  const canonical = await realpath(absolute)
  if (active.has(canonical) || signal?.aborted || Buffer.byteLength(updated) > limits.fileBytes) throw new Error('Source unavailable.')
  active.add(canonical)
  let temporary: string | undefined
  try {
    const current = async () => new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await readScoped(root, absolute))
    if (await current() !== expected) throw new Error('Source changed.')
    const parentPath = parts.slice(0, -1).join('/') || '.'
    const parent = await scopedDirectory(root, parentPath), mode = (await lstat(absolute)).mode & 0o777
    temporary = join(parent, `.hw5-approved-${randomUUID()}.tmp`)
    const file = await open(temporary, 'wx', mode)
    try { await file.writeFile(updated, 'utf8'); await file.sync() } finally { await file.close() }
    if (signal?.aborted || await scopedDirectory(root, parentPath) !== parent || await current() !== expected) throw new Error('Source changed.')
    if (signal?.aborted) throw new Error('Cancelled.')
    await rename(temporary, absolute)
  } finally {
    if (temporary) await unlink(temporary).catch(() => {})
    active.delete(canonical)
  }
}
