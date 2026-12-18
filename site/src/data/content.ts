// Jimmy's approved content from the Version 23 handoff (Dec 17, 2026), as data. Source: packet/12-v23-content.md,
// which lists every sentence beside v23's original and says what was changed and why.
//
// The wording is v23's. The only changes are the ones the copy rules force (02 §9, scripts/copy-check.mjs):
// "guests" -> "anglers", "dining" -> "galley" / "meals", "fish cleaning" -> "fish processing", "reserve" -> "book",
// "state-of-the-art" dropped, em dashes -> commas or colons. Jimmy's own first-person words and the tribute are
// NOT touched: they live in verbatim.json and are checked word for word by the copy check. So are the words of
// Version 51 (Dec 18, packet/13-v51-changes.md): the owner's account, Captain Johnny, the MAXXN x Renegade promotion
// and "Redefining Sportfishing in Southern California".
//
// Nothing here is a date, a seat count or a live price: those come from the booking feed (schedule.ts holds the
// proposed 2027 dates until then).
import { ARRIVE_MINUTES } from './site';
import verbatim from './verbatim.json';

/** Exactly this sentence wherever v23 puts it: The Experience, The Renegade, Private Charter, the FAQ. No promise of free or fast. */
export const WIFI = 'Starlink Wi-Fi is available on board. Fees may apply.';

/** The eight benefits (v23 `features`). Private Charter shows the first six. */
export const BENEFITS: [string, string][] = [
  ['Limited-load fishing', 'More room at the rail and personalized attention from our crew.'],
  ['Top-shelf galley', 'Freshly prepared meals, premium beverages and meal plans available.'],
  ['Modern accommodations', 'Fresh bedding, pillows and shower towels provided.'],
  ['Climate-controlled interior', 'Air conditioning throughout the boat and a television in the galley.'],
  ['Onboard amenities', `Two restrooms, one shower and personal hygiene kits. ${WIFI}`],
  ['Professional fish care', 'Fish processing available per fish; a 2,000-pound fish hold.'],
  ['Raffles & giveaways', 'Added value and good times on the water.'],
  ['Advanced scouting', 'Planned onboard drone scouting to help identify offshore signs of fish.'],
];

/** The 17 questions (v23 `faqs`), in v23's order, grouped the way its guide groups them for a phone. */
export const FAQ_GROUPS: { id: string; label: string; rows: [string, string][] }[] = [
  {
    id: 'preparation',
    label: 'Preparation',
    rows: [
      ['What should I bring?', 'Bring fishing equipment, sunscreen, sunglasses, suitable layered clothing, non-slip footwear, identification and any personal medications.'],
      ['Is fishing equipment available to rent?', 'Yes. Rod and reel rentals are available through H&M Landing.'],
      ['Where do I purchase fishing licenses and permits?', 'Purchase fishing licenses and required permits separately at H&M Landing. Passport requirements depend on the destination.'],
    ],
  },
  {
    id: 'onboard',
    label: 'On board',
    rows: [
      ['Are meals and beverages included?', 'Meal plans are available. Fresh meals and beverages may also be purchased onboard. Details and pricing will be finalized before launch.'],
      ['Are bedding, pillows and towels provided?', 'Yes. Fresh bedding, pillows and shower towels are provided. Each angler also receives a hygiene kit with a toothbrush, toothpaste, body wash and shampoo.'],
      ['Is fish processing available?', 'Yes. Professional fish processing is available onboard and charged per fish.'],
      ['How will my fish be stored?', 'Renegade has a 2,000-pound capacity fish hold.'],
      ['Is Wi-Fi available on the boat?', WIFI],
    ],
  },
  {
    id: 'arrival',
    label: 'Arrival and conduct',
    rows: [
      ['How early should I arrive?', `Please arrive at least ${ARRIVE_MINUTES} minutes before your scheduled departure for check-in.`],
      ['Where can I park?', 'Parking is available at H&M Landing.'],
      ['Can beginners and children come fishing?', 'Anglers of all experience levels are welcome. The minimum age policy is pending confirmation.'],
      ['Can I bring outside food or beverages?', 'Outside food and beverages are not permitted. Contact us in advance regarding medical or dietary needs.'],
      ['Is alcohol available onboard?', 'Beer is available for purchase by anglers of legal drinking age. Outside alcohol is not permitted.'],
      ['Is smoking or vaping permitted?', 'Outside only. Follow all crew instructions.'],
    ],
  },
  {
    id: 'costs',
    label: 'Costs and changes',
    rows: [
      ['Are there additional fees?', 'A fuel surcharge may apply depending on current fuel prices. Applicable fees will be disclosed before booking, in the price shown.'],
      ['What payment methods are accepted?', 'Cash and major credit and debit cards are planned; additional payment methods will be confirmed before launch.'],
      ['What is the cancellation policy?', 'Please provide at least 72 hours’ notice of cancellation for a full refund. If we cancel for weather or a mechanical problem, you choose a full refund or a rain check.'],
    ],
  },
];

