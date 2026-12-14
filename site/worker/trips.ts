// /api/trips.json: departures for the booking calendar (booking Level 3, 05 task 16). Provider-neutral (notes.md,
// Dec 14): whichever service Casey picks, its adapter lives here and maps that service's availability into the one
// shape the site reads, `Availability` in src/scripts/booking.ts. Its API keys go in Cloudflare secrets (Env),
// never in the repo. Until then the list is empty, which the site reads as "no live dates" (CALENDAR_LIVE is false).
//
// Task 16: add `loadTrips(env)` for the chosen service, cache 5 minutes with the Cache API as conditions.ts does,
// and on any upstream failure answer `[]` with a short cache, never an error.
import type { Availability } from '../src/scripts/booking.ts';
import { JSON_HEADERS } from './conditions.ts';

export async function tripsResponse(): Promise<Response> {
  const list: Availability[] = [];
  return new Response(JSON.stringify(list), { headers: { ...JSON_HEADERS, 'cache-control': 'public, max-age=60' } });
}
