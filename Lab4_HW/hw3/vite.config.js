import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function inlineProductionCss() {
  return {
    name: 'inline-production-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const cssAssets = Object.values(bundle).filter(
        (asset) => asset.type === 'asset' && asset.fileName.endsWith('.css'),
      );
      const inlinedAssets = new Set();

      for (const asset of Object.values(bundle)) {
        if (asset.type !== 'asset' || !asset.fileName.endsWith('.html')) continue;

        asset.source = String(asset.source).replace(
          /<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g,
          (link, href) => {
            const css = cssAssets.find((candidate) => `/${candidate.fileName}` === href);
            if (!css) return link;
            inlinedAssets.add(css.fileName);
            return `<style>${css.source}</style>`;
          },
        );
      }

      for (const fileName of inlinedAssets) delete bundle[fileName];
    },
  };
}

export default defineConfig({
  plugins: [react(), inlineProductionCss()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:3001',
    },
  },
});
