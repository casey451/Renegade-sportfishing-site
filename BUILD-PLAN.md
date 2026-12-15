# Renegade Sportfishing website: build plan

**Read this first.** It is the order of work for building **renegadesportfishingsd.com**, the booking site for the Renegade (now Daiwa Pacific) out of H&M Landing, San Diego. Brand: "Renegade Sportfishing – Coast to Coast". Every phase says who or which model does it, what to read, and how to know it's done. The detail lives in `packet/`; this file only points to it.

**To start the build, paste `KICKOFF-PROMPT.md` into Claude Code.**

Written Dec 14, 2026, after Casey approved the renderings in `mockup/` (PDF for Jimmy in `for-jimmy/`).

## The standard: a showcase site
This is an **exhibition site** (Casey, Dec 14). It exists to show the best these models can do. Every page a visitor sees should look and feel exceptional, good enough for Awwwards Site of the Day.

- Use the right model for each task, but **never undersell the result.** Wherever Fable can make the layout, UI, motion or visual experience better than another model could, **Fable does that work itself**, not just the review.
- **Quality wins over saving tokens** on anything the visitor sees or feels. Save tokens only on work nobody sees (config, scripts, encoding, metadata, docs).
- **The whole site is interactive as you scroll**: every section of every page, not just home. Fable designs that scroll experience across the site (`packet/08-interaction-and-navigation.md` §3b) and it must stay smooth on phones, with no lag.
- The performance and accessibility budgets in `packet/04-technical-spec.md` §2 and §7 still hold. A showcase that lags or locks people out isn't one.

## Ground rules
0. **This plan is a guide, not an absolute (Casey, Dec 14).** Where Fable has a better idea for any part of the build, Fable goes with it and logs it in `notes.md`. Fixed unless Casey changes them: the safety limits in rule 3, Casey's decisions in `notes.md`, and the budgets in 04 §2 and §7.
1. **Fable has the final say on layout and the overall UI experience** (Casey, Dec 14). Where Fable's call differs from the packet, Fable wins and the change is logged in `notes.md`. Two Fable gates below; nothing ships without the second.
2. Fable builds the visitor-facing design work (hero, motion, page composition, polish). Opus builds most of the rest of the code, Sonnet routine pieces, Haiku the mechanical jobs (`packet/05-model-assignments.md`). For anything the visitor sees, "lowest model" means the lowest model that gets the **best** result, not an acceptable one; step up to Fable when in doubt.
3. Claude Code never signs up, signs in, accepts terms, pays, generates paid video or changes DNS without Casey's yes for that step. No passwords, API keys or tokens in the repo, ever (`.env` is ignored).
4. Few words. Approved terms and banned words in `packet/02-design-system.md` §9. Copy is final in 02 §7 and `packet/09-trip-info-copy.md`.
5. On motion, `packet/08-interaction-and-navigation.md` wins over anything older (including the parallax line in `video-spec.md` §10).
6. The site launches with the hero **still**; the video is an upgrade and never blocks launch.

## Phases

