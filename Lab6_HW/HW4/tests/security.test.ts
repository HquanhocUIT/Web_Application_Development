import { it, expect } from 'vitest'
import { spawnSync } from 'node:child_process'
it('rejects private public-prefix config before producing a bundle without echoing its value', () => {
  const marker = 'synthetic-private-build-canary'
  const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { encoding: 'utf8', windowsHide: true, env: { ...process.env, VITE_CLOUDINARY_API_SECRET: marker } })
  expect(result.status).not.toBe(0)
  const output = result.stdout + result.stderr
  expect(output).toContain('Private credentials must not use the public VITE_ prefix.')
  expect(output).not.toContain(marker)
})
