import { isAbsolute, parse } from 'node:path'
import { realpath, stat } from 'node:fs/promises'
import { z } from 'zod'

const rootsSchema = z.record(z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/), z.string().min(1)).refine(
  (roots) => Object.keys(roots).length > 0 && Object.keys(roots).length <= 10,
)

export async function loadProjects(raw: string | undefined): Promise<ReadonlyMap<string, string>> {
  try {
    const roots = rootsSchema.parse(JSON.parse(raw ?? 'null'))
    const projects = new Map<string, string>()
    for (const [id, directory] of Object.entries(roots)) {
      if (!isAbsolute(directory)) throw new Error()
      const canonical = await realpath(directory)
      if (canonical === parse(canonical).root || !(await stat(canonical)).isDirectory()) throw new Error()
      projects.set(id, canonical)
    }
    return projects
  } catch {
    throw new Error('Invalid HW5_PROJECT_ROOTS: configure existing absolute project directories.')
  }
}
