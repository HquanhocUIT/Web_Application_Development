import { MockLanguageModelV4 } from 'ai/test'

export const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 }, outputTokens: { total: 1, text: 1, reasoning: 0 } }
export function modelCalling(name: string, input: Record<string, unknown>, always = false) {
  let count = 0
  return new MockLanguageModelV4({ doGenerate: async () => {
    count++
    return { content: always || count === 1 ? [{ type: 'tool-call', toolCallId: `call-${count}`, toolName: name, input: JSON.stringify(input) }] : [{ type: 'text', text: 'Controlled model complete.' }], usage, finishReason: { unified: always || count === 1 ? 'tool-calls' : 'stop', raw: undefined }, warnings: [] }
  } })
}
