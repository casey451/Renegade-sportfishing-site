import { defineConfig } from 'astro/config';
import { existsSync, readdirSync, readFileSync, rmdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';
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

// Dead weight (05 task 14): while the code-drawn sea is off (SEA_LIVE in src/data/sea.ts), Rollup still emits its
// dynamic-import chunk and public/hero/sea-*.png are still copied, though nothing asks for them. A normal build
// removes any _astro/*.js that no built page or script names, and the sea mattes when no built file names them.
// The sources stay (Fable's lab and scripts/hero/ still use them); the lab build keeps everything.
const noDeadWeight = {
  name: 'no-dead-weight',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      if (process.env.MOTION_LAB) return;
      const root = fileURLToPath(dir);
      const texts = [];
      const walk = (d) => {
        for (const name of readdirSync(d)) {
          const p = join(d, name);
          if (statSync(p).isDirectory()) walk(p);
          else if (/\.(html|js|css|json|webmanifest|xml)$/.test(name)) texts.push([p, readFileSync(p, 'utf8')]);
        }
      };
      walk(root);
      const named = (needle, self) => texts.some(([p, t]) => p !== self && t.includes(needle));
      const removed = [];
      const astro = join(root, '_astro');
      for (const name of existsSync(astro) ? readdirSync(astro) : []) {
        const p = join(astro, name);
        if (name.endsWith('.js') && !named(name, p)) (rmSync(p), removed.push('_astro/' + name));
      }
      const hero = join(root, 'hero');
      for (const name of existsSync(hero) ? readdirSync(hero) : []) {
        if (/^sea-.*\.png$/.test(name) && !named('/hero/sea-')) (rmSync(join(hero, name)), removed.push('hero/' + name));
      }
      if (removed.length) logger.info(`removed, never requested: ${removed.join(', ')}`);
    },
  },
};

// Hero loops (packet/hero-cinematic-plan.md §7): never in the repo, never in the Workers upload. They are read
// from PUBLIC_MEDIA_BASE (env or .env; R2 once Casey has uploaded them, CLAUDE.md "Hero video"); without it
// `npm run dev` reads the local, git-ignored copy in public/hero/video/ and a build has no clips (stills only).
// src/data/scenes.ts reads the answer as __MEDIA_BASE__. A build drops the local copy from dist/ unless the
// build itself points at it (a local preview); public/.assetsignore keeps it out of a deploy either way.
const LOCAL_VIDEO = '/hero/video/';
const mediaBaseFor = (mode, command) =>
  process.env.PUBLIC_MEDIA_BASE ?? loadEnv(mode, process.cwd(), 'PUBLIC_').PUBLIC_MEDIA_BASE ?? (command === 'serve' ? LOCAL_VIDEO : '');
const heroVideo = {
  name: 'hero-video',
  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const base = mediaBaseFor('production', 'build');
      logger.info(base ? `hero clips from ${base}` : 'no PUBLIC_MEDIA_BASE: hero stills only, no clips');
      if (base !== LOCAL_VIDEO) rmSync(fileURLToPath(new URL('hero/video/', dir)), { recursive: true, force: true });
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
    noDeadWeight,
    heroVideo,
    sitemap({ filter: (page) => !page.includes('/lab/') && !page.endsWith('/404/') && !page.endsWith('/404.html') && !page.endsWith('/book/') }),
  ],
  site: 'https://renegadesportfishingsd.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  vite: {
    build: { assetsInlineLimit: 0 },
    plugins: [{ name: 'media-base', config: (_, { mode, command }) => ({ define: { __MEDIA_BASE__: JSON.stringify(mediaBaseFor(mode, command)) } }) }],
  },
});
