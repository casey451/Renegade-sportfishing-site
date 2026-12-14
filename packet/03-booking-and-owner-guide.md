# Booking integration and owner guide

## Part A: How booking works (for Claude Code)

**Service:** FareHarbor (decided Dec 14; research confirms it fits). No custom backend, no payments on our site. FareHarbor holds trips, prices, seats, payments, waivers, manifests and emails.

**The one rule:** everything Jimmy changes (dates, prices, seats, bookings) is changed in FareHarbor. The website never needs an edit for it. That means the site must not hard-code anything that changes, including prices, unless it reads them live.

### FareHarbor setup (done once, mostly by FareHarbor's team)
Items to request on FareHarbor's New Item form (https://pages.fareharbor.com/submit/new-item/):
| Item | Customer types | Capacity | Notes |
|---|---|---|---|
| Open Party: Half Day | Adult, [Junior] | [30] | per-seat |
| Open Party: 3/4 Day | Adult, [Junior] | [30] | |
| Open Party: Full Day | Adult | [25] | |
| Open Party: Overnight | Adult | 20 | May launch special $199 = a seasonal price in Price Planner |
| Open Party: 1.5 / 2 / 2.5 Day | Adult | 20 / 18 / 18 | required meal plan on 1.5 day+ if still policy |
| Private Charter: one item per length | "Whole boat" flat price | 1 booking | anglers limit per length: 30/30/25/20/20/18/18 |
| Gift card | | | FareHarbor builds |

- Put all items on **one shared resource (the boat)** so a charter booking closes the open-party trip that day and vice versa. Confirm exact setup on the sales call.
- Add-ons as priced custom fields: meal plan, rod rental, Mexican fishing permit, [FMM], pre-paid gratuity (if wanted). Required fields: name, phone, email, and passport yes/no on Mexico trips.
- Built-in waiver: turn on.
- Two flows: `open-party` and `private-charter`.
- Google Things to Do: ask FareHarbor to switch it on once a Google Business Profile exists.
- GA4: add the site's GA4 ID in Dashboard → Settings → Analytics & Tracking (only if Casey wants GA4; see 04 §8).

### How the site shows trips: three levels, build in order

1. **Level 1 (always works):** every Book link is a real link to FareHarbor's hosted booking page for the right flow or item (`https://fareharbor.com/embeds/book/<shortname>/items/<id>/?flow=<id>`). Works with JavaScript off and if FareHarbor's script fails.
2. **Level 2 (launch default):** the FareHarbor Lightframe opens those same links as a popup over our site. Load its script only on first intent (pointer over/focus/touch on any Book link, or idle after load), then call `FH.open({ shortname, flow, view: { item } })`. Our trip cards are our own design; the dated calendar, seats left and prices live inside the popup. The site shows **no prices** at this level, because prices would go stale.
3. **Level 3 (if FareHarbor grants API access):** the same small Worker that serves weather (04 §5) also fetches FareHarbor's External API for upcoming availabilities (date, trip, depart/return, price, seats open/max) every 5 minutes and caches them. The site then shows an H&M-style dated list in our design, "from $X" on cards, and "[n] spots left" on dated rows. If the API call fails or returns nothing, the site silently falls back to Level 2. No empty states ever.

Do **not** use FareHarbor's embedded calendar on the page: its colors and fonts cannot be changed, so it would break the design. It's acceptable only as an emergency fallback.

### Prices and fees on the page
- California's all-in pricing law (SB 478) and FareHarbor's own guidance say advertised prices should include mandatory fees. So any price our site shows (Level 3 or the promo chip "$199") must be the price the customer actually pays, or the fee must be optional. Resolve the 3.5% processing fee and FareHarbor's booking fee on the sales call before launch (see 07-open-questions.md). Not legal advice.
- The "May launch · Overnight · $199" promo chip is the one hard-coded item. It carries an end date in code and hides itself automatically after it, so nobody has to remember to remove it.

### Double booking with H&M
Seats will be sold on both H&M's system and FareHarbor. Jimmy's decision (Dec 14): Renegade-site bookings take priority, and he updates H&M by hand. The owner guide below includes that step. Optional later: give H&M a fixed seat allotment per trip instead.

---

## Part B: Owner guide (plain language)

For Jimmy, or anyone he picks. No computer skills needed beyond a web browser. **Screenshots:** Claude Code (or Casey) captures one screenshot per step from the real FareHarbor account once it exists, saves them in `owner-guide/img/`, and turns this into a one-page printable PDF. FareHarbor's menu names below come from its help pages; check them against the live account.

**You never edit the website.** Change things in FareHarbor and the website updates by itself.

### Where you work
- **Computer or tablet browser:** go to fareharbor.com and sign in. Use this for adding trip dates and changing prices.
- **Phone app "FareHarbor"** (App Store / Google Play): see today's trips, check people in, add a booking, take a card payment. (The app may not let you add trip dates or change prices; use the browser for those.)

### 1. Add a trip date
1. Sign in at fareharbor.com.
2. Click **Items**, then the trip type (for example "Open Party: Overnight").
3. Click **Availabilities**, then **Add**.
4. Pick the date, departure time and return time. Seats come from the trip type (for example 20).
5. Optional: type a short note people will see (for example "Targeting yellowtail").
6. Click **Save**. The trip is now bookable on the website.
7. **Tell H&M Landing** the date and seats if they are selling the same trip.

Adding a whole season at once: inside the trip type, use the **availability updater** to add many dates. Ask FareHarbor support to walk you through it the first time.

### 2. Change a price
1. Sign in. Open **Price Planner** (if you don't see it, ask FareHarbor support to turn on "Manage price sheets").
2. Pick the trip type and the dates the new price covers.
3. Type the new price.
4. Click **Review**, then **Confirm**.
New price applies to new bookings only. People who already booked keep their price.

### 3. Cancel or close a trip (weather, breakdown)
1. Open the trip date on the calendar.
2. To stop new bookings but keep the list: set it to **Closed & hidden**.
3. To cancel and refund everyone: use **Cancel** on each booking (or ask support to bulk cancel). Choose refund or credit.
4. **Never delete** a date that has bookings. Deleting can't be undone.
5. Tell H&M Landing.

### 4. See who's coming (manifest)
1. Click **Manifest** (or open the date on the calendar).
2. Print it or open it on the phone app at the dock.
3. Waivers show as signed / not signed next to each name.

### 5. Check people in at the dock
Phone app → today's trip → scan each person's QR code, or tap their name.

### 6. Take a booking by phone or in person
Phone app or browser → the trip date → **Book**. Enter name, phone, email. Take payment by card reader or mark cash.

### 7. Refund or move a booking
Open the booking → **Cancel** (refund or credit) or **Rebook** to another date.

### 8. Need a new kind of trip (for example a 3-day)?
Fill in FareHarbor's New Item request form, or call support. FareHarbor builds it. Then add dates as in step 1. The website shows it automatically [Level 3] or Casey adds one card [Level 2].

### Who to call
- FareHarbor support: [number from the account].
- Website problem: Casey.
