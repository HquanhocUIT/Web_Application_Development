import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { expect, test } from 'vitest'
import { z } from 'zod'

test('HW6 exact Node20 push/PR quality contract preserves the prior HW3 job', () => {
  const text = readFileSync('../../.github/workflows/ci.yml', 'utf8')
  const step = z.object({ name: z.string().optional(), uses: z.string().optional(), run: z.string().optional(), with: z.record(z.string(), z.unknown()).optional() }).passthrough()
  const workflow = z.object({
    name: z.literal('Full-Stack CI Quality Pipeline'), on: z.array(z.string()),
    permissions: z.object({ contents: z.literal('read') }).strict(),
    jobs: z.object({ verify: z.unknown(), 'quality-gate': z.object({
      'runs-on': z.literal('ubuntu-latest'),
      defaults: z.object({ run: z.object({ 'working-directory': z.literal('Lab6_HW/HW6') }) }),
      steps: z.array(step),
    }).passthrough() }),
  }).parse(parse(text))
  expect(workflow.on.slice().sort()).toEqual(['pull_request', 'push'])
  expect(workflow.jobs.verify).toEqual(JSON.parse(readFileSync('tests/fixtures/hw3-ci-job.json', 'utf8')))
  const steps = workflow.jobs['quality-gate'].steps
  expect(steps.find((s) => s.uses === 'actions/checkout@v4')?.with?.['persist-credentials']).toBe(false)
  expect(steps.find((s) => s.uses === 'actions/setup-node@v4')?.with).toMatchObject({ 'node-version': '20', cache: 'npm', 'cache-dependency-path': 'Lab6_HW/HW6/package-lock.json' })
  const commands = steps.map((s) => s.run).filter((s): s is string => !!s)
  let index = -1
  for (const required of ['npm ci', 'npm run typecheck', 'npm run lint', 'npm run test', 'npm run build', 'npm run build:monitoring', 'npx playwright install --with-deps', 'npx playwright test']) {
    const next = commands.indexOf(required); expect(next).toBeGreaterThan(index); index = next
  }
  expect(text).not.toMatch(/pull_request_target|continue-on-error|secrets\./)
})
