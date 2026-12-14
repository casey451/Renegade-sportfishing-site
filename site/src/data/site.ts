// Site-wide facts that are not copy. Later tasks add phone, address and FareHarbor ids here (04 §11).

/** Where Book links point until the booking facade (05 task 5) swaps in the FareHarbor link and Lightframe. */
export const BOOK_HREF = '/trips/';
export const SCHEDULE_HREF = '/trips/';

/**
 * Prices (Casey, Dec 14): the live site shows only what FareHarbor feeds it; nothing is typed in for launch.
 * During the build, price slots are filled with sample figures from the copy (02 §7) so their place can be
 * seen. Every such element carries `data-sample`, so one rule or one search finds them all. At launch a slot
 * with no live figure is simply not rendered and the layout closes up (DESIGN-DECISIONS F5).
 */
export const SHOW_SAMPLE_PRICES = true;

/** Promo chip (02 §7). Hidden by itself once `ends` passes: end of May 31, 2027 in San Diego. */
export const PROMO = {
  parts: ['May', 'Overnight'],
  price: '$199',
  ends: '2027-06-01T07:00:00Z',
  href: '/trips/#open',
};
