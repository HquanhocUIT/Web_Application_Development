import { readFileSync } from 'node:fs'
import { parse } from 'yaml'
import { z } from 'zod'
import { expect, test } from 'vitest'

test('root CI keeps every push/PR credential-free and runs all mandatory gates from HW3', () => {
  const text = readFileSync('../../.github/workflows/ci.yml', 'utf8')
  const workflow = z.object({
    on: z.array(z.string()),
    permissions: z.object({ contents: z.literal('read') }).strict(),
    jobs: z.object({ verify: z.object({
      defaults: z.object({ run: z.object({ 'working-directory': z.literal('Lab6_HW/HW3') }) }),
      steps: z.array(z.object({ name: z.string().optional(), uses: z.string().optional(), run: z.string().optional() }).passthrough()),
    }).passthrough() }),
  }).parse(parse(text))
  expect(workflow.on.slice().sort()).toEqual(['pull_request', 'push'])
  expect(text).not.toMatch(/pull_request_target|continue-on-error|secrets\./)
  const commands = workflow.jobs.verify.steps.map((step) => step.run)
  for (const command of ['npm ci --ignore-scripts', 'npm run typecheck', 'npm run lint', 'npm run test:ci', 'npm run build', 'npm run test:e2e']) expect(commands).toContain(command)
  for (const step of workflow.jobs.verify.steps) if (step.uses) expect(step.uses).toMatch(/@[a-f0-9]{40}$/)
  const pkg: unknown = JSON.parse(readFileSync('package.json', 'utf8'))
  const { scripts } = z.object({ scripts: z.record(z.string(), z.string()) }).parse(pkg)
  expect(scripts.typecheck).toContain('tsc --noEmit')
  expect(scripts['test:ci']).toContain('vitest run')
  expect(scripts['test:e2e']).toBe('playwright test')
})
