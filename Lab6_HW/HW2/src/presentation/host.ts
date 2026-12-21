import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { StringDecoder } from 'node:string_decoder'
import { Client, parseJSONRPCMessage } from '@modelcontextprotocol/client'
import type { Transport, JSONRPCMessage } from '@modelcontextprotocol/client'
import { approvalRequestSchema } from '../domain/approval.js'
import type { ApprovalRequest } from '../domain/approval.js'
import type { McpCall } from './agent.js'

export type HostConfig = { roots: string; routes?: string }
export type HostConsent = (request: ApprovalRequest) => Promise<boolean>

class ReviewedTransport implements Transport {
  onmessage?: (message: JSONRPCMessage) => void
  onerror?: (error: Error) => void
  onclose?: () => void
  child: ChildProcess | undefined
  messages = 0
  private buffer = ''
  private readonly decoder = new StringDecoder('utf8')
  constructor(private readonly config: HostConfig, private readonly ask: HostConsent) {}
  async start(): Promise<void> {
    if (this.child) throw new Error('Host already started.')
    const environment = Object.fromEntries(Object.entries(process.env).filter(([key]) => ['PATH', 'SYSTEMROOT', 'WINDIR', 'TEMP', 'TMP', 'HOME', 'USERPROFILE', 'LOCALAPPDATA'].includes(key.toUpperCase())))
    const child = this.child = spawn(process.execPath, [fileURLToPath(new URL('../server.js', import.meta.url))], { windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe', 'ipc'], env: { ...environment, HW2_PROJECT_ROOTS: this.config.roots, HW2_AUDIT_ROUTES: this.config.routes ?? '{}' } })
    child.stdout?.on('data', (chunk: Buffer) => {
      this.buffer += this.decoder.write(chunk)
      if (this.buffer.length > 10 * 1024 * 1024) { this.onerror?.(new Error('Protocol buffer exceeded.')); void this.close(); return }
      let newline: number
      while ((newline = this.buffer.indexOf('\n')) >= 0) {
        const line = this.buffer.slice(0, newline); this.buffer = this.buffer.slice(newline + 1)
        try { const message = parseJSONRPCMessage(JSON.parse(line)); this.messages++; this.onmessage?.(message) }
        catch { this.onerror?.(new Error('Invalid MCP framing.')) }
      }
    })
    child.stderr?.on('data', () => process.stderr.write('HW2 child diagnostic.\n'))
    child.on('error', () => this.onerror?.(new Error('MCP child failed.')))
    child.on('exit', () => this.onclose?.())
    child.on('message', (message: unknown) => {
      const request = approvalRequestSchema.safeParse(message)
      if (!request.success) return
      const reply = (approved: boolean) => { if (child.connected) child.send({ type: 'hw2-approval-response', requestId: request.data.requestId, approved }, () => {}) }
      void this.ask(request.data).then((approved) => reply(approved === true), () => reply(false))
    })
  }
  async send(message: JSONRPCMessage): Promise<void> {
    const stdin = this.child?.stdin
    if (!stdin?.writable) throw new Error('MCP child is unavailable.')
    await new Promise<void>((resolve, reject) => stdin.write(JSON.stringify(message) + '\n', (error) => error ? reject(new Error('MCP write failed.')) : resolve()))
  }
  async close(): Promise<void> {
    const child = this.child
    if (!child || child.exitCode !== null || child.signalCode !== null) return
    const exited = once(child, 'exit')
    child.stdin?.end()
    const timer = setTimeout(() => child.kill(), 2000)
    try { await exited } finally { clearTimeout(timer) }
  }
}

export async function openReviewedHost(config: HostConfig, ask: HostConsent = async () => false) {
  const transport = new ReviewedTransport(config, ask)
  const client = new Client({ name: 'hw2-local-operator-host', version: '0.1.0' }, { versionNegotiation: { mode: { pin: '2026-07-28' } } })
  try { await client.connect(transport) } catch { await transport.close(); throw new Error('MCP host connection failed.') }
  const call: McpCall = async (name, input, signal) => client.callTool({ name, arguments: input }, { ...(signal ? { signal } : {}), timeout: 45000 })
  return { client, call, transport, close: () => client.close() }
}
