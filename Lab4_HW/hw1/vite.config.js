import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'inline-built-gallery-css',
      enforce: 'post',
      apply: 'build',
      generateBundle(_options, bundle) {
        const html = bundle['index.html'];
        const cssAssets = Object.values(bundle).filter(
          (asset) => asset.type === 'asset' && asset.fileName.endsWith('.css'),
        );

        if (!html || !cssAssets.length) return;

        const styles = cssAssets.map((asset) => String(asset.source)).join('\n');
        html.source = String(html.source)
          .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, '')
          .replace('</head>', `<style>${styles}</style></head>`);

        cssAssets.forEach(({ fileName }) => delete bundle[fileName]);
      },
    },
  ],
});
