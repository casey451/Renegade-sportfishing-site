# Domain, email, launch and handoff

Plain steps for everything around the code: pointing the GoDaddy domain at the site, business email, analytics, the launch checklist and the handoff to Jimmy. Menu names on GoDaddy and Cloudflare change from time to time; if a button has a different name, look for the nearest match or ask Claude Code to check the current help page.

**Who does what:** Casey (or Jimmy) creates accounts, enters passwords, pays for anything and clicks the final "change" buttons. Claude Code reads the current help pages, tells Casey exactly what to click, checks the results, and does all the code work. Claude Code never signs up, logs in, pays or changes DNS settings without Casey's yes.

---

## 1. Domain: keep it at GoDaddy, let Cloudflare run it

The domain **renegadesportfishingsd.com** stays registered (and renewed) at GoDaddy. Only the **nameservers** move to Cloudflare, so Cloudflare answers for the domain. That's needed because the site, the video bucket (`media.` subdomain) and the weather Worker all run on Cloudflare, and a Cloudflare custom domain on the root address needs the domain's DNS on Cloudflare. No transfer, no downtime, no cost.

### Before you start (5 minutes, Claude Code can check with you)
1. Sign in to GoDaddy and open **My Products → Domains → renegadesportfishingsd.com → DNS**.
2. Take a screenshot of every record listed, or download them if GoDaddy offers an export. The important ones:
   - **MX** records (they deliver email; if there are any, someone is using email on this domain already).
   - Any **A** or **CNAME** record pointing at a website or GoDaddy service.
   - Any **TXT** records (often used to prove ownership to Google or others).
3. On the same screen, check whether **DNSSEC** is on. If it is, turn it off first (Cloudflare can turn on its own later). Leaving it on during the move can make the domain stop working.
4. Make sure **Auto-renew is ON** for the domain at GoDaddy, and note the renewal date (it goes in `MAINTENANCE.md`).

### Move the nameservers (10 minutes plus waiting)
1. Create a free Cloudflare account at cloudflare.com (Casey's or Jimmy's email, a strong password, and turn on two-step sign-in). This is the account the site will live in, so use an email that won't go away.
2. In Cloudflare, click **Add a domain** (sometimes "Add a site"), type `renegadesportfishingsd.com`, and choose the **Free** plan.
3. Cloudflare scans and copies the existing DNS records. Compare its list with your screenshot from GoDaddy. Add anything missing by hand, especially MX and TXT records.
4. Cloudflare shows **two nameservers** (names like `xxx.ns.cloudflare.com`). Keep that page open.
5. In GoDaddy, open the domain → **DNS → Nameservers → Change Nameservers**, choose **"I'll use my own nameservers"**, delete the GoDaddy ones, paste the two Cloudflare nameservers, and save.
6. Wait. Cloudflare emails when the domain is **Active**. Usually within an hour, sometimes up to a day. Nothing breaks in the meantime because the records were copied.

Done when: Cloudflare shows the domain as Active, and any existing email still arrives (send a test).

### Point the domain at the site (Claude Code does this with Casey's yes, at launch)
- In the Worker's settings, add **custom domains** `renegadesportfishingsd.com` and `www.renegadesportfishingsd.com`, with `www` redirecting to the bare domain.
- Connect the R2 bucket to `media.renegadesportfishingsd.com`.
- SSL/TLS mode **Full (strict)**, **Always Use HTTPS** on, HSTS on after launch day once everything works.
- Add the two Safari MP4 cache rules from 04 §3.

---

## 2. Business email (choose one; prices change, check on the day)

The site only needs a working address for the Call and Email buttons and FareHarbor's booking emails (Q7 in 07). Options:

| Option | What you get | Cost | Good for |
|---|---|---|---|
| **A. Cloudflare Email Routing** | `info@renegadesportfishingsd.com` forwards to an inbox Jimmy already uses (Gmail, etc.). Replies come from his existing address unless extra setup is done | Free | Simplest start |
| **B. Google Workspace** | A real Gmail inbox on the domain, sends and receives as `info@…`, calendar, phone app | Monthly per person (check current price) | Jimmy already likes Gmail |
| **C. Microsoft 365** | Outlook inbox on the domain | Monthly per person (check current price) | Jimmy prefers Outlook |

