import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { z } from 'zod'

const context = z.object({
  GITHUB_ACTIONS: z.literal('true'), GITHUB_REPOSITORY: z.literal('HquanhocUIT/Web_Application_Development'),
  GITHUB_SHA: z.string().regex(/^[a-f0-9]{40}$/), GITHUB_RUN_ID: z.string().regex(/^\d+$/),
  GITHUB_EVENT_NAME: z.enum(['push', 'pull_request']), GITHUB_REF: z.string().min(1),
}).parse(process.env)
const hashes: Record<string, string> = {}
async function visit(directory: string) {
  for (const file of await readdir(directory, { withFileTypes: true })) {
    const path = `${directory}/${file.name}`
    if (file.isSymbolicLink()) throw new Error('Release output contains a link')
    if (file.isDirectory()) await visit(path)
    else {
      if (/\.map$|(?:^|\/)\.env/.test(path)) throw new Error('Private maps/environment files cannot be published')
      const bytes = await readFile(path)
      if (bytes.includes(Buffer.from('hw6-private-build-canary-do-not-publish'))) throw new Error('Private build canary leaked')
      hashes[path] = createHash('sha256').update(bytes).digest('hex')
    }
  }
}
await visit('dist')
await mkdir('artifacts/release', { recursive: true })
await cp('dist', 'artifacts/release/dist', { recursive: true })
await writeFile('artifacts/release/release.json', JSON.stringify({
  sourceCommit: context.GITHUB_SHA, repository: context.GITHUB_REPOSITORY, event: context.GITHUB_EVENT_NAME, ref: context.GITHUB_REF,
  ciRun: `https://github.com/${context.GITHUB_REPOSITORY}/actions/runs/${context.GITHUB_RUN_ID}`,
  preparedAt: new Date().toISOString(), checksPassedBeforePackaging: null,
  publication: 'Candidate only. Packaging does not verify gates. Trusted operator verifies completed CI and promotes matching source through the configured host; never auto-publish PR code.', hashes,
}, null, 2))
