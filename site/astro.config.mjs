import { defineConfig } from 'astro/config';
import cspHash from './integrations/csp-hash.mjs';

// Static output. Bundled scripts are never inlined; the two hand-placed inline scripts that must run before
// first paint (04 §3) are allowed by hash, which csp-hash writes into dist/_headers. No 'unsafe-inline' for scripts.
export default defineConfig({
  output: 'static',
  integrations: [cspHash()],
  site: 'https://renegadesportfishingsd.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  vite: { build: { assetsInlineLimit: 0 } },
});
