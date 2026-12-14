// Trip Info copy (packet/09-trip-info-copy.md), as data.
//
// 09 marks suggested answers that wait on Jimmy in [brackets]. Those are NOT shipped. Every answer is a list of
// sentences; a sentence that waits on Jimmy carries `wait: true` and is skipped. A row ships when at least one
// of its sentences does (and not at all when none does). When Jimmy answers, delete `wait: true` (and fix the
// words if his answer differs). Nothing else changes. Sentence text below is 09's, bracket marks removed.
//
// Rows whose only content waits on Jimmy are kept here, flagged, so switching them on is one edit.

import { DIRECTIONS_HREF, INSTAGRAM } from './site';

export interface InfoPart {
  text: string;
  /** Waits on Jimmy (09 "[bracketed]"): not shipped until this is removed. */
  wait?: true;
}
export interface InfoRow {
  id: string;
  label: string;
  parts: InfoPart[];
  /** A quiet arrow link on its own line under the answer. `wait` as for parts. */
  link?: { label: string; href: string; wait?: true };
}
export interface InfoGroup {
  id: string;
  label: string;
  rows: InfoRow[];
}

export const CDFW_HREF = 'https://wildlife.ca.gov/Licensing/Fishing';

/** The shipped text of a row, or undefined when the row has nothing to ship yet. */
export const shipped = (row: InfoRow) => {
  const text = row.parts.filter((p) => !p.wait).map((p) => p.text).join(' ');
  return text ? { text, link: row.link && !row.link.wait ? row.link : undefined } : undefined;
};

// ---- Home 03 (six rows; closed at load) ------------------------------------------------------------
export const HOME_ROWS: InfoRow[] = [
  { id: 'what-to-bring', label: 'What to Bring', parts: [{ text: 'Photo ID, layers, a windproof jacket, non-slip shoes, hat, sunscreen and cash for the galley and tips.' }] },
  { id: 'passports-permits', label: 'Passports & Permits', parts: [{ text: 'Mexico trips need a passport book or card.' }, { text: 'H&M Landing issues your Mexican Fishing Permit and FMM.' }] },
  { id: 'fishing-licenses', label: 'Fishing Licenses', parts: [{ text: 'Anglers 16 and up need a California fishing license.' }, { text: 'One-day licenses are sold at check-in.' }] },
  { id: 'galley', label: 'Galley', parts: [{ text: 'Breakfast, lunch, snacks and drinks are sold on board.', wait: true }] },
  { id: 'check-in', label: 'Check-In', parts: [{ text: 'Check in at the H&M Landing office 1 hour before departure.', wait: true }, { text: "Parking is in the landing's paid lots." }] },
  {
    id: 'weather-cancellations',
    label: 'Weather & Cancellations',
    parts: [{ text: 'If weather cuts your trip short, you get a rain check.' }, { text: 'Cancel 72 hours ahead for a refund.', wait: true }],
    link: { label: 'Full policy', href: '/info/#weather-calls' },
  },
];

