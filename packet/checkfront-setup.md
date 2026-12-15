# Checkfront: setup and go-live (Casey, Dec 14, 2026)

Casey chose **Checkfront** (Dec 14). The site keeps its own calendar and booking pages in our design; Checkfront holds trips, seats, bookings and payments. Cost per Checkfront's pricing page: one plan, $99/month + 3% on online bookings (none on offline bookings), fee can be absorbed or passed on, API included, no fee on API bookings. API access is **not available on a trial**.

## How the site connects (for Claude Code; built Dec 14, 2026)
Code: `site/worker/checkfront.ts` (all Checkfront calls; the comment at its top lists every API field relied on, verified vs assumed), routes in `site/worker/api.ts`, client in `site/src/scripts/booking.ts` (adapter) and `site/src/scripts/book.ts` + `site/src/pages/book.astro` (our booking page). Tests: `worker/test/checkfront.test.ts` (constructed fixtures), `scripts/book-check.mjs` (Playwright, mocked API).
- **Server to server only.** Token pair as HTTP Basic (API Key = username, API Secret = password), `X-On-Behalf: off` (customer rules), `X-Forwarded-For` = the visitor's IP on booking calls. The browser talks only to our Worker; it never sees the key, the secret, a SLIP or a price it could change.
- **Calendar:** `GET /api/trips.json` → `GET /api/3.0/item?item_id=<ours>&start_date&end_date&param[<guests>]=1&rules=soft`, six month-sized ranges in parallel, mapped from each day in `rate.dates` (stock T > 0 = a departure; A = seats open) into the `Availability` shape. Cached 5 minutes; if Checkfront fails, the last good list for up to an hour, else `[]`. Only items listed in `src/data/trips.ts` (`booking.checkfront`) are ever shown or sold.
- **Booking (POST, same origin, JSON only):** `/api/book/quote` (rated item for that date and guest count → SLIP → `booking/session` → the session's total), `/api/book/form` (`booking/form`, customer fields only, cached 5 min), `/api/book/create` (input checked against the form, session read back and checked, total compared with what the visitor was shown, then `booking/create` → `request.data.url`). The visitor then pays on Checkfront's page.
- **Payment:** on Checkfront's payment page (the URL from booking/create, accepted only on our account's host or a checkfront.com host). Still to ask Checkfront: (1) can that page be styled (colours, fonts, logo, custom CSS)? (2) can payment be taken on our own page and attached to the booking?
- **Switch:** `BOOKING.provider` is `'checkfront'`, `BOOKING.live` is `false` (`site/src/data/site.ts`). While false the site is exactly as before: Book → H&M Landing, calendar empty, no booking script. `/book/` exists but only shows "Dates coming soon" / Full Schedule.
- Docs: https://checkfront-api.readthedocs.io/ (auth: /overview/auth.html, booking steps: /guide/how_to.html); create's response fields from Checkfront's PHP SDK cart example (github.com/Checkfront/PHP-SDK, examples/cart/create.php).

## Casey's go-live steps (plain)
1. **Jimmy creates the account** (`JIMMY-SETUP-GUIDE.md` account 3) and adds you as an administrator. You get the account address, like `renegadesportfishing.checkfront.com`.
2. **Trips get set up in Checkfront.** Claude can do this in your browser from your Checkfront login, with your yes for that step, or walk you through it. What gets created:
   - Open Party: one item per trip length (Half, 3/4, Full, Overnight, 1.5, 2, 2.5 Day), priced per angler, with the seat limit for each.
   - Private Charter: one item per trip length, flat price, max anglers 30/30/25/20/20/18/18.
   - The boat as one shared resource, so a charter on a date closes the open-party trip that date, and the reverse.
   - Add-ons: meal plan, rod rental, Mexican permit (as Jimmy answers them).
   - Waiver, and a passport yes/no question for Mexico trips.