/**
 * The six policy blocks (v23 `policies`). Three of them carry FABLE'S DEFAULTS (Casey, Dec 17: "Any questions for
 * Jimmy, ask fable to come up with the best option"), where v23 said "pending": customer cancellations, weather or
 * mechanical cancellations, additional fees. They are conservative and fair to the customer, they are NOT Jimmy's
 * decisions yet, and nothing is sold under them until booking goes live: notes.md "Fable's defaults to confirm later".
 */
export const POLICIES: [string, string][] = [
  ['Booking & payment', 'A 50% deposit is required at booking. The remaining 50% is scheduled to be automatically charged 24 hours before departure.'],
  ['Check-in', `Arrive at H&M Landing at least ${ARRIVE_MINUTES} minutes before departure.`],
  ['Customer cancellations', 'Cancel 72 hours or more before departure for a full refund. Inside 72 hours the deposit is not refunded, unless we can fill your spot.'],
  ['Weather or mechanical cancellations', 'Safety comes first. The captain determines safe operating conditions. If we cancel a trip for weather or a mechanical problem, you choose a full refund or a rain check for another date.'],
  ['Additional fees', 'Fuel surcharges may apply based on current fuel prices. Any charge that applies is part of the price shown before you pay. Nothing is added after you book.'],
  ['Responsibilities on board', 'Follow all instructions from the captain and crew; observe onboard food, alcohol and smoking policies.'],
];
export const POLICY_LINE = 'Review the terms before booking an individual ticket or private charter.';
export const FAQ_LINE = 'Everything you need to know before your trip.';
export const POLICY_NOTE = 'Preview: reservations, refund terms and payment collection are not active yet.';

export const STORY = {
  title: 'A dream turned reality.',
  parts: [
    'We’ve built Renegade to deliver a first-class, modern experience combining top-shelf service, premium meals, modern accommodations and a crew that truly cares. We focus on quality, affordability and a limited-load experience, giving our anglers more room, better service and a higher level of comfort.',
    'As a family-owned operation founded on Old Testament values, we believe in faith, hard work, integrity and treating every angler like family.',
    'Our mission is simple: bring fishing back to the good ole days, with a higher standard of service, value and an experience you won’t find anywhere else on the water.',
  ],
  close: 'A dream made possible through Jesus Christ.',
};

/** Home, first screen (v23 home 1), word for word. "good old days" here and "good ole days" in the story are both v23's own. */
export const HOME = {
  eyebrow: 'San Diego, California',
  title: ['A new standard', 'in sportfishing.'],
  promise: 'Limited loads, top-shelf service and a crew that treats you like family. Bringing fishing back to the good old days.',
  open: 'Open Party Trips',
  charter: 'Private Charters',
};
/**
 * Home: the ways on (v23 home 5): three picture cards, then two more. Lines are v23's ("dining" is "meals": 02 §9).
 * Dec 18 (Version 51): Innovation on the Water carries Jimmy's drone picture (`pic`, a name in PICS), so the board
 * is four picture cards and MAXXN's plain one.
 */
