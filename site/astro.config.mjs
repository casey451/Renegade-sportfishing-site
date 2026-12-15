import { defineConfig } from 'astro/config';
import { existsSync, readdirSync, rmdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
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
  // sitemap-index.xml (04 §6): the lab routes, the 404 and /book/ (reached only from a chosen departure) are left out.
  integrations: [
    cspHash(),
    noStandIns,
    sitemap({ filter: (page) => !page.includes('/lab/') && !page.endsWith('/404/') && !page.endsWith('/404.html') && !page.endsWith('/book/') }),
  ],
  site: 'https://renegadesportfishingsd.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  vite: { build: { assetsInlineLimit: 0 } },
});
