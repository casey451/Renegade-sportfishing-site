// Trip types and interim prices (Casey, Dec 14, 2026).
//
// INTERIM: until a booking service is live and feeds dates and prices (05 task 16; service not chosen, notes.md Dec 14), prices are typed in here
// from Jimmy's private charter rate sheet. Once the API feed works, `/api/trips.json` supplies prices,
// dates and seats, and the price fields below are deleted. Nothing else on the site holds a price.
//
// Card fee: the 3.5% card fee is charged ON TOP of these prices for now (Casey, Dec 14). Every price
// shown carries the `CARD_FEE_NOTE`. Check before launch against California's all-in pricing rule (notes.md).

export type TripLength = 'half' | 'three-quarter' | 'full' | 'overnight' | 'one-half' | 'two' | 'two-half';

export interface TripType {
  id: TripLength;
  /** Label from the glossary (02 §9). */
  label: string;
  /** Private charter: total for the whole boat, USD, before the card fee. */
  charterTotal: number;
  /** Private charter: max anglers. */
  charterMaxAnglers: number;
  /** Open party: price per angler, USD. null = not known yet (Jimmy, 07 Q9); the slot is not rendered. */
  openPartyPrice: number | null;
  /** The booking service's item ids for this trip length, per service (src/scripts/booking.ts). Filled in once the account exists (03 Part A). */
  booking?: Partial<Record<'fareharbor' | 'checkfront' | 'xola', { openParty?: string | number; charter?: string | number }>>;
}

export const TRIPS: TripType[] = [
  { id: 'half', label: 'Half Day', charterTotal: 3000, charterMaxAnglers: 30, openPartyPrice: null },
  { id: 'three-quarter', label: '3/4 Day', charterTotal: 5250, charterMaxAnglers: 30, openPartyPrice: null },
  { id: 'full', label: 'Full Day', charterTotal: 6875, charterMaxAnglers: 25, openPartyPrice: null },
  { id: 'overnight', label: 'Overnight', charterTotal: 8000, charterMaxAnglers: 20, openPartyPrice: null },
  { id: 'one-half', label: '1.5 Day', charterTotal: 12000, charterMaxAnglers: 20, openPartyPrice: null },
  { id: 'two', label: '2 Day', charterTotal: 14400, charterMaxAnglers: 18, openPartyPrice: null },
  { id: 'two-half', label: '2.5 Day', charterTotal: 18000, charterMaxAnglers: 18, openPartyPrice: null },
];

/** Shown once beside any price list while the card fee is charged on top. */
export const CARD_FEE_PERCENT = 3.5;
export const CARD_FEE_NOTE = '+3.5% card fee';

/**
 * Trip calendar: the designed calendar renders with no dates until a booking service's feed exists.
 * Empty state copy and layout are Fable's (task 9). When the feed is live, dates, seats and per-date
 * prices come only from `/api/trips.json` (`loadAvailability` in src/scripts/booking.ts).
 */
export const CALENDAR_LIVE = false;

export const usd = (n: number) => '$' + n.toLocaleString('en-US');
