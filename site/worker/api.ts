// The Worker (04 §5). Only /api/* reaches it (`run_worker_first` in wrangler.jsonc); every other path is served
// straight from the static assets and never runs this code.
//   GET  /api/conditions.json  live sky, air and sea for the hero (worker/conditions.ts)
//   GET  /api/trips.json       departures for the booking calendar, from Checkfront (worker/checkfront.ts); `[]` until configured
//   POST /api/book/quote       one departure + guest count → Checkfront session and its all-in total
//   POST /api/book/form        the customer fields Checkfront asks for
//   POST /api/book/create      the booking → Checkfront's payment URL
//   any other /api/*           404 JSON
// Checkfront's token pair and account host are Cloudflare secrets (Env below); see packet/checkfront-setup.md.
import { conditionsResponse, JSON_HEADERS, type CacheLike } from './conditions.ts';
import { create, form, quote, tripsResponse, type CheckfrontEnv, type Deps } from './checkfront.ts';

interface Env extends CheckfrontEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}
declare const caches: { default: CacheLike } | undefined;

const json = (body: unknown, status: number, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, 'cache-control': 'no-store', ...extra } });

const GET_ROUTES = ['/api/conditions.json', '/api/trips.json'];
const POST_ROUTES = { '/api/book/quote': quote, '/api/book/form': form, '/api/book/create': create } as const;

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    const deps: Deps = {
      fetch: (url, init) => fetch(url, init),
      cache: typeof caches === 'undefined' ? undefined : caches.default,
      now: Date.now,
      waitUntil: (p) => ctx.waitUntil(p),
    };

    if (pathname in POST_ROUTES) {
      if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405, { allow: 'POST' });
      try {
        return await POST_ROUTES[pathname as keyof typeof POST_ROUTES](request, env, deps);
      } catch {
        return json({ error: 'unavailable' }, 503);
      }
    }
    if (!GET_ROUTES.includes(pathname)) return json({ error: 'not found' }, 404);
    if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method not allowed' }, 405, { allow: 'GET, HEAD' });

    const res = pathname === '/api/conditions.json' ? await conditionsResponse(deps) : await tripsResponse(env, deps);
    return request.method === 'HEAD' ? new Response(null, res) : res;
  },
};
