import assert from 'node:assert/strict'
import { test } from 'node:test'
import { detect } from '../src/infrastructure/detect.js'

const fakeKey = 'ghp_' + 'SyntheticOnly'.repeat(3)
const fakeToken = 'LocalFixtureToken'.repeat(2)

test('AST handles typed multiline literals, object properties, assignments and binding defaults', () => {
  const source = `const apiKey: string =\n '${fakeKey}';\nconst settings = { clientSecret: \`${fakeToken}\` };\nsettings.password = '${fakeToken}';\nconst { accessToken = '${fakeToken}' } = settings;`
  const result = detect('src/config.ts', source)
  assert.equal(result.syntaxError, false)
  assert.equal(result.findings.length, 4)
  assert.ok(result.findings.every((finding) => finding.engine === 'ast' && finding.maskedValue === '[REDACTED]'))
  assert.equal(result.findings[0]?.line, 2)
  const serialized = JSON.stringify(result)
  assert.ok(!serialized.includes(fakeKey) && !serialized.includes(fakeToken))
})

test('regex detects env/JSON credentials, unmasked Bearer and known prefixes without execution', () => {
  const source = `API_KEY=${fakeKey}\n{"client_secret":"${fakeToken}"}\nAuthorization: Bearer ${fakeToken}\ncomment: AKIA${'A'.repeat(16)}`
  const result = detect('.env', source)
  assert.equal(result.findings.length, 4)
  assert.ok(result.findings.every((finding) => finding.engine === 'regex'))
  assert.ok(result.findings.some((finding) => finding.ruleId === 'bearer-token'))
  assert.ok(result.findings.some((finding) => finding.ruleId === 'credential-format'))
})

test('filters placeholders, ordinary values and public non-secret identifiers', () => {
  const result = detect('safe.tsx', `const apiKey = 'your_api_key_here'; const token = '[REDACTED]'; const password = '********'; const title = 'ordinary-title'; const x = import.meta.env.VITE_ANALYTICS_ID;`)
  assert.deepEqual(result.findings, [])
  assert.equal(result.syntaxError, false)
})

test('reports public secret-like references, parse failures, and bounded findings honestly', () => {
  const result = detect('public.ts', `const x = import.meta.env.VITE_ADMIN_SECRET; const y = process.env['NEXT_PUBLIC_API_KEY'];`)
  assert.equal(result.findings.filter((finding) => finding.ruleId === 'public-env-reference').length, 2)
  assert.equal(detect('broken.ts', 'const x = ;').syntaxError, true)
  const many = detect('many.env', Array.from({ length: 510 }, (_, i) => `API_KEY_${i}=${fakeToken}`).join('\n'))
  assert.equal(many.findings.length, 500)
  assert.equal(many.truncated, true)
})
