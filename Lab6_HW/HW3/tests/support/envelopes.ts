import { z } from 'zod'

export const envelopeList = z.array(z.string()).max(1000)
export function envelopeItems(envelopes: readonly string[]): unknown[] {
  const items: unknown[] = []
  for (const text of envelopes) {
    const lines = text.split('\n')
    for (let i = 1; i + 1 < lines.length; i += 2) {
      try { items.push(JSON.parse(lines[i + 1] ?? '') as unknown) } catch { /* binary/unsupported item is not claimed as telemetry evidence */ }
    }
  }
  return items
}
export function vitalSamples(items: unknown[]): { name: 'lcp' | 'inp' | 'cls'; value: number; unit: 'millisecond' | 'none' }[] {
  const found: ReturnType<typeof vitalSamples> = []
  function visit(input: unknown) {
    if (!input || typeof input !== 'object') return
    for (const [key, value] of Object.entries(input)) {
      const name = /^browser\.web_vital\.(lcp|inp|cls)\.value$/.exec(key)?.[1]
      if (name === 'lcp' || name === 'inp' || name === 'cls') {
        const parsed = z.union([z.number().finite().nonnegative(), z.object({ value: z.number().finite().nonnegative() })]).safeParse(value)
        if (parsed.success) found.push({ name, value: typeof parsed.data === 'number' ? parsed.data : parsed.data.value, unit: name === 'cls' ? 'none' : 'millisecond' })
      } else visit(value)
    }
  }
  items.forEach(visit)
  return found
}
