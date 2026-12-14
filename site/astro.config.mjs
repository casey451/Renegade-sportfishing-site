import { defineConfig } from 'astro/config';

// Static output. Scripts are never inlined so the CSP can stay `script-src 'self'` (04 §9).
export default defineConfig({
  output: 'static',
  site: 'https://renegadesportfishingsd.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  vite: { build: { assetsInlineLimit: 0 } },
});