export const EXPLORE = [
  { href: '/renegade/', name: 'Explore the Renegade', line: 'Meet our newly redesigned vessel and planned amenities.' },
  { href: '/galley/', name: 'The Galley', line: 'Top-shelf meals and a comfortable galley.' },
  { href: '/experience/', name: 'The Renegade Experience', line: 'More room, better service and a higher standard of comfort.' },
] as const;
export const EXPLORE_MORE = [
  { href: '/innovation/', name: 'Innovation on the Water', line: 'A planned onboard drone scouting system combines fishing knowledge with modern technology.', pic: 'drone' },
  { href: '/maxxn/', name: 'MAXXN, our sister brand', line: 'Fishing, surf and coastal lifestyle apparel. Built on Good Times.', pic: undefined },
] as const;

/**
 * Home, Version 51 (Dec 18; packet/13 items 3 and 6). Every string is Jimmy's, exact (verbatim.json): the MAXXN x
 * Renegade promotion that is coming (nothing can be entered or bought yet, and it says so) and "Redefining
 * Sportfishing in Southern California". `bold` is the part of the offer line he sets in bold.
 */
const V51 = verbatim['/'];
export const COLLAB = {
  kicker: V51.collabKicker,
  title: V51.collabTitle,
  offer: V51.collabOffer,
  bold: '$250 on MAXXN gear',
  rules: V51.collabRules,
  prize: V51.prize,
  cta: 'Explore MAXXN',
};
export const REDEFINING = { title: V51.redefiningTitle, parts: V51.redefining, tagline: V51.redefiningTagline };

/** /experience/: v23's page-head line. */
export const EXPERIENCE = { line: 'Limited loads. Personalized service. A higher standard of comfort.' };

/** Home: "Join the Renegade family." (v23 home 4). */
export const FAMILY = {
  title: 'Join the Renegade family.',
  statement: 'The ones who break from the ordinary: a pioneer, a leader, and an independent spirit that forges their own path. It’s not about rebellion, but about doing things differently, with purpose, faith and integrity.',
  line: 'Born from a lifelong dream and a deep passion for Southern California sportfishing. We believe in faith, hard work, integrity and treating every angler like family.',
};

/** /where-it-started/: every string is Jimmy's own, exact (verbatim.json). */
export const STARTED = { title: 'Generations of Sea Dwellers', ...verbatim['/where-it-started/'] };

export const RENEGADE = {
  title: 'The vessel',
  line: 'Rebuilt for comfort. Designed for performance.',
  about: 'Designed to provide a limited-load offshore fishing experience with room at the rail, thoughtful accommodations and modern onboard amenities.',
  renderings: 'These are the current supplied renderings; updated vessel photography will replace them after the remodel.',
  rows: [
    ['Modern galley', 'Comfortable seating, dark walnut counters, LED lighting and television.'],
    ['Sleeping accommodations', 'Fresh bedding, pillows, LED lighting and comfortable mattresses.'],
    ['Fishing deck', 'Limited loads leave more room for fishing and crew assistance.'],
    ['Onboard amenities', `Two restrooms, one shower, air conditioning and complimentary personal hygiene kits. ${WIFI}`],
  ] as [string, string][],
};

/** No boat picture here (v23 guide 05). Since Version 51 (Dec 18) the page carries Jimmy's drone picture. Range is potential only; every condition is kept. */
export const INNOVATION = {
  line: 'Combining traditional fishing knowledge with modern technology.',
  title: 'Advanced onboard scouting',
  parts: [
    'Our planned drone scouting system features a dedicated wheelhouse display and a rooftop landing area. Live aerial footage is designed to help our crew scout for kelp paddies, bird activity and other signs of offshore game fish.',
    'When a promising area is identified, its location can be marked for navigation before the drone returns to the vessel.',
  ],
  notice: 'Planned range of up to two miles when permitted. Operation is subject to weather, safety, visual-line-of-sight requirements and applicable regulations.',
};

