# Booking service demo sheet (FareHarbor · Checkfront · Xola)

For Casey (and Jimmy if he can join) on each demo call. Ask every service the same questions and write the answers in its column, then paste the table into `notes.md`. Prepared Dec 14, 2026.

**Casey's rule (Dec 14):** use an outside booking company if it's cost-effective and every page a customer sees can match the site's design, including the calendar and, ideally, the payment step. If none can, we build our own booking on Stripe.

## Score sheet

| Question | FareHarbor | Checkfront | Xola |
|---|---|---|---|
| 1. Can our site read your dates, departure times, prices (with fees) and open seats, so we show them in **our own calendar**? How do we get access, how long, any cost? | | | |
| 2. Can a customer **pay on our own page** (for example with Stripe's card form styled to our site) and the booking land in your system? If not, can your checkout's colors and fonts match ours (gold #C6A15B, navy, cream)? | | | |
| 3. Cost: monthly fee, per-booking fee, card processing, any extra fee for bookings made through the API | | | |
| 4. Who pays the booking fee: can we absorb it, or must the guest see it as a separate line? | | | |
| 5. Can we keep a 3.5% card fee, and is there a no-fee way to pay (cash at the landing)? | | | |
| 6. One boat, two products: does a private charter close the open-party trip that day (and the reverse)? | | | |
| 7. Can Jimmy **add dates and change prices from the phone app**? | | | |
| 8. Deposits with the balance charged automatically for charters | | | |
| 9. Waivers, add-ons (meal plan, rod rental, permits), gift cards, wait list | | | |
| 10. Contract length, how to leave, data export, payout timing | | | |

Background: FareHarbor's own calendar can't change its colors or fonts, and its data feed (External API) needs partner approval. Checkfront has a public read feed for items and availability and a signed-in one that creates bookings; one plan charges up to 2% on API bookings. Xola lets the owner grant API access from his own account; pricing on request.

## More detail for FareHarbor (if it's still in the running)
- Does the Lightframe checkout work under a strict Content-Security-Policy, and which domains must we allow?
- Can a Book click open checkout on one exact trip date?
- Google Things to Do setup; any San Diego sportfishing references?

## Follow-ups for whichever service wins (07 Q23–Q29)
7. Booking fee on each online booking: how much, and can we absorb it instead of the guest paying it as a separate line?
8. Is card processing included? Can we keep a 3.5% card surcharge, and can it show as a separate line?
9. Fees on bookings entered by phone or at the dock, and on payments taken in the app.
10. Deposits on charters (for example 50%) with the balance charged automatically; is "Private Events" needed, and what does it cost?
11. Add-ons: meal plan required on some trip lengths only, rod rental, permits, pre-paid tip. Any fee on tips?
12. Payout timing, contract length, how to leave, can we export our data?

## How the boat is set up (07 Q25, Q28, Q29)
13. One boat, two products: will a private charter close the open-party trip on the same date (and the reverse) with a shared resource?
14. Charter as one flat price, with a different angler limit for each trip length?
15. What can Jimmy do alone vs. needs support (add dates, change prices, close dates, refunds)? **Can he add dates and change prices from the phone app?** Weekend support?
16. Waivers for minors, a passport yes/no question on Mexico trips, gift cards, wait list for sold-out trips. Does checkout show "spots left"?
17. Google Things to Do: how to turn it on once the Google Business Profile exists.
18. Any San Diego sportfishing operators we can talk to?
