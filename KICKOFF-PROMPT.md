# Kickoff prompt for Claude Code

Open Claude Code in this repo (casey451/Renegade-sportfishing-site) and paste everything inside the box below.

```
You're building renegadesportfishingsd.com, the booking site for the sportfishing boat Renegade out of H&M Landing, San Diego.

Read BUILD-PLAN.md first, then CLAUDE.md and packet/README.md. Follow the phases in BUILD-PLAN.md in order, one task at a time.

The standard: this is a showcase site. It should show the best these models can do, good enough for Awwwards Site of the Day.
- Use the right model for each task (packet/05-model-assignments.md), but never undersell anything a visitor sees. Wherever Fable can make the layout, UI, motion or visuals better than another model, Fable does that work itself, not just the review. Quality beats token savings on visitor-facing work.
- The whole site is interactive as you scroll: every section of every page, not just home. Fable designs that scroll experience across the site (packet/08-interaction-and-navigation.md §3b).
- It must stay fast and smooth on phones with no lag. The performance and accessibility budgets in packet/04-technical-spec.md §2 and §7 are hard limits.
- Fable has the final say on layout and UI. Gate A (before pages are built) and Gate B (before launch) are required.

Start with phase 0a: check JIMMY-SETUP-GUIDE.md against the plan, fix anything missing, re-export for-jimmy/Jimmy-setup-guide.pdf, and tell me when it's ready to send to Jimmy. Then carry on with the phases that don't need Jimmy's answers yet.

Safety limits, every time:
- Don't sign up for anything, sign in, accept terms, pay, buy credits, or generate video without my yes in the chat for that exact step. A yes for one step isn't a yes for the next.
- Don't change DNS, GoDaddy, Cloudflare, FareHarbor or any account settings without my yes.
- No passwords, API keys or tokens in the repo, ever. They go in .env (ignored) or Cloudflare secrets. Check what you're committing before every commit.
- Ask me before anything that costs money, and tell me the cost first.

Keep me posted in plain, short updates: what's done, what's next, and anything you need from me or Jimmy.
```
