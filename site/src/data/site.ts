// Site-wide facts that are not copy (04 §11).

/**
 * Booking service (05 task 5; Casey, Dec 14: Checkfront). The facade is src/scripts/booking.ts; every Book link on the
 * site comes from it. `provider` is the chosen service; `live` is the one switch that puts it in front of visitors.
 * While `live` is false the site behaves exactly as interim: Book goes to H&M Landing, the calendar shows its empty
 * state, no booking script ships. Flip `live` to true only when the Checkfront account, its items (ids per trip in
 * src/data/trips.ts) and the Worker's secrets exist (packet/checkfront-setup.md, "Go-live").
 * Ids are public account names, never keys: API keys go in Cloudflare secrets for the Worker.
 */
export const BOOKING = {
  provider: 'checkfront' as 'interim' | 'fareharbor' | 'checkfront' | 'xola',
  live: false,
  /** Until a service is live: our own trips page (Jimmy, Dec 17: never link to H&M Landing's site or the old Instagram). */
  interim: { href: '/open-party/' },
  /** TODO: shortname and flow ids from Jimmy's FareHarbor dashboard. */
  fareharbor: { shortname: '', flows: { openParty: '', charter: '' } },
  /** Checkfront talks to our Worker only (host, key and secret are Cloudflare secrets); nothing needed here. */
  checkfront: {},
  /** TODO: the seller id from Jimmy's Xola account. */
  xola: { seller: '' },
};

/**
 * Prices (Casey, Dec 14): the live site shows only what FareHarbor feeds it; nothing is typed in for launch.
 * During the build, price slots are filled with sample figures from the copy (02 §7) so their place can be
 * seen. Every such element carries `data-sample`, so one rule or one search finds them all. At launch a slot
 * with no live figure is simply not rendered and the layout closes up (DESIGN-DECISIONS F5).
 */
export const SHOW_SAMPLE_PRICES = true;

/**
 * The May special's $199. Off at Gate B (Dec 15, F9); ON since Dec 17: Jimmy's Version 23 handoff makes the $199
 * launch special approved content and Casey asked for it near the top of home and above the schedule.
 * How the 3.5% card fee is shown with it is `PROMO.cardFee` below (notes.md, "Dec 17, Version 23", Prices).
 */
export const SHOW_PROMO_PRICE = true;

/**
 * The May 2027 launch special (v23 guide, Home 3 and Open Party): the hero chip, the launch band on home and above
 * the schedule, the May card and the May row. Every one of them carries `data-ends` and is also left out of any
 * build made after `ends`, so the special retires by itself at the end of May 31, 2027 in San Diego and is never
 * rolled forward (v23: "Never roll the promotion forward automatically"). Wording is v23's, word for word.
 *
 * `cardFee` says how the 3.5% card fee (trips.ts CARD_FEE_PERCENT) stands to the $199. California's all-in price
 * rule: the listed price must be the full price a buyer has to pay; a card fee counts only when it cannot be
 * avoided by paying another way (Attorney General's SB 478 guidance, oag.ca.gov/hiddenfees; not legal advice).
 *   'on-top'    $199 is the price without a card; the card total ($205.97) is printed beside it. Right only if
 *               a seat can really be bought with no card fee (cash at the landing). THE DEFAULT UNTIL JIMMY SAYS.
 *   'card-only' a card is the only way to pay: the price shown becomes the card total, $205.97, everywhere.
 *   'included'  Jimmy absorbs the fee: $199 is what a card is charged. Shows "Card fee included".
 */
