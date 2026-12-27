import { z } from 'zod'

export const vitalNames = ['LCP', 'INP', 'CLS'] as const
export type VitalName = typeof vitalNames[number]
export const vitalBudgets = {
  LCP: { unit: 'millisecond', maxExclusive: 2500 },
  INP: { unit: 'millisecond', maxExclusive: 200 },
  CLS: { unit: 'none', maxExclusive: 0.1 },
} as const
const inputSchema = z.object({ name: z.enum(vitalNames), value: z.number().finite().nonnegative() })
export interface VitalSample { name: VitalName; value: number; unit: 'millisecond' | 'none'; maxExclusive: number; meetsTarget: boolean }

/** Pick only numeric metric data; never forward entries, DOM, ids or attribution. */
export function readVital(input: unknown): VitalSample | undefined {
  const result = inputSchema.safeParse(input)
  if (!result.success) return undefined
  const { name, value } = result.data, budget = vitalBudgets[name]
  return { name, value, unit: budget.unit, maxExclusive: budget.maxExclusive, meetsTarget: value < budget.maxExclusive }
}
