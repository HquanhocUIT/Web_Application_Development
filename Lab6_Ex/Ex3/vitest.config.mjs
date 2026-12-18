import { createRequire } from 'node:module'
import { defineConfig } from 'vitest/config'

const fromEx0 = createRequire(new URL('../Ex0/package.json', import.meta.url))

export default defineConfig({
  resolve: {
    alias: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'firebase/auth'].map((name) => ({
      find: new RegExp(`^${name}$`), replacement: fromEx0.resolve(name),
    })),
    dedupe: ['react', 'react-dom'],
  },
  esbuild: { jsx: 'automatic' },
  test: { include: ['tests/unit/**/*.test.{js,jsx}'], environment: 'jsdom' },
})
