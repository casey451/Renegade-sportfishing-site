---
title: "Connecting Checkfront to the website"
subtitle: "For Casey · renegadesportfishingsd.com · December 2026"
---

# How it fits together

- **Checkfront** holds Jimmy's trips, dates, seats, prices, bookings and payments.
- **The website** shows our own designed calendar and booking page. Behind the scenes it asks Checkfront for open dates and prices, and sends finished bookings to it.
- **The customer pays on Checkfront's secure payment page,** then the booking appears in Jimmy's account.
- **One switch** turns it on. Until then the site works exactly as it does today: Book buttons go to H&M Landing.

**The code is already built and tested.** What's left is the Checkfront account, setting up the trips, three secret codes, and a test booking.

**You'll do 4 things yourself:** create the connection codes in Checkfront, type them into Cloudflare, say yes to going live, and run the test booking with Jimmy. Claude does everything else.

> **Never paste the API Key or API Secret into the chat, an email or a text.** You type them straight into Cloudflare.

\newpage

# Step 1. Wait for Jimmy

Jimmy follows his guide (*Checkfront-guide-for-Jimmy.pdf*). You're ready when he sends you:

- the account address, e.g. **renegadesportfishing.checkfront.com**
- "**You're added**" (you're an administrator)
- his answers: the 3% fee choice, open-party prices, seat limits, meal plans, permit, waiver, passport question

**Check one thing when you first log in:** the menu should have **Inventory > Items**. If it only has **Inventory > Products**, tell Claude before going further; the website was built for Items, and Checkfront support can switch it.

# Step 2. Set up the trips in Checkfront

Tell Claude "**set up the trips in Checkfront**" and say yes. Claude does it in your browser with your login, or walks you through it. What gets created:

1. **Open Party:** one trip per length (Half, 3/4, Full, Overnight, 1.5 Day, 2 Day, 2.5 Day), priced per angler, with its seat limit.
2. **Private Charter:** one trip per length at the flat price, max anglers 30 / 30 / 25 / 20 / 20 / 18 / 18.
3. **The boat as one shared resource,** so a charter on a date closes the open-party trip that date, and the reverse.
4. **Every trip set to "not running" by default.** Only dates Jimmy opens show on the site.
5. **Add-ons:** meal plan, rod rental, Mexican permit (from Jimmy's answers).
6. **The booking form:** name, email, phone, waiver, and the passport question for Mexico trips.
7. **No tax** on trips.

Then add a few real dates so there's something to test with.

# Step 3. Create the connection codes

1. In Checkfront, go to **Manage > Developer**.
2. Click **New Application**.
3. Name it **Website** and choose **Token** authentication.
4. Accept the terms and click **Create**.
5. Open the new application. Leave the tab open: you'll copy the **API Key** and **API Secret** from it in Step 4.

\newpage

# Step 4. Type the codes into Cloudflare

You add three secrets. Do it in the Cloudflare dashboard (easiest):

1. Go to **dash.cloudflare.com** > **Workers & Pages** > **renegade-sportfishing** > **Settings** > **Variables and Secrets**.
2. Click **Add**, choose type **Secret**, and add each of these, one at a time:

| Name (type exactly) | Value |
|---|---|
| `CHECKFRONT_HOST` | The account address only, e.g. `renegadesportfishing.checkfront.com` |
| `CHECKFRONT_KEY` | The **API Key** from Step 3 |
| `CHECKFRONT_SECRET` | The **API Secret** from Step 3 |

3. Save each one. Cloudflare hides the value afterwards; that's normal.
4. Tell Claude "**secrets are in**". Don't send the values.

*If you'd rather use a terminal: from the `site` folder run `npx wrangler secret put CHECKFRONT_HOST`, then the same for `CHECKFRONT_KEY` and `CHECKFRONT_SECRET`, pasting each value when asked.*

# Step 5. Claude finishes the wiring

After you say yes, Claude:

1. Puts each trip's Checkfront number into the site (`site/src/data/trips.ts`).
2. Sets the two plain settings in `site/wrangler.jsonc`: the guest count field and the fee (`"0"` if Jimmy absorbs the 3%, `"3"` if customers pay it). **If either is empty, the site shows no prices and refuses online bookings** on purpose.
3. Checks the website's calendar and prices against Checkfront's own calendar, and that a quote's total matches Checkfront's payment page to the cent.
4. **Rewrites the privacy page.** Once live, the booking page collects names and contact details. This must be done before going live (it isn't legal advice; you may want someone to read it).
5. Turns on the switch (`BOOKING.live = true` in `site/src/data/site.ts`), builds, and runs every test.

# Step 6. Go live and test

1. Claude asks you for a yes to put it live. Say yes.
2. **Test booking with Jimmy:** book one real seat on the website at a small amount, pay with a real card, and check it appears in Checkfront.
3. Refund and cancel it in Checkfront.
4. Check on your iPhone: the calendar shows dates, the booking page works, the payment page opens.

**You're live.** From here Jimmy runs everything in Checkfront and the site follows by itself.

# If something goes wrong

| What you see | Likely cause | What to do |
|---|---|---|
| Calendar shows "Dates coming soon" | No dates open, or the switch is off | Jimmy opens dates; wait 5 minutes |
| No prices on the site | Fee or guest setting empty, or codes missing | Tell Claude |
| A date shows on Checkfront but not the site | The site refreshes every 5 minutes | Wait, then tell Claude |
| Booking fails at the last step | Price changed while the customer was booking | They start again; it shows the new price |
| Everything stops working | Codes changed or the account lapsed | Check the Checkfront bill; new codes = repeat Step 3–4 |

**To turn online booking off quickly:** ask Claude to set the switch back. The site goes back to sending people to H&M Landing.

# What stays fixed

- The codes live only in Cloudflare. They're never in the website's code, the chat or an email.
- Customers' card details go only to Checkfront's payment page. The website never sees them.
- Only the trips listed in the website's settings can be shown or sold, so a test or hidden trip in Checkfront never appears by accident.

# Still to ask Checkfront (optional)

- Can the payment page be styled to match the site (colours, fonts, logo)?
- Can payment be taken on our own page instead?

*Menu names come from Checkfront's and Cloudflare's help pages and may differ slightly on screen.*
