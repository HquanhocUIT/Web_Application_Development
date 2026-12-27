import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { assertPublicEnvironment } from './src/application/public-env.ts'

export default defineConfig(({ mode }) => {
  assertPublicEnvironment(loadEnv(mode, process.cwd(), 'VITE_'))
  return {
  // Remove SDK diagnostic branches only; tracing and native Web Vitals stay enabled.
  define: { __SENTRY_DEBUG__: false },
  plugins: [react(), {
    name: 'inline-small-entry-styles',
    apply: 'build', enforce: 'post',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'asset' || !output.fileName.endsWith('.html') || typeof output.source !== 'string') continue
        output.source = output.source.replace(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="([^"]+)")[^>]*>/g, (tag: string, href: string) => {
          const sheet = bundle[href.replace(/^\//, '')]
          if (sheet?.type !== 'asset') return tag
          const css = typeof sheet.source === 'string' ? sheet.source : Buffer.from(sheet.source).toString('utf8')
          if (css.length > 32768 || /<\/style/i.test(css)) return tag
          return `<style>${css}</style>`
        })
      }
    },
  }],
  build: { rolldownOptions: { output: { codeSplitting: { groups: [
    { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
    { name: 'observability', test: /node_modules[\\/]@sentry[\\/]/, priority: 20 },
    { name: 'validation', test: /node_modules[\\/]zod[\\/]/, priority: 10 },
  ] } } } },
  server: { host: '127.0.0.1', strictPort: true },
  preview: { host: '127.0.0.1', strictPort: true },
  test: {
    // Bound concurrent jsdom/child-process imports on CI and shared machines.
    maxWorkers: 2,
    setupFiles: ['./src/validation.ts'],
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    clearMocks: true,
  },
  }
})
