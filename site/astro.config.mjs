import { defineConfig } from 'astro/config';
import { existsSync, readdirSync, rmdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import cspHash from './integrations/csp-hash.mjs';

// Stand-in gallery photos (public/gallery/stand-in/, 05 task 8) are for the lab route only: a normal build drops them.
const noStandIns = {
  name: 'no-stand-ins',
  hooks: {
    'astro:build:done': ({ dir }) => {
      if (process.env.MOTION_LAB) return;
      rmSync(fileURLToPath(new URL('gallery/stand-in/', dir)), { recursive: true, force: true });
      const gallery = fileURLToPath(new URL('gallery/', dir));
      if (existsSync(gallery) && !readdirSync(gallery).length) rmdirSync(gallery);
    },
  },
};

// Static output. Bundled scripts are never inlined; the two hand-placed inline scripts that must run before
// first paint (04 §3) are allowed by hash, which csp-hash writes into dist/_headers. No 'unsafe-inline' for scripts.
export default defineConfig({
  output: 'static',
  integrations: [cspHash(), noStandIns],
  site: 'https://renegadesportfishingsd.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  vite: { build: { assetsInlineLimit: 0 } },
});
