import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { z } from 'zod'

export async function reserveReportDirectory(base: string, run: string, stage: string): Promise<string> {
  const id = z.string().regex(/^[a-z0-9][a-z0-9-]{0,63}$/).parse(run)
  const phase = z.enum(['before', 'after']).parse(stage)
  const parent = resolve(base, id); await mkdir(parent, { recursive: true })
  const directory = resolve(parent, phase)
  try { await mkdir(directory) }
  catch { throw new Error('Report stage exists or cannot be created. Choose a fresh run ID; previous reports were not overwritten.') }
  return directory
}