export const GALLEY = {
  line: 'Top-shelf meals on the water.',
  title: 'Freshly prepared onboard',
  text: 'Enjoy breakfast, lunch, dinner, snacks and premium beverages from our onboard galley. Meal plans are available, and special dietary accommodations can be requested in advance.',
  rows: [
    ['Meal plans', 'Available for select trips.'],
    ['Premium beverages', 'Beer for anglers of legal drinking age.'],
    ['Comfortable seating', 'Air conditioning and a television in the galley.'],
    ['Dietary requests', 'Contact us in advance for special needs.'],
  ] as [string, string][],
  noticeTitle: 'Onboard menu coming soon.',
  notice: 'Final meals and pricing will be announced before launch.',
};

/** /crew/ (Version 51, Dec 18): Jimmy's own account and Captain Johnny's introduction are Jimmy's words, exact (verbatim.json). */
export const CREW = {
  line: 'The people behind the Renegade.',
  jimmy: { role: 'Owner', name: 'Jimmy Wilkie', parts: verbatim['/crew/'].jimmy },
  johnny: { role: 'Captain', name: 'Captain Johnny', text: verbatim['/crew/'].johnny },
  pending: ['Second Captain'],
  pendingLine: 'Crew introduction coming soon.',
  fred: { role: 'Chef', name: 'Fred Redick', text: 'With over a decade of experience as a sportfishing chef, Fred brings his passion for great food, fishing and hospitality aboard Renegade.' },
  jason: {
    role: 'Lead Deckhand & Deck Boss',
    name: 'Jason',
    text: 'Jason leads the deck crew aboard Renegade and has fished Southern California waters for more than 20 years. His friendly, professional approach and local knowledge help first-time anglers and seasoned regulars feel at home at the rail.',
  },
};

export const REPORTS = {
  line: 'Follow recent catches and reports from the Renegade.',
  title: 'Fishing reports coming soon',
  text: 'Once we launch, this page will feature actual trip dates, angler counts, catches by species and captain’s reports.',
};

export const CHARTER = {
  title: 'Your group. Your boat.',
  line: 'Book the entire Renegade exclusively for your group.',
  text: 'Perfect for fishing clubs, corporate outings, families and friends. Enjoy exclusive use of the vessel with a dedicated crew and onboard galley.',
  deposit: '50% deposit at booking. Remaining balance due 24 hours before departure.',
  rates: 'Full-vessel prices, not individual tickets.',
  note: 'Charter date availability is pending. Fuel surcharges may apply. Meal plans available separately.',
};

export const OPEN_PARTY = {
  line: 'Book individual tickets aboard the Renegade in San Diego.',
  fee: 'A fuel surcharge may apply based on current fuel prices. Dates and ticket availability are all subject to confirmation.',
  times: 'Departure and return times are announced before each trip, in Pacific time.',
};

export const CONTACT = {
  line: 'Renegade Sportfishing · San Diego, California',
  title: 'H&M Landing',
  parts: ['Departing from H&M Landing in San Diego, California.', `Parking is available at the landing. Please arrive at least ${ARRIVE_MINUTES} minutes before scheduled departure.`],
  pending: 'Phone, email and social media links will be added once confirmed.',
};

