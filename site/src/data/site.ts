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
  /** Until a service is live: H&M Landing's page for the boat, open-trips tab (checked Dec 14, 2026). */
  interim: { href: 'https://www.hmlanding.com/boat/daiwa-pacific#tab-open-trips' },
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
 * The May special's $199 (Fable, Gate B, Dec 15; DESIGN-DECISIONS F9). Off for the public launch: Book goes to
 * H&M Landing, which adds a 3.5% processing fee to every order, so $199 is not the price paid (California's all-in
 * pricing rule, CLAUDE.md "any price shown must include mandatory fees"), and no May date is on sale there yet.
 * The chip, the May card and the May row keep their place and close up without the figure and its fee note.
 * Turn on when the booking feed supplies the all-in price, or Jimmy confirms the fee is in the $199.
 */
export const SHOW_PROMO_PRICE = false;

/** Promo chip (02 §7). Hidden by itself once `ends` passes: end of May 31, 2027 in San Diego. */
export const PROMO = {
  parts: ['May', 'Overnight'],
  /** The trip the May card and chip are for (a `TripLength` in trips.ts); the card's "Limited load" comes from it. */
  trip: 'overnight' as const,
  price: '$199',
  ends: '2027-06-01T07:00:00Z',
};

/** Header and menu (08 §1, DESIGN-DECISIONS §5). Menu links open pages; the order is the menu's order. */
export const NAV = [
  { href: '/trips/', label: 'Trips' },
  { href: '/renegade/', label: 'The Renegade' },
  { href: '/info/', label: 'Trip Info' },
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
 * Instagram: the full handle is not confirmed (06: "@daiwa_p…", and it may be renamed). While undefined the
 * footer leaves the Instagram link out (O16 lists it, but a guessed address would be worse than none).
 */
export const INSTAGRAM: { href: string } | undefined = undefined;

/** Date shown at the top of the privacy and accessibility pages. Update it whenever either page's text changes. */
export const LEGAL_UPDATED = 'December 15, 2026';

/** The landing, as the copy writes it (02 §7), and a maps link that opens Apple or Google Maps on phones. */
export const ADDRESS = ['H&M Landing', '2803 Emerson St'] as const;
export const DIRECTIONS_HREF = 'https://www.google.com/maps/search/?api=1&query=H%26M+Landing%2C+2803+Emerson+St%2C+San+Diego%2C+CA+92106';

/** Header logo. A stand-in lifted from Jimmy's logo card (scripts/stand-in/make_logo.py) until the vector logo arrives (07 Q20). */
export const LOGO = { avif: '/brand/logo-compact.v1.avif', webp: '/brand/logo-compact.v1.webp', w: 228, h: 108 };
/** Footer logo, with the COAST TO COAST line (02 §7). Also a stand-in from the same card, at the card's own size (no upscaling). */
export const LOGO_FULL = { avif: '/brand/logo-full.v1.avif', webp: '/brand/logo-full.v1.webp', w: 644, h: 336 };

/**
 * Share card (04 §6): the 1200 × 630 image for Open Graph and Twitter, on every page. Made from the hero's day still
 * until a real share photo exists (scripts/stand-in/make_share.py; a stand-in, so it is not the final card).
 */
export const SHARE = { src: '/og/share.v1.jpg', w: 1200, h: 630, alt: 'Renegade Sportfishing' };

/** The landing's postal address in parts, for JSON-LD (04 §6). Same place as ADDRESS and DIRECTIONS_HREF. */
export const LANDING = { street: '2803 Emerson St', locality: 'San Diego', region: 'CA', postalCode: '92106', country: 'US' };
