// Copy check (packet/02-design-system.md §9 and §7; CLAUDE.md "banned-word check"). Fails when built HTML carries a
// banned term or an "Avoid" term from the glossary. Checks what a visitor reads: visible text, plus the title, the
// meta description and social-card text, and the alt, aria-label and title attributes. Lab pages are skipped.
//
// Rules are regular expressions over the decoded text. Two kinds are looser than the words themselves:
//   - "experience" is flagged only where it reads as a verb (to / you / we experience, experience the …).
//   - Instead-of names ("The Boat", "The Ship") are matched case-sensitively, so "the boat" in a sentence passes.
// VERBATIM (Dec 17, Version 23): Jimmy's own first-person words and the tribute to Uncle Burnt stay exactly as he
// wrote them. They are listed per page in src/data/verbatim.json. For each such page this check (1) FAILS if any
// of those strings is not in the built page word for word, and (2) leaves them out of the banned-word rules, so a
// rule can never force an edit to them. Nothing else is exempt.
const VERBATIM = Object.fromEntries(
  Object.entries(JSON.parse(readFileSync(new URL('../src/data/verbatim.json', import.meta.url), 'utf8')))
    .filter(([k]) => k.startsWith('/'))
    .map(([page, v]) => [page, Object.values(v).flat()]),
);
const squash = (t) => t.replace(/\s+/g, ' ');

// Known hits that are waiting on a copy decision are listed in KNOWN below, with a count per page. A new hit, or
// one more than the count, fails the check. Remove an entry once its copy is fixed; the check says when one is stale.
//
// Usage: node scripts/copy-check.mjs [distDir]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = process.argv[2] ?? 'dist';

// Each rule: id, the regex, and the 02 §9 source it comes from.
const RULES = [
  // Banned (task list and 02 §9 "Trip Info voice")
  { id: 'em-dash', re: /—/g, src: 'no em dashes (02 §9)' },
  { id: 'whether-youre', re: /whether you['’]re/gi, src: '"whether you\'re" (02 §9)' },
  { id: 'embark', re: /\bembark/gi, src: '"embark" (02 §9)' },
  { id: 'ensure', re: /\bensures?\b/gi, src: '"ensure" (02 §9)' },
  { id: 'seamless', re: /\bseamless/gi, src: '"seamless" (02 §9)' },
  { id: 'adventure-awaits', re: /\badventure awaits\b/gi, src: '"adventure awaits" (02 §9)' },
  { id: 'unforgettable', re: /\bunforgettable\b/gi, src: '"unforgettable" (02 §9)' },
  // "Avoid everywhere" (02 §9)
  { id: 'ship', re: /\bships?\b/gi, src: 'Avoid: ship' },
  // "cruise" as a trip ("a harbor cruise", "cruising") is avoided; as the speed spec beside its knots it is the
  // standard term and stays: "11 kn Cruise", "Cruise 11 kn", "11 knot cruise" (Fable, Dec 14, 2026; O78).
  { id: 'cruise', re: /\bcruis(?:es|ed|ing)\b|(?<!\b(?:kn|knots?)\s{1,40})\bcruise\b(?!\s{1,40}\d+(?:\.\d+)?\s*(?:kn|knots?)\b)/gi, src: 'Avoid: cruise (except the speed spec beside its knots)' },
  { id: 'yacht', re: /\byachts?\b/gi, src: 'Avoid: yacht' },
  { id: 'stateroom', re: /\bstaterooms?\b/gi, src: 'Avoid: staterooms' },
  { id: 'guest', re: /\bguests?\b/gi, src: 'Avoid: guests' },
  { id: 'tour', re: /\btours?\b/gi, src: 'Avoid: tour' },
  { id: 'excursion', re: /\bexcursions?\b/gi, src: 'Avoid: excursion' },
  { id: 'specs-link', re: /\bSpecs\b/g, src: 'Avoid: Specs (as a link)' },
  {
    id: 'experience-verb',
    re: /\b(?:to|you|we|they|I|will|can|must|and|or|just|not)\s+experience[sd]?\b/gi,
    src: 'Avoid: "experience" as a verb',
  },
  // "Experience the …" as a command. The article is matched in lower case only: in the menu the label "The
  // Experience" is followed by the next label, "The Boat" (Dec 17, evening), which is two names, not a sentence.
  { id: 'experience-verb', re: /\b[Ee]xperience\s+(?:the|a|an|our|your|this|that)\b/g, src: 'Avoid: "experience" as a verb' },
  // Instead-of terms from the 02 §9 table (names are case-sensitive; the rest are not)
  // Dec 17, evening: "The Boat" left this rule. Casey asked for Version 23's menu by name ("The Experience, The Boat,
  // Open Party, …"), so it is the menu's label for /renegade/; the page itself is still titled "The Renegade".
  { id: 'the-boat-name', re: /\b(?:Our Boat|The Ship|The Vessel)\b/g, src: 'Instead of Our Boat / The Ship / The Vessel' },
  { id: 'reserve', re: /\breserve\b/gi, src: 'Instead of Reserve (Book Online, Book a Trip, Book)' },
  { id: 'get-tickets', re: /\bget tickets\b/gi, src: 'Instead of Get tickets' },
  { id: 'join-waitlist', re: /\bjoin waitlist\b/gi, src: 'Instead of Join waitlist (Join Wait List)' },
  { id: 'notify-me', re: /\bnotify me\b/gi, src: 'Instead of Notify me' },
  { id: 'rent-the-boat', re: /\brent the boat\b/gi, src: 'Instead of Rent the boat' },
  { id: 'passengers', re: /\bpassengers?\b/gi, src: 'Instead of Passengers (Anglers)' },
  { id: 'pax', re: /\bpax\b/gi, src: 'Instead of Pax (Anglers)' },
  { id: 'kitchen-dining', re: /\b(?:kitchen|dining|food service)\b/gi, src: 'Instead of Kitchen / Dining / Food service (Galley)' },
  { id: 'beds', re: /\bbeds?\b/gi, src: 'Instead of Beds (Bunks)' },
  { id: 'live-well', re: /\blive well\b/gi, src: 'Instead of Live well (Bait tank)' },
  { id: 'cooler', re: /\bcoolers?\b/gi, src: 'Instead of Cooler (Fish hold)' },
  { id: 'all-dates-see-trips', re: /\b(?:all dates|see trips)\b/gi, src: 'Instead of All dates / See trips (Full Schedule)' },
  { id: 'fish-you-see', re: /\bfish you['’]ll see\b/gi, src: "Instead of Fish you'll see (Targets)" },
  { id: 'mexican-license', re: /\bmexican fishing license\b/gi, src: 'Instead of Mexican fishing license (Mexican Fishing Permit)' },
  { id: 'fish-cleaning', re: /\bfish cleaning\b/gi, src: 'Instead of Fish cleaning service (Fish Processing)' },
  { id: 'trip-type-names', re: /\b(?:morning trip|group trip|shared trip|three quarter day)\b/gi, src: 'Instead of Morning trip / Group trip / Shared trip / Three Quarter Day' },
];

// Known hits waiting on a copy decision: { page: '/renegade/', id: 'ship', count: 1, note: 'why' }. Page is the URL
// path; count is the most allowed. Empty today: "Cruise" was decided Dec 14, 2026 (kept as the spec term, see the rule).
const KNOWN = [];

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', hellip: '…' };
const decode = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);

const SOCIAL = /^(description|og:title|og:description|og:image:alt|og:site_name|twitter:title|twitter:description|twitter:image:alt)$/i;

// Returns the copy strings a visitor can read in one HTML document.
function copyStrings(html) {
  const out = [];
  for (const [, tag] of html.matchAll(/<meta\b([^>]*)>/gi)) {
    const key = /\b(?:name|property)="([^"]*)"/i.exec(tag)?.[1] ?? '';
    const content = /\bcontent="([^"]*)"/i.exec(tag)?.[1];
    if (content && SOCIAL.test(key)) out.push(decode(content));
  }
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  if (title) out.push(decode(title));
  for (const [, , value] of html.matchAll(/\s(alt|aria-label|title)="([^"]*)"/gi)) out.push(decode(value));
  const body = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|template|svg|head)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  out.push(decode(body));
  return out;
}

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith('.html')) yield p;
  }
}