// ---- MAXXN ------------------------------------------------------------------------------------------------
// 17 tiles in v23's order and groups. No prices, no stock, no performance claims (v23 guide 08): names and
// pictures only. `w`/`h` are the supplied file's own size; the files are public/v23/mx-{id}-{width}.v1.*.
export interface Product { id: string; name: string; alt: string; w: number; h: number; view?: string }
export const MAXXN = {
  line: 'Fishing lifestyle apparel. Coast to Coast.',
  text: 'MAXXN is built for those who live for the water. Inspired by Southern California fishing, surf culture and the everyday life of the waterman, our apparel and gear are built tough and made for life on and off the water.',
  soon: 'Online shop coming soon.',
  hatName: 'Signature Flat-Bill Hat',
};
/** The hat's three approved black-background views (the gray ones are reference only and are not on the site). */
export const HAT: Product[] = [
  { id: 'hat-front', name: MAXXN.hatName, view: 'Front', alt: 'Black MAXXN hat with a Coast to Coast patch and braided rope', w: 1527, h: 1030 },
  { id: 'hat-side', name: MAXXN.hatName, view: 'Side', alt: 'Water droplets on the brim and palm trees along the mesh side panel', w: 1639, h: 960 },
  { id: 'hat-both', name: MAXXN.hatName, view: 'Front & back', alt: 'Water beading on the front and back of the hat with its black and gold snap closure', w: 1078, h: 1460 },
];
export const MAXXN_GROUPS: { title: string; items: Product[] }[] = [
  {
    title: 'On the Water',
    items: [
      { id: 'windbreaker', name: 'Coast to Coast Water-Resistant Windbreaker', alt: 'Front and back of the black MAXXN water-resistant windbreaker with a half zip and cream bird logo', w: 1536, h: 1024 },
      { id: 'socks', name: 'Coast to Coast Crew Socks', alt: 'Black MAXXN crew socks with cream and gold stripes, reinforced heel and arch support', w: 1312, h: 1199 },
    ],
  },
  {
    title: 'MAXXN Roll-Top Backpack',
    items: [
      { id: 'pack-front', name: 'Front', alt: 'Black MAXXN roll-top backpack with front bungee cords', w: 1206, h: 1172 },
      { id: 'pack-side', name: 'Side', alt: 'Side buckle and shoulder strap of the MAXXN backpack', w: 1206, h: 1192 },
      { id: 'pack-back', name: 'Back', alt: 'Padded back and Coast to Coast shoulder straps', w: 1206, h: 1180 },
    ],
  },
  {
    title: 'Graphic Tees',
    items: [
      { id: 'last-call', name: 'Last Call', alt: 'Black tee with two skeletons playing pool', w: 1206, h: 919 },
      { id: 'stealing-beer', name: 'Stealing Beer Since Always', alt: 'Black tee with an orange and cream pelican graphic', w: 1402, h: 1122 },
      { id: 'desert-to-deep-water', name: 'Desert to Deep Water', alt: 'Black tee with a waterside bar and fishing boat', w: 1206, h: 953 },
      { id: 'baja-dweller', name: 'Baja Dweller', alt: 'Black tee with a skeleton in a hammock between cacti', w: 1141, h: 1379 },
      { id: 'lay-days', name: 'Lay Days', alt: 'Cream tee with a vintage beach scene and fishing boat', w: 1206, h: 1430 },
      { id: 'watering-hole', name: 'Support Your Local Watering Hole', alt: 'Black tee with skeletons relaxing at a beach bar', w: 1206, h: 922 },
    ],
  },
  {
    title: 'The Original Collection',
    items: [
      { ...HAT[0], view: undefined },
      { id: 'gear-bag', name: 'MAXXN Gear Bag', alt: 'Black MAXXN duffel gear bag with a shoulder strap', w: 1206, h: 779 },
      { id: 'hoodie', name: 'MAXXN Hoodie', alt: 'Front and back of the black MAXXN hoodie with the cream and gold logo', w: 1536, h: 961 },
      { id: 'boys-are-back', name: 'The Boys Are Back in Town', alt: 'Black tee with a fishing boat at the dock under a low sun', w: 1022, h: 1536 },
      { id: 'coastal-tee', name: 'Coastal Graphic Tee', alt: 'Black tee with a pelican on a life-ring MAXXN Fishing Co. badge', w: 1024, h: 1536 },
      { id: 'sink-em', name: 'Sink ’Em & Drink ’Em', alt: 'Pale tee with a skeleton crew aboard a small fishing boat', w: 1202, h: 1536 },
    ],
  },
];
/** Widths encoded for a product (the rule in scripts/v23/make_v23.py: 400, 720, 1200 below its own width, then its own width, 1400 at most). */
export const productWidths = (p: Product) => [...[400, 720, 1200].filter((x) => x < p.w), Math.min(p.w, 1400)];
export const productSet = (p: Product, ext: 'avif' | 'webp') => productWidths(p).map((w) => `/v23/mx-${p.id}-${w}.v1.${ext} ${w}w`).join(', ');
export const productSrc = (p: Product, i = 1) => `/v23/mx-${p.id}-${productWidths(p)[Math.min(i, productWidths(p).length - 1)]}.v1.webp`;
export const productLargest = (p: Product) => `/v23/mx-${p.id}-${productWidths(p).at(-1)}.v1.webp`;
