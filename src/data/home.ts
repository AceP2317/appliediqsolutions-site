// Single source of truth for the home page copy. Since D29 that page is the
// PITCH — the small-business offer — not a welcome hub, and since D118 (2026-09-20)
// the pitch is three doors, so what lives here is the opener, the three doors and
// the tools band that now renders on /main-street/. The exports /approach/ and
// /faq/ read (process, comparison, fit, whoItsFor, faq) left with those pages
// on 2026-09-20 (D118); they are in git.
//
// Edit copy here, not in the section components. The live-tool sections read
// from ./demos.ts so tool names/taglines never drift.
//
// HONESTY NOTE: nothing in here is fabricated. Client logos, ratings, dollar
// figures, and testimonials are intentionally ABSENT — the live tools are the
// proof. The labeled slot below (namedDomains) is designed-for and stays empty
// until there is something real to put in it.
//
// TOOL COUNT: never hardcode it. It derives from demos.ts (as /llms.txt already
// does), so shipping a new demo can't leave a stale "7 live tools" behind.

import { demos, shelfCount } from './demos';
import { shelfBand } from './audits.js';
/* THE FAQ NAMES FIGURES NOW, AND NOT ONE OF THEM IS TYPED. `npm run gate`
   refuses a hand-typed published price anywhere under src/, and the reason it
   exists applies here more than anywhere else on the site: an FAQ is the page a
   reader trusts to be the plain version, so a figure here that disagrees with
   the page selling it is the worst place on the site for that to happen.

   REVISION ROUNDS AND THE HOURLY RATE ARE DELIBERATELY ABSENT. They live in
   src/lib/engagement-rates.js, which is the module of figures that are NEVER
   published, and the gate refuses any of them reaching page copy. A reader who
   needs them is reading a rate card attached to a quote, which is where they
   belong. */
import { money } from '../lib/format.js';


/* Length of the operations career, DERIVED — never written as a literal. Same
   rule as the tool count above and for the same reason: a hardcoded "14" is
   wrong from one particular morning onward and nothing anywhere would error.

   MOVED to src/lib/career.js on 2026-08-25, and the move is the point. This
   page derived the figure while scripts/gen-og.mjs held the WORDS "Fourteen
   years running operations." as a literal, under a comment telling whoever
   edits this file to change that one too. The two agreed, so nothing looked
   wrong — which is exactly how that class hides. See LEDGER L-196. The lib is
   plain .js so the Node card generator can import the same derivation.

   The start date, the sourcing, and why the divisor lags the calendar by two
   months all live in that file rather than being restated here. */

export type CapabilityIcon = 'puzzle' | 'scan-search' | 'radar' | 'activity';

export interface Capability {
  icon: CapabilityIcon;
  title: string;
  body: string;
  /** Slug (./demos.ts) of the live tool that demonstrates this problem-shape —
   *  renders an evidence link on the card. Omitted where no single tool proves
   *  it; never reach. */
  proofSlug?: string;
  /** One line: what this shape looks like inside a small local business. The
   *  spine of D29 — the catalog is organized by problem SHAPE, not company
   *  size, so a shop owner can see their own version of a tool built for a
   *  manufacturing floor. Written for every shape, including the three with no
   *  local demo yet: that is honest, because only one such demo exists. */
  atShop?: string;
  /** The same shape proven at industrial scale. A {href,label} rather than a
   *  slug because the target may be Confirmation Outlook, which is NOT a
   *  demos.ts row and never will be. Only needed where `proofSlug` already
   *  points at the LOCAL tool — elsewhere the proof link IS the at-scale one. */
  atScale?: { href: string; label: string };
}

/* THE OLD HOME OPENER, `opener`, left on 2026-11-30 (D150). The home page's claim and description now come
   from his signed wording in src/data/offer.js, and nothing read this block after the briefs moved there too. */

