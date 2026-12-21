import { randomUUID } from 'node:crypto'
import { createInterface } from 'node:readline/promises'

export type OperatorIO = { interactive: boolean; question(prompt: string): Promise<string> }
const terminalSafe = (value: unknown) => JSON.stringify(value).replace(/[\u202a-\u202e\u2066-\u2069]/g, (char) => `\\u${char.charCodeAt(0).toString(16)}`)

export async function confirm(summary: unknown, io?: OperatorIO): Promise<boolean> {
  const interactive = io?.interactive ?? Boolean(process.stdin.isTTY && process.stderr.isTTY)
  if (!interactive) return false
  const id = randomUUID()
  const prompt = `Human review required. No source will be written.\n${terminalSafe(summary)}\nType APPROVE ${id} to allow this exact proposal, or anything else to deny: `
  try {
    if (io) return await io.question(prompt) === `APPROVE ${id}`
    const reader = createInterface({ input: process.stdin, output: process.stderr })
    try { return await reader.question(prompt, { signal: AbortSignal.timeout(30000) }) === `APPROVE ${id}` }
    finally { reader.close() }
  } catch { return false }
}
