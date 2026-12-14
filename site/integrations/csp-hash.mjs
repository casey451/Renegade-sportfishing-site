// Astro integration: after the build, hash every inline <script> in dist/ and write the hashes into the
// Content-Security-Policy in dist/_headers, so `script-src` stays strict ('self' plus exact hashes, no
// 'unsafe-inline'). The site's only inline scripts are the two that must run before first paint
// (src/scripts/boot.js and still.js, 04 §3). public/_headers carries the token 'sha256-INLINE' where they go.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOKEN = "'sha256-INLINE'";

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith('.html')) yield p;
  }
}

export default function cspHash() {
  return {
    name: 'csp-hash',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const hashes = new Set();
        for (const file of htmlFiles(dist)) {
          for (const [, attrs, body] of readFileSync(file, 'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
            if (/\bsrc\s*=/.test(attrs) || !body) continue;
            if (/\btype\s*=\s*["']?(?!module|text\/javascript)[\w/+-]+/.test(attrs)) continue; // JSON-LD and other data blocks do not execute
            hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
          }
        }
        const headers = join(dist, '_headers');
        const text = readFileSync(headers, 'utf8');
        if (!text.includes(TOKEN)) throw new Error(`csp-hash: ${TOKEN} not found in _headers`);
        writeFileSync(headers, text.replace(TOKEN, [...hashes].sort().join(' ')));
        logger.info(`${hashes.size} inline script hash(es) written to _headers`);
      },
    },
  };
}