/* ── The most approachable demo — Review Autopilot (D25/D29, amended by D33) ──────────────────────────────
   Canonical home for this copy since the home page became the pitch. The same
   product is described on /main-street/ in New Bern framing; the two must not
   share a body verbatim (that is the cannibalization risk), but the AUTOPILOT
   RULE is required on every surface that describes it and is the deliberate
   exception — positives post automatically, negatives are always held. Never
   say the drafting is "trained"; the demo's replies are pre-written samples. */
export const leadOffer = {
  /* WHAT THIS BAND NOW CARRIES, rewritten 2026-08-25.

     It sold Review Autopilot, whose category closed in March 2026 when a
     platform shipped the whole thing free inside the tool the buyer already
     opens daily. Leaving it here meant the home page's one product band was
     selling something with no price, feature or trust position left in it.

     A SWAP, NEVER AN ADDITION. Home measures ~8,950px on a 390px phone and
     its own header records it growing back to 12,696px in July, so a new
     section was never available — this reuses the same component and the same
     shape, so the page stays flat while the band starts selling something
     that exists to be sold.

     THE EXPORT NAME STAYS `leadOffer`. Renaming it would touch four files for
     no behavior change, and this comment carries the meaning — the same
     reasoning the previous occupant left behind.

     The count is DERIVED (D22). Never write it here as a numeral. */
  eyebrow: 'Built already · open one now · no login',
  name: 'Tools that are already finished',
  tagline: 'Small, narrow, and running on rules that belong to you rather than to your trade.',
  body:
    'Each does a single job still being done on a legal pad — splitting a night’s tips, counting a back bar, working out what to reorder. No platform has taken any of them, because the rule inside each one is a decision that business made once and kept. Open any of them now on made-up numbers, then put your own in.',
  cta: { label: 'See the finished tools', href: '/tools/' },
  shot: '/shots/tip-out-sheet.webp',
  shotAlt:
    'The Tip Out Calculator — a night’s tips split across a bar’s own rules, with every figure showing the arithmetic beside it.',
  facts: [
    { v: String(shelfCount), k: 'Finished tools' },
    shelfBand.free,
    { v: 'None', k: 'Accounts or logins' },
    { v: 'Nothing', k: 'Leaves your browser' },
  ],

  /* ── THE ASK, added D113 ─────────────────────────────────────────────────
     "Save what is on this screen" has been on every shelf tool since D58 and
     NO PAGE HAS EVER ASKED ANYBODY TO USE IT. Meanwhile every proof surface on
     the site ended at "Start with a free conversation" — a phone call with a
     stranger, which is the highest-friction step here, placed at the moment of
     highest intent.

     This is the lower step, and it costs nothing to offer because the button
     already exists. It sits INSIDE this band rather than in one of its own, so
     the page gains a step without gaining a section. */
  ask: {
    title: 'And if the number looks wrong — send me the screen.',
    body:
      'Every tool has a Save what is on this screen button. It writes what you typed to a small file on your own machine, and it sends nothing anywhere. Email me that file and I will tell you what I would change, before either of us has talked about money.',
    emphasis: 'Save what is on this screen',
    cta: { label: 'How that works', href: '/work/' },
  },
};

/* ── The free check, set as a ledger (D113) ──────────────────────────────────
   Same words the band has always carried; what changed is the SHAPE. The rows
   below are the arithmetic the check actually runs, shown as the column it is.

   THE EXAMPLE IS LABELED AS AN EXAMPLE AND THE ANSWER IS NOT PRINTED, and both
   halves of that matter. The two inputs are the ones /check/ itself pre-fills,
   so a visitor who follows the button meets the same numbers. The final row
   deliberately carries NO figure: the whole contract of this tool is that every
   number it prints is the visitor's own input multiplied out, so a total sitting
   here would be a figure about nobody, which is the exact thing the tool exists
   to refuse. */
export const checkLedger = {
  caption: 'An example, using the two numbers the check starts with',
  rows: [
    { k: 'What you spend on stock in a normal month', v: '$8,000' },
    { k: 'Hours a week ordering, chasing and checking', v: '6' },
    { k: 'Hours a year, from those two numbers alone', v: '312' },
    { k: 'What the paperwork costs you a year', v: 'your figure, with its working' },
  ],
};


