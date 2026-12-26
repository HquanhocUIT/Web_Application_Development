import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ mode }) => {
  for (const key of Object.keys(loadEnv(mode, process.cwd(), 'VITE_'))) {
    if (/(SECRET|PASSWORD|PRIVATE|TOKEN|CREDENTIAL)/i.test(key)) throw new Error('Private credentials must not use the public VITE_ prefix.')
  }
  return { plugins: [react(), {
    name: 'inline-small-entry-styles', apply: 'build', enforce: 'post',
    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'asset' || !output.fileName.endsWith('.html') || typeof output.source !== 'string') continue
        output.source = output.source.replace(/<link\b(?=[^>]*\brel="stylesheet")(?=[^>]*\bhref="([^"]+)")[^>]*>/g, (tag: string, href: string) => {
          const sheet = bundle[href.replace(/^\//, '')]
          if (sheet?.type !== 'asset') return tag
          const css = typeof sheet.source === 'string' ? sheet.source : Buffer.from(sheet.source).toString('utf8')
          return css.length <= 32768 && !/<\/style/i.test(css) ? `<style>${css}</style>` : tag
        })
      }
    },
  }], build: { outDir: 'web-dist', rolldownOptions: { output: { codeSplitting: { groups: [
    { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
    { name: 'validation', test: /node_modules[\\/]zod[\\/]/, priority: 10 },
  ] } } } }, server: { host: '127.0.0.1', proxy: { '/sign-cloudinary': 'http://127.0.0.1:3004' } } }
})
