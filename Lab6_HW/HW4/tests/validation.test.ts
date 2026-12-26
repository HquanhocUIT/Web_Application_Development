import { it, expect } from 'vitest'
import { signingSchema } from '../shared/signing.js'
import { postSchema, formatUTCDate } from '../src/components/EvidencePostCard.js'
const signing = { timestamp: 1800000000, signature: 'a'.repeat(40), folder: 'evidence-feed', apiKey: '123', cloudName: 'synthetic', ttl: 3600 }
it.each([{ timestamp: 0 }, { timestamp: 1.5 }, { timestamp: Number.MAX_SAFE_INTEGER + 1 }, { ttl: 3599 }, { folder: '../other' }, { signature: 'invalid' }, { apiKey: 'bad' }, { apiSecret: 'synthetic' }])('keeps strict signing validation after bundle optimization: %j', (override) => {
  expect(signingSchema.safeParse({ ...signing, ...override }).success).toBe(false)
})
it('preserves trimmed/bounded post validation and safe media schemes', () => {
  const post = { _id: 'id', username: ' User ', caption: ' Caption ', mediaUrl: '/media/plaza.svg', createdAt: '2026-12-01T12:00:00Z' }
  expect(postSchema.parse(post).username).toBe('User'); expect(postSchema.parse(post).caption).toBe('Caption')
  for (const override of [{ caption: '   ' }, { caption: 'x'.repeat(2001) }, { username: 'x'.repeat(81) }, { createdAt: 'invalid' }, { mediaUrl: '/media/..' }, { mediaUrl: 'javascript:alert(1)' }]) expect(postSchema.safeParse({ ...post, ...override }).success).toBe(false)
})
it('formats validated UTC dates without changing displayed days across year/leap boundaries', () => {
  expect(formatUTCDate('2024-02-29T23:59:59Z')).toBe('Feb 29, 2024')
  expect(formatUTCDate('2026-12-31T23:59:59Z')).toBe('Dec 31, 2026')
  expect(formatUTCDate('2027-01-01T00:00:00Z')).toBe('Jan 1, 2027')
  expect(formatUTCDate('bad')).toBe('Date unavailable')
})
