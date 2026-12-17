// The PROPOSED 2027 open-party season (Jimmy's Version 23 handoff, Dec 17 2026; Open_Party_2027_Preview.csv):
// 96 departures. They are proposals, not sailings: no times, nothing on sale, and the page says so on every
// screen. The whole list is shown only while the booking feed is off (`calendarLive` false); once Checkfront is
// live, /api/trips.json supplies the real dates and this file is no longer read by any page.
//
// Rules, as v23 states them (scripts/test-scene.mjs checks the result against the CSV's 96 rows):
//   May 1–31     an overnight every day, $199, limited load 20 (the launch special; May 31 returns June 1)
//   June 2 – Oct 31, weekly:
//     Tuesday             Full Day, Coronado Islands           $275  25 anglers  same day (from June 8)
//     Wednesday           Offshore Overnight                   $400  20          returns Thursday
//     Friday, alternate   1.5 Day, San Clemente Island         $600  20          returns Sunday (from June 4)
//     Friday, alternate   2 Day, Freelance                     $800  18          returns Sunday (from June 11)
// Dates are Pacific sailing dates held as plain YYYY-MM-DD strings; UTC arithmetic keeps them from shifting.
// Prices are v23's per-angler figures before any card fee (site.ts PROMO.cardFee says how the fee is shown).
import type { TripLength } from './trips';

export interface Proposed {
  id: number;
  /** YYYY-MM-DD, Pacific. */
  departs: string;
  returns: string;
  trip: TripLength;
  /** Shown name: the trip length from the glossary. */
  label: string;
  /** Where, or the special's name. */
  place: string;
  price: number;
  max: number;
  detail: string;
  special?: true;
}

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const YEAR = 2027;

const may: Proposed[] = Array.from({ length: 31 }, (_, i) => ({
  id: 20270501 + i,
  departs: iso(YEAR, 4, 1 + i),
  returns: iso(YEAR, 4, 2 + i),
  trip: 'overnight' as const,
  label: 'Overnight',
  place: 'May Launch Special',
  price: 199, // site.ts PROMO.amount (scripts/test-v23.mjs keeps the two in step; no import, so Node can read this file bare)
  max: 20,
  detail: 'May launch special. Limited load of 20 anglers targeting offshore species.',
  special: true as const,
}));

const season: Proposed[] = [];
const day = (offset: number) => iso(YEAR, 5, 2 + offset); // offset from Wednesday June 2
const add = (offset: number, nights: number, trip: TripLength, label: string, place: string, price: number, max: number, detail: string) => {
  const departs = day(offset);
  if (departs > `${YEAR}-10-31`) return;
  season.push({ id: Number(departs.replaceAll('-', '')), departs, returns: day(offset + nights), trip, label, place, price, max, detail });
};
for (let week = 0; day(7 * week) <= `${YEAR}-10-31`; week++) {
  const wed = week * 7;
  if (week) add(wed - 1, 0, 'full', 'Full Day', 'Coronado Islands', 275, 25, 'Fish the islands in Mexican waters and return the same day. Confirm travel documents and permits before booking.');
  add(wed, 1, 'overnight', 'Overnight', 'Offshore', 400, 20, 'Spend the night aboard and fish offshore the following day.');
  if (week % 2 === 0) add(wed + 2, 2, 'one-half', '1.5 Day', 'San Clemente Island', 600, 20, 'Depart Friday, fish Saturday around San Clemente Island and return Sunday. Island access depends on closures and conditions.');
  else add(wed + 2, 2, 'two', '2 Day', 'Freelance', 800, 18, 'The captain chooses the fishing grounds based on conditions and recent fish reports.');
}

export const PROPOSED: Proposed[] = [...may, ...season].sort((a, b) => a.departs.localeCompare(b.departs) || a.id - b.id);

export const MONTHS = ['May', 'June', 'July', 'August', 'September', 'October'].map((name, i) => ({ name, n: 5 + i }));

/** The June to October rotation in one line each (v23's table), for the note above the list. */
export const ROTATION = [
  { when: 'Tuesday', label: 'Full Day', place: 'Coronado Islands', price: 275, max: 25 },
  { when: 'Wednesday', label: 'Overnight', place: 'Offshore', price: 400, max: 20 },
  { when: 'Alternate Fridays', label: '1.5 Day', place: 'San Clemente Island', price: 600, max: 20 },
  { when: 'Alternate Fridays', label: '2 Day', place: 'Freelance', price: 800, max: 18 },
];
