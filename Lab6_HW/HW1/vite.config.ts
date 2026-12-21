import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'

export default defineConfig({
  plugins: [react(), {
    name: 'preload-story-artwork',
    apply: 'build',
    transformIndexHtml() {
      return ['/demo/arena.svg', '/demo/studio.svg'].map((href) => ({
        tag: 'link', attrs: { rel: 'preload', as: 'image', href, fetchpriority: 'high' }, injectTo: 'head' as const,
      }))
    },
  }, {
    name: 'inline-small-entry-styles',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      // This small stylesheet is needed on every view; inline it to remove a blocking request.
      const hashes = new Set<string>()
      for (const output of Object.values(bundle)) {
        if (output.type !== 'asset' || !output.fileName.endsWith('.html') || typeof output.source !== 'string') continue
        output.source = output.source.replace(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="([^"]+)")[^>]*>/g, (tag: string, href: string) => {
          const stylesheet = bundle[href.replace(/^\//, '')]
          if (stylesheet?.type !== 'asset' || typeof stylesheet.source !== 'string' || stylesheet.source.length > 16_384 || /<\/style/i.test(stylesheet.source)) return tag
          hashes.add(`sha256-${createHash('sha256').update(stylesheet.source).digest('base64')}`)
          return `<style>${stylesheet.source}</style>`
        })
      }
      // Hosts using a strict CSP can allow the exact generated style without unsafe-inline.
      if (hashes.size) this.emitFile({ type: 'asset', fileName: 'style-csp-hashes.json', source: JSON.stringify({ styleSrcHashes: [...hashes] }, null, 2) })
    },
  }],
  build: { outDir: 'dist/client' },
  server: { proxy: { '/api': 'http://127.0.0.1:4001' } },
  test: { environment: 'jsdom', include: ['client/**/*.test.tsx'] },
})
