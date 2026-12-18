import { readFile, realpath, rename, unlink, writeFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { randomUUID } from 'node:crypto'
import { inspectAccessibility, inspectPerformance } from './browser-qa.js'
import { componentSegments, labRoot } from './component-server.js'
import { geminiModel } from './gemini.js'
import { componentSchema, createQaAgent, reviewProposal, type Proposal } from './qa-agent.js'
import { connectComponents, localUrl } from './qa-mcp.js'

async function applyComponent(proposal: Proposal) {
  const segments = componentSegments(proposal.path)
  if (!segments) throw new Error('Component path is outside the writable scope.')
  const file = await realpath(resolve(labRoot, ...segments))
  if (componentSegments(relative(labRoot, file))?.join('/') !== proposal.path) {
    throw new Error('Component path has changed since it was reviewed.')
  }

  const temporary = `${file}.${randomUUID()}.tmp`
  let staged = false
  try {
    await writeFile(temporary, proposal.updated, { flag: 'wx', encoding: 'utf8' })
    staged = true
    if (await readFile(file, 'utf8') !== proposal.original) {
      throw new Error('Component contents changed since the review. Generate a new proposal.')
    }
    await rename(temporary, file)
  } finally {
    if (staged) await unlink(temporary).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error
    })
  }
}

async function main() {
  const address = localUrl(process.env.QA_URL ?? 'http://127.0.0.1:4173/').href
  const evidence = process.argv.includes('--observe') ? {
    accessibility: await inspectAccessibility(address),
    performance: await inspectPerformance(address),
  } : null
  if (evidence) console.log(JSON.stringify(evidence, null, 2))

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY or GOOGLE_API_KEY. Live Gemini tool calls and Gemini-generated diffs were skipped.')

  const client = await connectComponents(process.env.QA_MCP_URL ?? 'http://127.0.0.1:3002/mcp')
  try {
    const { agent, proposals } = createQaAgent(geminiModel(apiKey, process.env.GEMINI_MODEL ?? 'gemini-3.8-flash'), async (path) => {
      const result = await client.callTool({ name: 'read_frontend_component', arguments: { path } })
      if (result.isError) throw new Error('Custom MCP rejected the path or could not read the component.')
      return componentSchema.parse(result.structuredContent)
    }, evidence)

    const { text } = await agent.generate({ prompt: `Report QA for ${address}. Verify the component reader and use the observations if available.` })
    console.log(text)
    for (const proposal of proposals) {
      const displayDiff = proposal.diff.replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g, (char) => JSON.stringify(char).slice(1, -1))
      console.log(displayDiff)
      let reply: string | undefined
      if (process.argv.includes('--review') && process.stdin.isTTY) {
        const input = createInterface({ input: process.stdin, output: process.stderr })
        try { reply = await input.question(`To write ${proposal.path}, type APPLY ${proposal.id}: `) }
        finally { input.close() }
      }
      console.log(`${proposal.path}: ${await reviewProposal(proposal, reply, applyComponent)}`)
    }
  } finally {
    await client.close()
  }
}

try { await main() }
catch (error) {
  console.error(error instanceof Error ? error.message : 'Local QA failed.')
  process.exitCode = 1
}
