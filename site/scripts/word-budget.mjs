// Word-budget check (packet/02-design-system.md §8). Counts visible words in built HTML and fails over the limits.
// Mark sections in markup:
//   data-budget="header|hero|family|explore|info|footer|title-band"          -> section total, limit below
//   data-budget="row|step|answer|info-row|info-answer"                -> per-element limit, each instance checked
//   data-fold                                                         -> counted toward the above-the-fold limit (home, 12)
//   data-budget-ignore                                                -> not counted (logo, menu button, live readout)
// Not counted: script, style, template, noscript, svg, head, [hidden], closed <details> bodies (summary still counts).
// Usage: node scripts/word-budget.mjs [distDir]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = process.argv[2] ?? 'dist';

// Dec 17 (Version 23; notes.md): Jimmy's approved pages and links came in. Header 8 -> 12 (five items and More),
// footer 25 -> 50 (the two link groups v23 asks for), title band 6 -> 9 (longer page names), home 160 -> 330
// (the launch special and "Join the Renegade family." with its statement), new home section `family` 130.
// The hero, 01 Trips, 02 The Renegade and 03/04 Trip Info keep their old limits.
// Dec 17, evening (Casey: "copy this site … It needs to be like this one just better"): the home page and the
// shell take Version 23's structure and its approved words. Header 12 -> 16 (v23's eight items and Book Now),
// hero 16 -> 40 and above the fold 12 -> 40 (v23's first screen: place, headline, the promise, two buttons),
// footer 50 -> 60 (v23's third group), title band 9 -> 20 (v23's page head carries one line under the title),
// new home section `explore` 80 (v23's five cards). Home's old 01 Trips, 02 The Renegade and 04 Trip Info are
// on /charters/, /renegade/ and /info/; their names stay here for any page that still marks one.
// Dec 18 (Version 51, packet/13): Jimmy's two new home sections, his words exact: `collab` 85 (the MAXXN x
// Renegade promotion with its sweepstakes line and the prize) and `redefining` 60; home 330 -> 400 with them (388 today).
const SECTION_MAX = { header: 16, hero: 40, trips: 70, renegade: 26, family: 130, explore: 80, collab: 85, redefining: 60, info: 16, footer: 60, 'title-band': 20 };
const ELEMENT_MAX = { row: 12, step: 20, answer: 35, 'info-row': 20, 'info-answer': 35 };
const PAGE_MAX = { '/': 400, '/404.html': 6 };
const FOLD_MAX = 40;

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const SKIP = new Set(['script', 'style', 'template', 'noscript', 'svg', 'head']);

function* htmlFiles(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (name.endsWith('.html')) yield p;
  }
}

const decode = (s) =>
  s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d));
const words = (s) => decode(s).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

