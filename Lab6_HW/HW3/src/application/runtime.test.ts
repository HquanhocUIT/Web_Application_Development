import { expect, test } from 'vitest'

test(`verification executes on a supported Node runtime (${process.versions.node})`, () => {
  const [major = 0, minor = 0] = process.versions.node.split('.').map(Number)
  expect(major > 24 || (major === 24 && minor >= 12)).toBe(true)
})