/* Sections died here, all for the same reason: the home page keeps growing back,
   and each one was saying something a neighboring section already said.

   The moat rows went 2026-07-13 (three tools with a full-width row each, which
   LiveTools then re-listed on the same page). LiveTools itself went with D29 —
   its "built at real scale, which is why yours will be good" claim is the same
   argument the problem-shape grid makes with evidence links, so the claim moved
   into `shapesHead.lede` and only its door to /work/ survived.

   Nine more section components went with D29's sweep, along with the exports
   only they consumed: `signalStrip` (Hero), `gaps` (Gap), `positioning`
   (Positioning), and `paths` + `pathsHead` (WaysIn, the old "two ways in"
   small-vs-established split the problem shapes replaced). Those components had
   been imported by zero pages for months. `process`, `comparison`, `fit`, and
   `whoItsFor` survived the same sweep — their components died but /approach
   still renders the data directly. */

/* ── Problem shapes — the spine of the catalog (D29) ──────────────────────────
   Organized by SHAPE, not company size. A one-person shop and a global
   manufacturer hit the same four problems; only the nouns change. This is what
   makes the supply-chain tools SELL the small-business offer instead of
   competing with it — and why a tool built for a shop transfers upward.
   Ordered lead-first: the shape with a live local proof goes first. */
export const capabilities: Capability[] = [
  {
    icon: 'radar',
    title: 'A stream of inbound, triaged',
    body: 'A daily flood of incoming things turned into a short list of what actually needs a decision today — with the rest already answered.',
    proofSlug: 'recall-sheet',
    atShop: 'Everybody past the interval you set, sorted by how far past — and nobody scored, ranked or guessed at.',
    atScale: { href: '/work/asn-update-radar/', label: 'ASN Update Radar' },
  },
  {
    icon: 'scan-search',
    title: 'Hidden-error & integrity triage',
    body: 'Surfacing the wrong data a clean-looking summary hides — before it costs you downstream.',
    proofSlug: 'bar-count-sheet',
    atShop: 'The month that balances on paper because two mistakes quietly canceled each other out.',
    atScale: { href: '/work/staging-triage-console/', label: 'Staging Triage Console' },
  },
  {
    /* SWAPPED 2026-08-25. This card was “volatility and drift detection”, a real
       capability with no small-business instance anywhere on the shelf — its proof
       was a factory tool and its shop line described a problem nothing here
       solves. Cover is the shape the most local trades actually share: a bar, a
       chandlery, a contractor’s van and a clinic’s supply cupboard all have it,
       and it has a perfect at-scale twin already live. */
    icon: 'activity',
    title: 'Cover, before you run out',
    body: 'How long what you have on hand actually lasts, against how long the next lot takes to arrive.',
    proofSlug: 'reorder-list',
    atShop: 'The thing you run out of on a Saturday because nobody was counting the days it had left.',
    atScale: { href: '/work/production-plan-churn/', label: 'Production Plan Churn' },
  },
  {
    icon: 'puzzle',
    title: 'The tool your system left out',
    body: 'The bespoke connective tissue between platforms that no vendor will ever build for you.',
    proofSlug: 'tip-out-sheet',
    atShop: 'The part of the job that lives in a spreadsheet, a text thread, and somebody’s memory.',
  },
];

// Honest capability areas (capabilities, NOT industry claims). Editable.
export const capabilityAreas: string[] = [
  'Internal tools & system integration',
  'End-to-end implementations',
  'Data & analytics tooling',
  'Workflow automation',
  'Operational reporting & dashboards',
  'Root-cause analysis & troubleshooting',
  'AI woven into an existing workflow',
];

// SLOT: named adjacent domains to claim, once confirmed. Stays empty until real.
export const namedDomains: string[] = [];

/* THE TESTIMONIAL SLOT LEFT WITH THE DOORWAY THAT RENDERED IT (D118, Phase 5).
   The honesty note above still governs: nothing here is fabricated, and a real
   consented quote gets a home when there is one, under the release in
   docs/engagement/agreements/. */