function analyze(html) {
  const sections = {}; // name -> total
  const elements = []; // {name, count}
  let total = 0;
  let fold = 0;
  const stack = []; // {tag, skip, budgets:[idx], fold, closedDetails}
  const open = []; // element budget counters: {name, count}
  const tokens = html.replace(/<!--[\s\S]*?-->/g, '').split(/(<[^>]+>)/);
  const attr = (tag, name) => {
    const m = new RegExp(`\\s${name}(?:\\s*=\\s*("([^"]*)"|'([^']*)'|[^\\s>]+))?(?=[\\s/>])`, 'i').exec(tag);
    return m ? (m[2] ?? m[3] ?? m[1] ?? '') : null;
  };
  let closedDepth = 0, skipDepth = 0, foldDepth = 0, summaryDepth = 0;
  for (const tok of tokens) {
    if (!tok) continue;
    if (tok[0] === '<') {
      if (tok.startsWith('<!')) continue;
      const closing = tok[1] === '/';
      const tag = (/^<\/?([a-zA-Z][\w-]*)/.exec(tok) ?? [])[1]?.toLowerCase();
      if (!tag) continue;
      if (closing) {
        for (let i = stack.length - 1; i >= 0; i--) {
          if (stack[i].tag === tag) {
            const rest = stack.splice(i);
            for (const f of rest) {
              if (f.skip) skipDepth--;
              if (f.fold) foldDepth--;
              if (f.closed) closedDepth--;
              if (f.summary) summaryDepth--;
              if (f.counter) open.splice(open.indexOf(f.counter), 1);
            }
            break;
          }
        }
        continue;
      }
      if (VOID.has(tag) || tok.endsWith('/>')) continue;
      const frame = { tag };
      const budget = attr(tok, 'data-budget');
      if (SKIP.has(tag) || attr(tok, 'hidden') !== null || attr(tok, 'data-budget-ignore') !== null) { frame.skip = true; skipDepth++; }
      if (attr(tok, 'data-fold') !== null) { frame.fold = true; foldDepth++; }
      if (tag === 'details' && attr(tok, 'open') === null) { frame.closed = true; closedDepth++; }
      if (tag === 'summary') { frame.summary = true; summaryDepth++; }
      if (budget) {
        if (SECTION_MAX[budget] !== undefined) { frame.counter = { name: budget, count: 0, section: true }; }
        else if (ELEMENT_MAX[budget] !== undefined) { frame.counter = { name: budget, count: 0 }; elements.push(frame.counter); }
        else frame.unknown = budget;
        if (frame.counter) open.push(frame.counter);
        if (frame.counter?.section) { (sections[budget] ??= []).push(frame.counter); }
      }
      stack.push(frame);
      continue;
    }
    const n = words(tok);
    if (!n || skipDepth) continue;
    // closed <details>: only the <summary> counts toward visible words, but element budgets see everything
    const visible = !closedDepth || summaryDepth;
    for (const c of open) if (!c.section || visible) c.count += n;
    if (visible) {
      total += n;
      if (foldDepth) fold += n;
    }
  }
  return { total, fold, sections, elements };
}

let failed = false;
const fail = (msg) => { console.error(`FAIL ${msg}`); failed = true; };
let pages = 0;

for (const file of htmlFiles(dist)) {
  const rel = '/' + relative(dist, file).split(sep).join('/');
  const route = rel === '/index.html' ? '/' : rel;
  const r = analyze(readFileSync(file, 'utf8'));
  pages++;
  const notes = [`${r.total} words`];
  const pageMax = PAGE_MAX[route];
  // The 404's 6 words are its own copy: the header and the footer line have their own budgets above.
  const own = r.total - ['header', 'footer'].reduce((a, n) => a + (r.sections[n] ?? []).reduce((b, c) => b + c.count, 0), 0);
  if (route === '/404.html') notes.push(`${own} own words`);
  if (pageMax !== undefined && (route === '/404.html' ? own : r.total) > pageMax) fail(`${route}: ${route === '/404.html' ? own : r.total} words, limit ${pageMax}`);
  if (route === '/' && r.fold > FOLD_MAX) fail(`${route}: ${r.fold} words above the fold, limit ${FOLD_MAX}`);
  if (route === '/') notes.push(`${r.fold} above fold`);
  for (const [name, list] of Object.entries(r.sections)) {
    const sum = list.reduce((a, c) => a + c.count, 0);
    notes.push(`${name} ${sum}`);
    if (sum > SECTION_MAX[name]) fail(`${route}: section "${name}" has ${sum} words, limit ${SECTION_MAX[name]}`);
  }
  for (const e of r.elements) {
    if (e.count > ELEMENT_MAX[e.name]) fail(`${route}: a "${e.name}" element has ${e.count} words, limit ${ELEMENT_MAX[e.name]}`);
  }
  console.log(`ok   ${route}  ${notes.join(', ')}`);
}

if (!pages) fail(`no HTML files found in ${dist} (run "npm run build" first)`);
process.exit(failed ? 1 : 0);