// ---- /info/ (five groups of rows; closed at load) ----------------------------------------------------
export const INFO_GROUPS: InfoGroup[] = [
  {
    id: 'booking',
    label: 'Booking',
    rows: [
      { id: 'paying', label: 'Paying for your trip', parts: [{ text: 'Half day through overnight trips are paid in full when you book. Longer trips take a 50% deposit, with the rest due before departure.', wait: true }] },
      { id: 'prices-fees', label: 'Prices and fees', parts: [{ text: 'Prices include all fees.', wait: true }, { text: 'Mexican government permits are extra on trips that fish Mexican waters.' }] },
      { id: 'cancellations', label: 'Cancellations', parts: [{ text: 'Cancel at least 72 hours ahead on half day through overnight trips, 7 days ahead on 1.5 and 2 day trips, and 30 days ahead on 2.5 day trips.', wait: true }] },
      {
        id: 'weather-calls',
        label: 'Weather calls',
        parts: [{ text: 'The captain makes the call on weather.' }, { text: 'If we cancel or cut a trip short for weather, you get a rain check.' }, { text: "We don't give refunds for slow fishing.", wait: true }],
      },
      {
        id: 'private-charters',
        label: 'Private Charters',
        parts: [{ text: 'Your group books the whole boat. Charter deposit, cancellation and galley terms are in your charter agreement.', wait: true }],
        link: { label: 'Charter Rates', href: '/trips/#charter', wait: true },
      },
      { id: 'limited-load', label: 'Limited load', parts: [{ text: 'We sell fewer spots than the boat is licensed to carry, so you get more room at the rail and in the bunks.' }] },
      { id: 'wait-list', label: 'Wait List', parts: [{ text: "Trip full? Join the Wait List and we'll call you if a spot opens.", wait: true }] },
    ],
  },
  {
    id: 'paperwork',
    label: 'Paperwork',
    rows: [
      { id: 'photo-id', label: 'Photo ID', parts: [{ text: 'Everyone needs photo ID. Kids can bring a school ID or a birth certificate.' }] },
      {
        id: 'license',
        label: 'California fishing license',
        parts: [{ text: 'Anyone 16 or older who fishes needs one. One-day licenses are sold at check-in, or buy yours ahead online from California Fish and Wildlife.' }],
        link: { label: 'CDFW licenses', href: CDFW_HREF },
      },
      {
        id: 'mexican-permit',
        label: 'Mexican Fishing Permit',
        parts: [{ text: 'Required for everyone fishing in Mexican waters.' }, { text: 'H&M Landing issues it at check-in.' }, { text: "It's included in your fare on Mexico trips.", wait: true }],
      },
      {
        id: 'passport-fmm',
        label: 'Passport and FMM',
        parts: [{ text: "Trips within 12 miles of Mexico need a passport book or passport card. A Real ID, driver's license or birth certificate won't work. H&M Landing issues the FMM tourist permit with your passport." }],
      },
    ],
  },
  {
    id: 'getting-here',
    label: 'Getting Here',
    rows: [
      {
        id: 'check-in',
        label: 'Check-In',
        parts: [{ text: 'Check in at the H&M Landing office, 2803 Emerson St.' }, { text: 'Arrive 1 hour before departure on day trips and 2 hours before on overnights and longer.', wait: true }],
        link: { label: 'Directions', href: DIRECTIONS_HREF },
      },
      { id: 'parking', label: 'Parking', parts: [{ text: "The landing has three paid lots, $14 per 24 hours, prepaid by license plate. Don't park in the Point Loma Seafoods lot." }] },
    ],
  },
  {
    id: 'on-the-boat',
    label: 'On the Boat',
    rows: [
      { id: 'bring-day', label: 'What to bring: day trips', parts: [{ text: 'Photo ID, layers and a windproof jacket, non-slip shoes or short rubber boots, hat, polarized sunglasses, sunscreen, and cash for the galley and tips.' }] },
      {
        id: 'bring-overnight',
        label: 'What to bring: overnight and longer',
        parts: [{ text: 'Everything above, plus a change of clothes for each day, rain gear, toiletries and any medication. Pack a soft bag. Bedding, pillows and towels are on board.' }],
      },
      { id: 'leave-home', label: 'Leave at home', parts: [{ text: 'Coolers, ice chests, glass and outside alcohol.', wait: true }] },
      {
        id: 'rental-gear',
        label: 'Rental gear',
        parts: [{ text: 'Rods and reels rent from the H&M Landing tackle shop.' }, { text: 'Leave a card or cash deposit.' }, { text: 'Tackle for sale on board.', wait: true }],
      },
      { id: 'bait', label: 'Bait', parts: [{ text: 'Live bait is included. Our 3-well bait tank keeps it lively.', wait: true }] },
      { id: 'galley', label: 'Galley', parts: [{ text: 'Breakfast, lunch, snacks and drinks are sold on board. Cash or card.', wait: true }, { text: 'Meals on overnights and longer: one line from Jimmy.', wait: true }] },
      { id: 'beer-wine', label: 'Beer and wine', parts: [{ text: "Beer is sold on board. Please don't bring your own.", wait: true }] },
      { id: 'kids', label: 'Kids', parts: [{ text: "Anglers under 16 don't need a California license." }, { text: 'Kids are welcome with an adult from age __.', wait: true }] },
      {
        id: 'seasickness',
        label: 'Seasickness',
        parts: [{ text: 'Take Bonine the night before and again when you board, or ask your doctor about a patch. On board, stay low and toward the back, and watch the horizon.' }],
      },
      { id: 'jackpot', label: 'Jackpot', parts: [{ text: 'Optional. Everyone who buys in has a shot, and the biggest fish takes the pot.', wait: true }] },
    ],
  },
  {
    id: 'after',
    label: 'After the Trip',
    rows: [
      {
        id: 'catch',
        label: 'Your catch',
        parts: [{ text: 'The crew can fillet and bag your fish on the ride in for a small fee.', wait: true }, { text: 'For vacuum packing or smoking, book ahead with a processor at H&M Landing to get it same day.' }],
      },
      { id: 'tipping', label: 'Tipping the crew', parts: [{ text: 'Tipping is customary. Many anglers tip 15 to 20% of the fare, in cash, to the crew at the end of the trip.' }] },
      { id: 'fish-reports', label: 'Fish reports', parts: [{ text: 'Catch updates are posted on Instagram after every trip.', wait: true }], link: { label: 'Instagram', href: INSTAGRAM?.href ?? '#', wait: true } },
    ],
  },
];