Default recommendation: **A at launch** (free, nothing to maintain), move to B later if Jimmy wants to send from the business address. If GoDaddy already sold an email plan on this domain (Step 1 shows MX records pointing at GoDaddy or Microsoft), keep it and copy its records to Cloudflare instead.

For B or C, the provider gives MX, SPF (TXT) and DKIM records; Claude Code adds them in Cloudflare and checks with a test email. Add a **DMARC** TXT record (`v=DMARC1; p=none;` to start) so booking emails don't land in spam.

Done when: an email sent to the business address arrives, and a reply from it doesn't go to spam.

---

## 3. Analytics, search and listings

- **Cloudflare Web Analytics:** turn on for the domain (free, no cookies, no banner). Claude Code adds the beacon snippet only if Cloudflare's automatic setup isn't used.
- **GA4 through FareHarbor:** only if Casey wants booking revenue reports (07 Q4).
- **Google Search Console:** add the domain (Cloudflare can add the verification TXT record in one click), submit `sitemap-index.xml` on launch day.
- **Bing Webmaster Tools:** import from Search Console (2 minutes).
- **Google Business Profile:** Jimmy creates or claims "Renegade Sportfishing" with the same address and phone as the site (07 Q46). Then ask FareHarbor to turn on Google Things to Do.
- **After the rename:** ask H&M Landing, SportfishingReport and any directory listing "Daiwa Pacific" to change the name and link to the new site.

---

## 4. Launch checklist (in order, on launch day)

Before:
1. **Fable launch gate passed** (BUILD-PLAN phase 9). No launch without it.
2. Lighthouse CI green on every page: ≥ 95 / 100 / 100 / 100 (04 §2).
3. Real-device check: iPhone Safari (also in Low Power Mode), mid-range Android Chrome, a desktop in Chrome, Safari and Firefox. Hero still loads first; video starts (or stays still where it should); Book opens FareHarbor; Call and Email work.
4. Accessibility: axe clean, keyboard walk-through, VoiceOver walk-through (script in 08 test plan), WebAIM common-failures check (04 §7).
5. Copy: banned-word grep clean, word counts within limits, no [brackets] left from 09 (every Jimmy answer filled in or the row removed).
6. Booking: a real test booking at $0 or a test item in FareHarbor, then refund and delete it. Make sure the confirmation email shows the right business name, phone and address.
7. Legal pages: Privacy and Accessibility pages live, with the real phone and email. Prices shown include mandatory fees (03).
8. Promo chip end date set correctly, or chip removed.
9. 404 page, `/boat/` → `/renegade/` redirect, `robots.txt`, sitemap, social preview images (check one link in iMessage).

Go:
10. Attach the custom domains (section 1). Check `https://renegadesportfishingsd.com` and `https://www.…` both land on the site with a lock icon.
11. Submit the sitemap in Search Console. Turn on uptime monitoring (free) to email Jimmy and Casey.
12. Tell H&M Landing the site is live (and how double booking is handled, 03 Part A).

After (first week):
13. Look at Cloudflare Web Analytics and Search Console once; fix anything flagged.
14. Turn on HSTS if not already on.

---

## 5. Handoff

- **Owner guide** (03 Part B) as a PDF with real screenshots from Jimmy's FareHarbor account; walk Jimmy through steps 1–4 once on a call or in person, with him doing the clicks.
- **MAINTENANCE.md** in the repo: domain renewal date and where (GoDaddy), Cloudflare account owner, FareHarbor shortname and item IDs (in `src/data/trips.ts`), R2 media files, who to call.
- **Accounts list** (kept by Casey, not in the repo): GoDaddy, Cloudflare, FareHarbor, email provider, GitHub. Who owns each and who has backup access. No passwords in the repo or in any shared doc.
- Jimmy should be able to: add a trip date, change a price, close a date, see the manifest. If he can do those four alone, the handoff is done.
