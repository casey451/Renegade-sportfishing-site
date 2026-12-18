# Jimmy's Version 51 changes (Dec 18, 2026)

Source: Jimmy's updated preview site (style `warm-galley-51`), relayed by Casey on Dec 18, 08:08 and 08:11 MST. The new pictures are byte-identical copies of Jimmy's files, in `art/v51/` (treat as an approved reference, like `art/v23/`: never edit them):

| File | Size | Pixels |
|---|---|---|
| `art/v51/renegade-offshore-antennas.webp` | 239,634 B | 1672×941 (Jimmy's new exterior rendering) |
| `art/v51/drone-scouting.webp` | 80,566 B | 900×600 |
| `art/v51/captain-johnny.webp` | 125,472 B | 945×1260 |

All other pictures on Jimmy's v51 site (owner, fred, jason, galley, interior, boat, maxxn-official, renegade-official, bird, family) are byte-identical to the v23 handoff already in `art/v23/`.

## Jimmy's requests and Casey's decisions

1. **Outside boat / night lighting.** Jimmy: "update the outside boat photos to what it will be … get rid of the old style boat, also for night feature we will have stern underwater color changing lights, natural lighting in the galley and red lights in the wheel house."
   - **Casey, Dec 18: keep our AI hero video** (with the livery). Do NOT replace the hero with Jimmy's still.
   - At night, the hero must show what Jimmy describes: colour-changing underwater lights at the stern (Jimmy's cycle: teal → blue → violet → pink → green → teal, about 6 s per step, a pool of coloured light in the water under the stern plus small bright sources at the waterline), warm natural white light in the galley/lower-cabin windows, and red light in the wheelhouse windows. Code adds this over the night loop (it is "between camera and scene"-like lighting on our own loop; it must follow the boat, so measure the windows and stern in the night loop frames as data, like `hero-sky.json`). Reduced motion: lights on, colour holds still. No clip generation.
   - Jimmy's new exterior rendering may be used where Fable judges it helps on inner pages, labelled "Rendering", AI-labelled in IPTC only if it is AI-made (it is Jimmy's file; treat it as Jimmy's rendering, shown whole). "Old style boat" = Jimmy's `boat.webp`, already on no page; keep it that way.
2. **Book Now on open-party trips.** Jimmy: "put the 'book now' button as those are going to be actual trips." **Casey, Dec 18:** each trip in the proposed schedule gets a Book Now button that shows booking opens soon (not a link anywhere, no H&M). When `BOOKING.live` goes true, it becomes the real Checkfront button. Must pass axe (a disabled-looking control needs an accessible name and explanation, e.g. "Book Now · Booking opens soon").
3. **MAXXN × Renegade collab and raffle** (home, after the launch special), Jimmy's words verbatim:
   - Kicker: "Coming soon · MAXXN × Renegade"
   - Heading: "GEAR UP. GET rewarded."
   - "Spend **$250 on MAXXN gear** and receive a guaranteed bonus reward when the promotion launches."
   - Rules line: "Sweepstakes: no purchase necessary to enter or win. Equal entry opportunity for all eligible entrants. Official rules, reward details and dates coming soon. Not open for entries yet."
   - Prize panel: "Enter for a chance to win" / "1.5 DAY" / "OFFSHORE FISHING TRIP" / "Aboard the Renegade · $600 value" / "No purchase necessary"
   - Logos: MAXXN official × Renegade official. Button: Explore MAXXN (`/maxxn/`).
4. **Drone photo, Innovation on the Water.** Home card "Innovation on the Water": "A planned onboard drone scouting system combines fishing knowledge with modern technology." with `drone-scouting.webp` (alt "Camera drone scouting offshore waters") and Explore → `/innovation/`. Jimmy's /innovation/ page now shows a picture too; `/innovation/` stops being text-only: use the drone photo there (update the `test:v23` check that asks for a text-only /innovation/). Jimmy's /innovation/ copy is unchanged from v23.
5. **Crew page.** Owner bio (Jimmy, replaces the old one, verbatim):
   > My love for sportfishing began as a kid, aboard the Sea Spray out of Redondo Beach. Growing up fishing Catalina with my Uncle Burnt gave me memories that would shape my life and a dream of owning a boat of my own.
   >
   > Renegade is my way of honoring that legacy, bringing fishing back to the good ole days and creating those same memories for others. By the grace of Jesus Christ, that childhood dream is now a reality.

   Followed by a "Where It Started" button. Then the Captain (new, after the owner, before the Second Captain placeholder):
   - Eyebrow "Captain", name "Captain Johnny", photo `captain-johnny.webp`, alt "Captain Johnny holding a tuna aboard a sportfishing boat".
   > With 30 years in the sportfishing industry, Captain Johnny brings decades of experience to the Renegade. Over the past nine years, he has been running boats as both an operator and second captain, working alongside and under some of the best captains in the fleet. His experience and time on the water are at the heart of what he brings to the Renegade crew.

   Then "Second Captain" placeholder card (crew introduction coming soon), then Fred (Chef) and Jason (Lead Deckhand & Deck Boss), unchanged from v23.
   These are Jimmy's own words: add them to `verbatim.json` and never edit them.
6. **Home "Redefining Sportfishing in Southern California"** (new on v51 home, after "Join the Renegade family."):
   - Heading "Redefining Sportfishing" + "in Southern California"
   - "Renegade is designed to set a new standard in its class, combining modern luxury, advanced fishing technology, exceptional hospitality and affordability."
   - "Our goal isn't to simply compete with the fleet — it's to raise the standard."
   - Tagline: "First-class experiences. Unforgettable fishing. Built for everyone."
   (The em dash is Jimmy's; our copy check bans em dashes in our copy. Jimmy's verbatim words are never edited, so add it to `verbatim.json` and let the check allow verbatim text, or follow how v23's verbatim em dashes were handled.)
7. **Hero logo and header (Jimmy, Dec 18, 08:11, screenshot):** "If they can add renegade sportfishing under the boat, and size the one a little larger in the top left hand corner."
   - **Casey, Dec 18: yes, Jimmy's way.** Under the hero picture: "San Diego, California", the full Renegade Sportfishing logo lockup (`renegade-official`: RENEGADE SPORTFISHING, the bird, COAST TO COAST, FOUNDED ON OLD TESTAMENT VALUES), then the headline "A new standard in sportfishing." This reverses Dec 17's "no second logo" for this one place; the header's logo also becomes a little larger. Update CLAUDE.md, DESIGN-DECISIONS and `review.mjs` so the repeat check allows exactly this.
   - Still nothing on the boat; only the weather card and pause button on the picture.

## What did not change
v51's /open-party/ list, prices, schedule, FAQ, policies, contact, galley, story, where-it-started and MAXXN shop pages match v23 except as above. Jimmy's demo checkout and admin screens stay out. No H&M or Instagram links.
