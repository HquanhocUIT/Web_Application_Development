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


const customNames = { 'hw6.web_vital.lcp': 'LCP', 'hw6.web_vital.inp': 'INP', 'hw6.web_vital.cls': 'CLS' } as const
const customMetric = z.object({ name: z.enum(['hw6.web_vital.lcp', 'hw6.web_vital.inp', 'hw6.web_vital.cls']),
  value: z.number().finite().nonnegative(), unit: z.enum(['millisecond', 'none']), type: z.literal('distribution'), timestamp: z.number().finite().positive() })
export function applicationVitals(items: unknown[]) {
  const result: { name: 'LCP' | 'INP' | 'CLS'; value: number; unit: 'millisecond' | 'none'; timestamp: number }[] = []
  function visit(input: unknown): void {
    if (!input || typeof input !== 'object') return
    const metric = customMetric.safeParse(input)
    if (metric.success) result.push({ name: customNames[metric.data.name], value: metric.data.value, unit: metric.data.unit, timestamp: metric.data.timestamp })
    for (const value of Object.values(input)) visit(value)
  }
  items.forEach(visit)
  return result
}