3. **Decide the 3% fee:** absorbed into prices, or added for the customer. If added, California's all-in pricing rule likely means the site shows prices with it included (not legal advice).
4. **Create the website connection:** in Checkfront go to **Manage > Developer**, click **New Application**, choose **token** authentication, name it "Website", accept the terms, **Create**, then open it to see the **API Key** and **API Secret**. **Don't paste them in the chat or any email.**
5. **At go-live (needs your yes for that step):** the key, secret and account address go into Cloudflare as secrets. You type them yourself, either in the Cloudflare dashboard (Workers & Pages > renegade-sportfishing > Settings > Variables and Secrets > Add, type **Secret**) or in a terminal, from the `site` folder, one at a time (each asks you to paste the value; it is never shown or saved in the repo):
   ```
   npx wrangler secret put CHECKFRONT_HOST     (the account address only, e.g. renegadesportfishing.checkfront.com)
   npx wrangler secret put CHECKFRONT_KEY      (the API Key)
   npx wrangler secret put CHECKFRONT_SECRET   (the API Secret)
   ```
   The Worker must exist first (the first `npm run deploy`, which needs your yes too). Nothing else is secret.
6. **Test:** one real booking at a small amount, then refund and cancel it (11 §4 step 6).

## Go-live checklist for Claude Code (in this order; each Cloudflare or Checkfront step needs Casey's yes)
1. **Checkfront set-up matches what the code expects:** each trip is an item whose availability is open **only on the dates the boat runs** (a day with stock is shown as a departure); the guest count is one booking parameter (note its id, e.g. `guests` or `anglers`); the booking form has the fields Jimmy wants (name, email, phone, waiver/terms, passport question for Mexico trips). No taxes on trips (the calendar price would miss them).
2. **Item ids:** fill `booking.checkfront.openParty` / `.charter` per trip in `site/src/data/trips.ts` (numeric ids from Manage > Inventory). Only listed items are shown or sold.
3. **Plain settings** in `site/wrangler.jsonc` `vars` (not secrets; commit them; `wrangler deploy` overwrites dashboard values with these): `CHECKFRONT_PARAM` = the guest parameter id (empty means `guests`); `CHECKFRONT_FEE_PERCENT` = Casey's fee decision, `"0"` absorbed or `"3"` added for the customer. **Empty = no prices shown and online booking refused**, by design.
4. **Secrets** (Casey types them, step 5 above): `CHECKFRONT_HOST`, `CHECKFRONT_KEY`, `CHECKFRONT_SECRET`. For local testing, copy `site/.dev.vars.example` to `site/.dev.vars` (ignored by git) and run `npx wrangler dev`.
5. **Check the assumptions against the real account** before switching on (listed at the top of `worker/checkfront.ts`): `/api/trips.json` shows the same dates, seats and prices as Checkfront's own calendar (the range query filling `rate.dates` per day is the main unverified point; if it doesn't, switch `loadTrips` to one rated query per item per date from `item/cal`); a quote's total equals the total on Checkfront's payment page (fee and tax included); `booking/create` answers `request.data.url` and the booking id field name. Fix the fixtures in `worker/test/fixtures/cf-constructed-*` to match real responses.
6. **Privacy page (blocker):** the text says the site has no forms and Checkfront takes your details "in a window over this site or on its own page". Once live, /book/ collects name and contact details and passes them to Checkfront. The copy must change before `BOOKING.live` is turned on (Casey; not legal advice).
7. **Switch on:** `BOOKING.live = true` in `site/src/data/site.ts`. This flips every Book link to our own dates (`/trips/#open`, `#charter`), the calendar to live, step 2 to "Checkout by Checkfront." and the privacy text's service name. Build, `npm test`, deploy (Casey's yes), then the real test booking, refund and cancel.
8. Optional hardening: a Cloudflare rate-limiting rule on `/api/book/*` (e.g. 20 requests a minute per IP); the Worker answers 503 `busy` with `Retry-After` when Checkfront throttles.

## What Claude Code needs to finish
- The Checkfront account address.
- Trips set up (or permission to set them up in your browser).
- The fee decision.
- The key and secret entered as Cloudflare secrets (by you), and the Cloudflare account (`JIMMY-SETUP-GUIDE.md` account 2).