export const PROMO = {
  parts: ['May', 'Overnight'],
  /** The trip the May card and chip are for (a `TripLength` in trips.ts); the card's "Limited load" comes from it. */
  trip: 'overnight' as const,
  /** USD per angler, before any card fee. */
  amount: 199,
  cardFee: 'on-top' as 'on-top' | 'card-only' | 'included',
  kicker: 'May 2027 · Official launch',
  title: ['The Renegade', 'Launch Special'],
  lines: ['Overnight fishing · May 1–31', 'Daily departures · Only 20 anglers per trip'],
  unit: 'Per angler',
  cta: 'Book May Special',
  ends: '2027-06-01T07:00:00Z',
};
const promoCard = Math.round(PROMO.amount * 103.5) / 100; // trips.ts CARD_FEE_PERCENT; kept in step by scripts/test-scene.mjs
const money = (n: number) => '$' + n.toLocaleString('en-US', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** What the special's price reads as, by `PROMO.cardFee`: the headline figure and the one line under it. */
export const PROMO_PRICE =
  PROMO.cardFee === 'card-only'
    ? { price: money(promoCard), note: `${money(PROMO.amount)} + 3.5% card fee` }
    : PROMO.cardFee === 'included'
      ? { price: money(PROMO.amount), note: 'Card fee included' }
      : { price: money(PROMO.amount), note: `${money(promoCard)} by card (3.5% card fee)` };

/**
 * Header and menu (Dec 17, evening; Casey: "copy this site … It needs to be like this one just better"): Version 23's
 * own bar, in its order. Every item opens a page. The Book button beside it reads "Book Now" and opens the
 * open-party schedule (v23: "Book Now opens the individual schedule").
 */
export const NAV = [
  { href: '/experience/', label: 'The Experience' },
  { href: '/renegade/', label: 'The Boat' },
  { href: '/open-party/', label: 'Open Party' },
  { href: '/charters/', label: 'Private Charters' },
  { href: '/reports/', label: 'Fish Counts' },
  { href: '/crew/', label: 'The Crew' },
  { href: '/maxxn/', label: 'MAXXN' },
  { href: '/contact/', label: 'Contact' },
] as const;
/**
 * The pages v23's bar leaves to the home page and the footer. The phone and tablet menu lists them second, two
 * across, so nothing on the site is more than one tap from the menu. The desktop bar has no More: v23 has none.
 */
export const NAV_MORE = [
  { href: '/story/', label: 'Our Story' },
  { href: '/where-it-started/', label: 'Where It Started' },
  { href: '/galley/', label: 'Galley' },
  { href: '/innovation/', label: 'Innovation' },
  { href: '/info/', label: 'Trip Info' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/policies/', label: 'Policies' },
] as const;
/** v23's footer groups, in its order. Trip Info is ours and sits with the trip planning. The third group is in Footer.astro. */
export const FOOTER_NAV = [
  { label: 'Explore', links: [['/story/', 'Our Story'], ['/where-it-started/', 'Where It Started'], ['/innovation/', 'Innovation on the Water'], ['/galley/', 'The Galley'], ['/crew/', 'Meet the Crew']] },
  { label: 'Plan a Trip', links: [['/open-party/', 'Open Party Trips'], ['/charters/', 'Private Charters'], ['/info/', 'Trip Info'], ['/faq/', 'FAQs'], ['/policies/', 'Booking Policies']] },
] as const;

/**
 * Phone number: waits on Jimmy (07 Q7). While undefined, the desktop header has no phone slot (from 1280 px)
 * and the menu shows Directions alone, full width, in place of Call · Directions.
 */
export const PHONE: { display: string; tel: string } | undefined = undefined;

/**
 * Email: waits on Jimmy (07 Q7). While undefined, every email slot (the /accessibility/ button, the privacy
 * page's contact line) is left out. Same rule as PHONE. Use `{ display: 'info@…', mailto: 'info@…' }`.
 */
export const EMAIL: { display: string; mailto: string } | undefined = undefined;

/**
 * Instagram: Renegade's own account, @fishrenegade (Casey, Dec 24: "Need to add a button for the instagram").
 * The share link's tracking query is dropped. The footer shows it as a button on every page. Still never H&M
 * Landing's site or the old Instagram (Jimmy, Dec 17); `npm run test:v23` check 12 allows this account only.
 */
export const INSTAGRAM: { href: string; handle: string } | undefined = { href: 'https://www.instagram.com/fishrenegade/', handle: '@fishrenegade' };

/** Date shown at the top of the privacy and accessibility pages. Update it whenever either page's text changes. */
export const LEGAL_UPDATED = 'December 15, 2026';

/** The landing, as the copy writes it (02 §7), and a maps link that opens Apple or Google Maps on phones. */
export const ADDRESS = ['H&M Landing', '2803 Emerson St'] as const;
/** v23 Contact & Directions: at least this long before departure, everywhere arrival is mentioned. */
export const ARRIVE_MINUTES = 30;
export const DIRECTIONS_HREF = 'https://www.google.com/maps/search/?api=1&query=H%26M+Landing%2C+2803+Emerson+St%2C+San+Diego%2C+CA+92106';

/**
 * Logos (Dec 17): Jimmy's official artwork from the Version 23 handoff, scaled in proportion, the black field it
 * was supplied on keyed to transparency and nothing else (scripts/v23/make_v23.py; originals in ../art/v23/).
 * LOGO: the compact lockup (renegade-lockup.webp), header. LOGO_FULL: the full mark with COAST TO COAST and the
 * faith line (renegade-official.webp), footer and share card. `set` is a srcset; w and h are the larger file's.
 */
const logoSet = (name: string, widths: number[], ext: string) => widths.map((w) => `/brand/${name}-${w}.v2.${ext} ${w}w`).join(', ');
export const LOGO = { avif: logoSet('logo', [200, 400], 'avif'), webp: logoSet('logo', [200, 400], 'webp'), src: '/brand/logo-400.v2.webp', w: 400, h: 208 };
export const LOGO_FULL = { avif: logoSet('logo-full', [440, 880], 'avif'), webp: logoSet('logo-full', [440, 880], 'webp'), src: '/brand/logo-full-880.v2.webp', w: 880, h: 395 };
/** MAXXN's official mark (maxxn-official.webp), on /maxxn/ only: each brand's line stays with its own artwork (v23). */
export const LOGO_MAXXN = { avif: logoSet('maxxn', [480, 960], 'avif'), webp: logoSet('maxxn', [480, 960], 'webp'), src: '/brand/maxxn-960.v2.webp', w: 960, h: 534 };
/** The bird (bird.png, supplied with its own transparency): pending crew and Fish Counts. */
export const BIRD = { avif: logoSet('bird', [160, 320, 459], 'avif'), webp: logoSet('bird', [160, 320, 459], 'webp'), src: '/brand/bird-320.v2.webp', w: 459, h: 132 };

/**
 * Share card (04 §6): the 1200 × 630 image for Open Graph and Twitter, on every page. Dec 17: the full official
 * logo on the site's ink (scripts/v23/make_v23.py --only share), in place of the card cut from the AI hero still.
 */
export const SHARE = { src: '/og/share.v2.jpg', w: 1200, h: 630, alt: 'Renegade Sportfishing, Coast to Coast. Founded on Old Testament Values' };

/** The landing's postal address in parts, for JSON-LD (04 §6). Same place as ADDRESS and DIRECTIONS_HREF. */
export const LANDING = { street: '2803 Emerson St', locality: 'San Diego', region: 'CA', postalCode: '92106', country: 'US' };
