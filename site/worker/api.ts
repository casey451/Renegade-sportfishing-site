// Stub. Phase task 6 adds /api/conditions.json (and /api/trips.json at booking Level 3).
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/conditions.json') {
      // Until task 6: "no data", which the scene system reads as a clear sky and no readout.
      return new Response('{}', { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'not found' }), {
        status: 404,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
