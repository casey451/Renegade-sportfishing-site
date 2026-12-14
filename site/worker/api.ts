// The Worker (04 §5). Only /api/* reaches it (`run_worker_first` in wrangler.jsonc); every other path is served
// straight from the static assets and never runs this code.
//   /api/conditions.json  live sky, air and sea for the hero (worker/conditions.ts)
//   /api/trips.json       departures for the booking calendar, Level 3 (worker/trips.ts); empty until a service is live
//   any other /api/*      404 JSON
import { conditionsResponse, JSON_HEADERS, type CacheLike } from './conditions.ts';
import { tripsResponse } from './trips.ts';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}
declare const caches: { default: CacheLike } | undefined;

const json = (body: unknown, status: number, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, 'cache-control': 'no-store', ...extra } });

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    const route =
      pathname === '/api/conditions.json'
        ? () =>
            conditionsResponse({
              fetch: (url, init) => fetch(url, init),
              cache: typeof caches === 'undefined' ? undefined : caches.default,
              now: Date.now,
              waitUntil: (p) => ctx.waitUntil(p),
            })
        : pathname === '/api/trips.json'
          ? () => tripsResponse()
          : null;
    if (!route) return json({ error: 'not found' }, 404);
    if (request.method !== 'GET' && request.method !== 'HEAD')
      return json({ error: 'method not allowed' }, 405, { allow: 'GET, HEAD' });

    const res = await route();
    return request.method === 'HEAD' ? new Response(null, res) : res;
  },
};