| # | Phase | Who / model | Read | Done when |
|---|---|---|---|---|
| 0a | **Jimmy's setup guide** (first phase, before anything that needs Jimmy) | Opus writes, Haiku exports the PDF | `JIMMY-SETUP-GUIDE.md`, 07, 09, 11 | The guide covers every account (who owns it, numbered steps, how Casey gets invited without a password) and a checklist of everything Jimmy sends back. Exported to `for-jimmy/Jimmy-setup-guide.pdf`. Casey has sent it to Jimmy. Updated and re-exported whenever an account or question changes |
| 0b | **Answers and assets from Jimmy** | Casey + Jimmy | `packet/07-open-questions.md` (Jimmy Q6–22, Q42–47), `packet/06-content-inventory.md` | The **blocks build** items are answered: phone and email (Q7), trip prices (Q9), full-res photos and vector logo (Q20). Trip Info [brackets] answered or rows dropped (Q47) |
| 1 | **Accounts and domain** | Casey, with Claude Code reading the help pages and checking | `packet/11-domain-email-launch.md` §1–2 | Cloudflare account exists, domain Active on Cloudflare, existing email still works, business email chosen and tested |
| 2 | **Booking setup** (runs alongside 3–8) | Jimmy + FareHarbor; Claude Code prepares the call sheet | `packet/03-booking-and-owner-guide.md` Part A, 07 Q23–33, "Booking" below | FareHarbor account live, items built, shortname and item IDs handed to Claude Code |
| 3 | **Repo scaffold, tokens, base CSS** | Sonnet (05 tasks 1–2) | 04 §1, §11; 02 §2–§5 | Astro builds, deploys a blank page to a `*.workers.dev` preview, Lighthouse CI and axe run on push |
| 4 | **Fable gate A: layout and UI lock** | **Fable** | `mockup/`, 01, 02, 08, research.md §1 | Fable writes `DESIGN-DECISIONS.md`: final layout per page and breakpoint, spacing rhythm, motion feel, anything in the packet it overrides. Casey sees a one-paragraph summary |
| 5 | **Hero, header, motion** | Fable (05 task 3, 4b), Opus (4) | 04 §3–§4, 08, video-spec §5–§6 | Hero still paints first, scene picks the right time and weather, header and menu pass keyboard and VoiceOver checks, scroll motion holds 60 fps on a mid-range Android |
| 6 | **Booking, weather Worker, components, pages** | Opus (5, 6, 8), Sonnet (7), Fable (9: page composition) | 03 Part A Levels 1–2, 04 §5, 01, 09 | Every page matches the wireframes and Fable's decisions; Book opens FareHarbor (or the interim link, see Booking); weather fails safe |
| 7 | **SEO, images, copy check** | Haiku (10–12) | 04 §6, 02 §9 | JSON-LD validates, images within budget, banned-word grep clean, word counts within limits |
| 8a | **Code-drawn hero scene** (Dec 14, preferred over video) | **Fable** | notes.md Dec 14, 04 §3–§4, video-spec §5–§6, §12 | Master vessel image approved (Fable + Jimmy), RENEGADE lettered on, live water/wake/reflection/gull shadows pass Casey's realism check on his phone, 60 fps on a mid-range phone, still fallback for Low Power/reduced motion. **Built Dec 14** (notes.md, DESIGN-DECISIONS O65–O73); still open: Jimmy's look at the boat, Casey's phone check, a real-GPU frame-rate check |
| 8 | **Hero video** (fallback only if 8a fails) (runs alongside 3–7, needs Casey's yes to spend) | Claude Code via API, or Casey by hand | `packet/10-video-plan.md`, `video-spec.md` | Launch set of 8 clips passes the realism check and file-size targets, on R2 |
| 9 | **Polish, performance, accessibility** | Fable (13), Opus (14, 15, 16 if API) | 04 §2, §7, 08 §6 | All budgets pass in CI and on real phones |
| 10 | **Fable gate B: launch review** | **Fable** (05 task 19) | everything above | Fable signs off in `DESIGN-DECISIONS.md`. Fixes go to Opus and come back to Fable until signed off |
| 11 | **Launch** | Claude Code + Casey | 11 §3–§4 | Checklist in 11 §4 complete, site live on the domain |
| 12 | **Handoff** | Haiku (17, 18), Casey with Jimmy | 03 Part B, 11 §5 | Jimmy adds a date and changes a price alone; `MAINTENANCE.md` written |

Phase 0a comes first: Jimmy's accounts and answers are the slowest part, so the guide goes to him on day one. Phases 2 and 8 run in parallel with the build. Phase 6 can use the interim Book link if FareHarbor isn't ready.

## Booking, end to end

**Dec 14 update (Casey):** the provider is no longer FareHarbor by default. Compare FareHarbor, Checkfront and Xola on `packet/booking-demo-sheet.md`: cost-effective, and the calendar (ideally checkout too) shown in our own design. If none can, build our own booking on Stripe. The steps below still apply to whichever service wins.

1. **Apply.** Jimmy (or Casey with Jimmy) requests a demo on fareharbor.com. FareHarbor reviews operators before approving; it's free to apply.
2. **Sales call.** Ask 07 Q23–33 (fees, one boat with two products, add-ons, deposits, what the owner can do from the phone, API access, Lightframe under a CSP, contract terms). Claude Code can turn these into a one-page call sheet. Write the answers into `notes.md`.
3. **Setup.** Items, shared resource, add-ons, waiver and flows per 03 Part A. FareHarbor's team builds most of it from the New Item form.
4. **Embed.** Level 1 links, then Level 2 Lightframe on intent (05 task 5). Level 3 live dates and prices only if FareHarbor grants API access (task 16).
5. **Test.** One test booking, refund, delete (11 §4 step 6).
6. **Owner guide.** 03 Part B with real screenshots, walked through with Jimmy.

**If FareHarbor says no, or the terms don't work:** call **FishingReservations.com** with the same questions (already used by several San Diego landings and linked for Daiwa Pacific today). The site's booking code is one small file (`booking.ts`) plus IDs in `src/data/trips.ts`, so switching provider changes only those. **Interim:** until a provider is live, every Book button links to H&M Landing's page for the boat, with the phone number beside it. The site can launch this way.

## Open questions

Still open for Jimmy: 07 Q6–22 and Q42–47. For Casey: Q2–5, Q37–41. For the FareHarbor call: Q23–33. For officials: Q34–36. Answers go into `notes.md` and the packet files they affect.

## What's in this repo

| Path | What |
|---|---|
| `BUILD-PLAN.md` | This file |
| `CLAUDE.md` | Standing rules for Claude Code |
| `KICKOFF-PROMPT.md` | The prompt Casey pastes into Claude Code to start the build |
| `notes.md` | Decision log, newest at the bottom |
| `packet/` | 01–11 build docs, README, research |
| `video-spec.md` | Hero video creative brief (v1 kept for reference) |
| `mockup/` | Approved renderings and the scripts that made them |
| `JIMMY-SETUP-GUIDE.md` | Plain guide for Jimmy: accounts to set up and what to send back (PDF in `for-jimmy/`) |
| `for-jimmy/` | Renderings PDF and setup guide PDF for Jimmy |
| `source-images/` | Jimmy's original screenshots (phone status bars and contact header blacked out) |

The site's code goes in `site/` when phase 3 starts, following 04 §11.