const hits = []; // { page, file, id, snippet }
const pagesSeen = new Set();
for (const file of htmlFiles(dist)) {
  const rel = relative(dist, file).split(sep).join('/');
  if (rel.startsWith('lab/')) continue;
  const page = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? '/' + rel.slice(0, -'index.html'.length) : '/' + rel;
  pagesSeen.add(page);
  // Unique strings only: the same sentence in the meta description and og:description counts once.
  let text = [...new Set(copyStrings(readFileSync(file, 'utf8')))].join('\n');
  if (VERBATIM[page]) {
    text = squash(text);
    for (const exact of VERBATIM[page]) {
      if (!text.includes(exact)) hits.push({ page, file: rel, id: 'verbatim-missing', src: 'src/data/verbatim.json', match: exact.slice(0, 40) + '…', snippet: 'Jimmy\'s exact words are missing or altered on this page' });
      text = text.split(exact).join(' ');
    }
  }
  for (const rule of RULES) {
    for (const m of text.matchAll(rule.re)) {
      const at = m.index ?? 0;
      const snippet = text.slice(Math.max(0, at - 30), at + m[0].length + 30).replace(/\s+/g, ' ').trim();
      hits.push({ page, file: rel, id: rule.id, src: rule.src, match: m[0], snippet });
    }
  }
}

const countFor = (page, id) => hits.filter((h) => h.page === page && h.id === id).length;
const stale = [];
const unknownHits = []; // every hit of a page and rule whose count is over its KNOWN allowance
const knownHits = [];   // hits of a page and rule within its allowance
for (const k of new Set(hits.map((h) => `${h.page}|${h.id}`))) {
  const [page, id] = k.split('|');
  const group = hits.filter((h) => h.page === page && h.id === id);
  const allowed = KNOWN.find((e) => e.page === page && e.id === id)?.count ?? 0;
  (group.length > allowed ? unknownHits : knownHits).push(...group);
}
for (const e of KNOWN) {
  const n = countFor(e.page, e.id);
  if (n < e.count) stale.push({ ...e, n });
}

const report = (label, list) => {
  console.log(`${label} (${list.length})`);
  for (const h of list) console.log(`  ${h.page.padEnd(14)} [${h.id}] "${h.match}"  ...${h.snippet}...`);
};

if (knownHits.length) report('Known copy hits, allowed (see KNOWN in scripts/copy-check.mjs)', knownHits);
if (unknownHits.length) report('FAILED: banned or avoid terms in built copy', unknownHits);
for (const s of stale) console.log(`note: KNOWN entry for ${s.page} [${s.id}] allows ${s.count}, found ${s.n}; lower or remove it.`);

console.log(`copy check: ${pagesSeen.size} page(s), ${hits.length} hit(s), ${unknownHits.length} not allowed`);
if (unknownHits.length) process.exit(1);
