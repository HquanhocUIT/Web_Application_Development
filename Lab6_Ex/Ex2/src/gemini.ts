import { randomUUID } from 'node:crypto'
import { FunctionCallingConfigMode, GoogleGenAI, type Content, type Part } from '@google/genai'
import type { LanguageModel } from 'ai'

type ModelV3 = Extract<LanguageModel, { specificationVersion: 'v3' }>

// The QA agent uses text and function calls only. Tool execution stays in ToolLoopAgent.
export function geminiModel(apiKey: string, modelId: string): ModelV3 {
  const genai = new GoogleGenAI({ apiKey })
  const calls = new Map<string, Part>()

  return {
    specificationVersion: 'v3',
    provider: 'google.genai',
    modelId,
    supportedUrls: {},
    async doGenerate({ prompt, tools = [], toolChoice, abortSignal, maxOutputTokens }) {
      const contents: Content[] = []
      const instructions: string[] = []
      for (const message of prompt) {
        if (message.role === 'system') {
          instructions.push(message.content)
          continue
        }

        const parts = message.content.flatMap((part): Part[] => {
          if (part.type === 'text') return [{ text: part.text }]
          if (part.type === 'tool-call') {
            const original = calls.get(part.toolCallId)
            if (!original) throw new Error('Unknown Gemini tool call in model history.')
            return [original]
          }
          if (part.type === 'tool-result') {
            const original = calls.get(part.toolCallId)?.functionCall
            const output = 'value' in part.output ? part.output.value : part.output
            return [{ functionResponse: { id: original?.id, name: part.toolName, response: { output } } }]
          }
          return []
        })
        if (parts.length) contents.push({ role: message.role === 'assistant' ? 'model' : 'user', parts })
      }

      const declarations = tools.flatMap((tool) => tool.type === 'function' ? [{
        name: tool.name, description: tool.description, parametersJsonSchema: tool.inputSchema,
      }] : [])
      const mode = toolChoice?.type === 'none' ? FunctionCallingConfigMode.NONE
        : toolChoice?.type === 'required' || toolChoice?.type === 'tool' ? FunctionCallingConfigMode.ANY
        : FunctionCallingConfigMode.AUTO

      const response = await genai.models.generateContent({
        model: modelId,
        contents,
        config: {
          abortSignal, maxOutputTokens,
          systemInstruction: instructions.join('\n\n'),
          automaticFunctionCalling: { disable: true },
          ...(declarations.length ? {
            tools: [{ functionDeclarations: declarations }],
            toolConfig: { functionCallingConfig: {
              mode, allowedFunctionNames: toolChoice?.type === 'tool' ? [toolChoice.toolName] : undefined,
            } },
          } : {}),
        },
      })

      const candidate = response.candidates?.[0]
      const result: Awaited<ReturnType<ModelV3['doGenerate']>>['content'] = []
      for (const part of candidate?.content?.parts ?? []) {
        if (part.functionCall?.name) {
          const toolCallId = part.functionCall.id ?? randomUUID()
          // Preserve Gemini's opaque thought signature when returning the tool response.
          calls.set(toolCallId, part)
          result.push({ type: 'tool-call', toolCallId, toolName: part.functionCall.name, input: JSON.stringify(part.functionCall.args ?? {}) })
        } else if (part.text && !part.thought) {
          result.push({ type: 'text', text: part.text })
        }
      }

      const raw = candidate?.finishReason
      const unified = result.some((part) => part.type === 'tool-call') ? 'tool-calls'
        : raw === 'MAX_TOKENS' ? 'length' : raw === 'SAFETY' ? 'content-filter' : raw === 'STOP' ? 'stop' : 'other'
      const usage = response.usageMetadata
      return {
        content: result,
        finishReason: { unified, raw },
        usage: {
          inputTokens: { total: usage?.promptTokenCount, noCache: undefined, cacheRead: usage?.cachedContentTokenCount, cacheWrite: undefined },
          outputTokens: { total: usage?.candidatesTokenCount, text: usage?.candidatesTokenCount, reasoning: usage?.thoughtsTokenCount },
        },
        warnings: [],
      }
    },
    async doStream() { throw new Error('The local QA command uses non-streaming generation.') },
  }
}
