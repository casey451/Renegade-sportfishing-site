# Checkfront: setup and go-live (Casey, Dec 14, 2026)

Casey chose **Checkfront** (Dec 14). The site keeps its own calendar and booking pages in our design; Checkfront holds trips, seats, bookings and payments. Cost per Checkfront's pricing page: one plan, $99/month + 3% on online bookings (none on offline bookings), fee can be absorbed or passed on, API included, no fee on API bookings. API access is **not available on a trial**.

## How the site connects (for Claude Code)
- **Our Worker talks to Checkfront server-to-server** with a token pair (API Key = Basic-auth username, API Secret = password). The pair lives only in Cloudflare secrets (`CHECKFRONT_KEY`, `CHECKFRONT_SECRET`) and the account host in `CHECKFRONT_HOST`. Never in the repo, never in the browser.
- **Calendar:** `/api/trips.json` calls `GET /api/3.0/item` with date range and params for each item, caches 5 minutes, and returns the provider-neutral `Availability` shape the calendar already reads.
- **Booking on our pages:** a visitor picks a date and trip in our calendar, fills our form; the Worker then calls `booking/session` (SLIPs from the rated item query), `booking/form` (required fields), and `booking/create`.
- **Payment:** Checkfront's docs say `booking/create` returns an invoice/payment URL when payment applies. Until we confirm a way to take the card on our own page, the visitor finishes payment on Checkfront's payment page, styled as close to the site as Checkfront allows. Ask Checkfront: (1) can that page be styled (colours, fonts, logo, custom CSS)? (2) can payment be taken on our own page (e.g. their gateway's embedded form) and attached to the booking?
- Docs: https://checkfront-api.readthedocs.io/ (auth: /overview/auth.html, booking steps: /guide/how_to.html).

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
5. **At go-live (needs your yes for that step):** the key, secret and account address go into Cloudflare as secrets. You type them yourself into the Cloudflare dashboard (Workers > the site > Settings > Variables and Secrets) or into the command Claude gives you.
6. **Test:** one real booking at a small amount, then refund and cancel it (11 §4 step 6).

## What Claude Code needs to finish
- The Checkfront account address.
- Trips set up (or permission to set them up in your browser).
- The fee decision.
- The key and secret entered as Cloudflare secrets (by you), and the Cloudflare account (`JIMMY-SETUP-GUIDE.md` account 2).
