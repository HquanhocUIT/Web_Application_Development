import { expect, test } from 'vitest'
import { envelopeItems, vitalSamples } from '../../tests/support/envelopes'

test('missing, unsupported and malformed vitals remain absent, never fabricated zeroes', () => {
  expect(vitalSamples([])).toEqual([])
  expect(vitalSamples([{ attributes: { 'browser.web_vital.inp.value': 'not measured' } }])).toEqual([])
  expect(vitalSamples([{ attributes: { 'browser.web_vital.cls.value': { value: 0, type: 'double' } } }])).toEqual([{ name: 'cls', value: 0, unit: 'none' }])
  expect(vitalSamples([{ attributes: { 'browser.web_vital.lcp.value': -1 } }])).toEqual([])
})
test('actual envelope items retain typed numeric metrics and skip unsupported binary items', () => {
  const raw = '{}\n{"type":"span"}\n{"items":[{"attributes":{"browser.web_vital.lcp.value":{"value":240,"type":"double"}}}]}\n'
  expect(vitalSamples(envelopeItems([raw]))).toEqual([{ name: 'lcp', value: 240, unit: 'millisecond' }])
  expect(envelopeItems(['{}\n{}\nnot-json'])).toEqual([])
})
