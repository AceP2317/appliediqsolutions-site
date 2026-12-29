/* ============================================================================
   THE PUBLISHED NUMBERS — as numbers.

   THIS FILE COUNTED ITSELF FOUR TIMES AND WAS WRONG THREE OF THEM. It said "the
   one published number" until 2026-09-03, said "two" later the same day, said
   "there are now FOUR PRODUCTS" until 2026-09-12, and on that date the count was
   removed rather than corrected again. Every product that shipped after a count
   was typed made that count wrong the same day, and nothing read it. READ THE
   `export const` LIST BELOW — it is the only honest answer to how many there are,
   and it cannot go stale.

   WHAT KEEPS D5 INTACT IS NOT THE COUNT. It is that each figure prices a
   DIFFERENT PRODUCT rather than a tier of the same one. A menu is several prices
   for ONE thing, which is what pricingNotes in src/data/services.ts explains this
   site does not do. One price each, per product, is not that.

   THE TEST FOR A FOURTH IS UNCHANGED AND IT IS THE ONLY THING HOLDING THE LINE.
   It is only allowed for a product a visitor could buy without buying any of
   these, and if that test ever stops being applied this file is back to being a
   rate sheet. The website floor was admitted against it deliberately: a business
   can buy a site without buying a shelf tool or an assessment.

   THE FOURTH WAS ADMITTED ON 2026-09-10 AND THE TEST WAS RUN RATHER THAN
   ASSUMED. A company buying monthly advisory buys none of the other three: no
   shelf tool is fitted, no site is built, no assessment is required first. The
   buyer is not even the same person — the other three are sold to a local owner
   who wants something built, and this is sold to a manufacturer that wants a
   decision made. It passes.

   WHAT IT IS NOT, AND THE DISTINCTION IS LOAD-BEARING. It is not a fifth rung on
   the ladder in src/data/services.ts. Those four rungs are ongoing arrangements
   for a client who already has a build, priced by quote; this is an arrangement
   for a company with no build at all. Putting it on the ladder would have made
   it a tier of an existing thing, which is exactly what the test refuses, and it
   would have handed a two-person shop a fifth row to scroll past — the same
   defect that removed rungs 5 and 6 on 2026-08-24.

   IT IS ALSO NOT UPKEEP. UPKEEP_MONTHLY_USD is support for software already
   delivered and is bought only by a client who has some; advisory builds nothing
   and its buyer has nothing of ours. Advisory left with D118, so the two no longer
   sit one import apart.

   WHY THE WEBSITE FLOOR MOVED HERE FROM src/lib/engagement-rates.js. That module
   holds figures that reach exactly one audience, somebody holding a signed scope
   document, and a gate refuses every one of them in page copy. The split those
   two modules enforce is published against never-published, so a number changing
   status changes file. Exempting it in place would have left a published figure
   and an unpublished one in the same import, one edit away from a page rendering
   the wrong one — which is the exact hazard that module's own header names.

   D5-amended publishes the floor a build starts at. Before this module it
   existed in two shapes in two files — a
   formatted STRING in src/data/services.ts and a bare NUMBER in
   src/components/CostCheck.jsx, which computes the payback period against it.
   Two shapes meant the page could quote one figure while the arithmetic under
   it used another, and nothing would have reported that.

   This is plain ESM JavaScript, not TypeScript, on purpose. A .mjs gate script
   can import a .js module natively on Node 22.12; it cannot import a .ts module
   without a loader flag. Keeping the shared primitives importable by the gates
   is what stops a third copy appearing inside a check.

   NOT imported by scripts/verify-check.mjs, and that is deliberate. That file
   states its own rule at :23-25 — it duplicates the arithmetic rather than
   importing it, because a test that imports the thing it tests agrees with its
   bugs. Its hand-typed copy of FLOOR_USD SHOULD break when this number moves.
   That failure is the alarm telling a human to re-verify the payback copy.

   ── D126, 2026-09-27: THE LOCAL FIGURES CAME DOWN, ON PURPOSE AND TOGETHER ──
   The practice is a side business worked in the evenings (D124), and the
   operator set the local prices to what the one founding client already pays
   after launch, with a build price chosen rather than copied because that
   client's build is free. FLOOR_USD, WEBSITE_USD, the assessment and upkeep all
   moved on the same day and each block below says why its own number did. The
   ladder they make is the argument: a second tool fitted into a site built here
   (engagement-rates.js), then a tool on its own, then a whole site, each step up
   being more work. Nothing on the factory side moved.
   ============================================================================ */

/** The published floor for one tool fitted to a business, in whole US dollars. A
 *  floor, never a quote.
 *
 *  MOVED 2500 -> 1300 ON 2026-09-27 (D126), AND WEBSITE_USD IS WHY. The standard
 *  website dropped to 2500 and includes one fitted tool, so a tool on its own at
 *  the same figure would have cost exactly what a whole site with that tool built
 *  in costs. The operator set 1300, which sits between a second tool fitted into a
 *  site already built here (800 later in year one) and a whole site.
 *
 *  hourly-ok: A FLOOR HAS NO HOURS TO DIVIDE BY, and that is the difference between
 *  this number and every other one in this file. It says "you are in the right
 *  place" and settles nothing else, so the hourly test is applied to the QUOTE that
 *  follows it, job by job, where the hours are actually known. Dividing 1300 by an
 *  invented average would produce a figure that looks like the test having been run
 *  and would be the thing this file refuses everywhere else. A fitting has never
 *  been timed end to end; the first one timed is the first number this can be
 *  checked against. */
export const FLOOR_USD = 1300;

/** The qualifier travels with the figure so no surface can show one without the
    other — D5-amended states that requirement, and keeping them in one module
    is what enforces it rather than remembering it. */
export const FLOOR_QUALIFIER =
  'That is a floor, not a quote. What yours costs is agreed before any work begins.';

/* FLOORS_QUALIFIER, "Both are floors rather than quotes", was the promise for the build floor and the factory
   floor printed in one sentence on /contact/. D150 retired the factory floor on 2026-11-30, so one floor is
   left and FLOOR_QUALIFIER above is its only promise. */

/* ── THE AUDITS (D155, 2026-12-25) ──────────────────────────────────────────
   WHAT THE SITE SELLS. Two sizes of business audit, the small one also done in
   person, one small AI audit, and the lab's three jobs as the full AI audits.
   Each figure is a WHOLE PRICE and none is a floor. FLOOR_USD above is left over from the fitted tools, which are no longer
   for sale: the paperwork reads it and no page may paint it.

   THE FOURTH-PRODUCT TEST NO LONGER HOLDS THIS LIST, AND D155 REPLACED IT. The
   two business audits are two sizes of one thing, which is the menu the header
   above refuses. He chose that ladder knowing it, because the small one is how a
   stranger finds out whether to buy the full one, and its fee comes off the full
   price. A third size is still refused. */

import { QUOTE_VALID_DAYS } from './house-terms.js';
import { money } from './format.js';
import { countWord } from './count-words.js';

/** What each audit is called. The qualifiers below and every page read these, so a
 *  name is typed once. */
export const AUDIT_NAMES = Object.freeze({ small: 'One-session audit', full: 'Full business audit', ai: 'AI tool audit' });
const inText = (name) => name[0].toLowerCase() + name.slice(1);

/** How long the small audit's session runs, as a noun phrase. The page and the
 *  agreement once stated two lengths for one product, so check-paperwork.mjs reads
 *  this and refuses an agreement stating a different one (LEDGER L-365). */
export const SMALL_AUDIT_LENGTH = 'ninety minutes';

/** The other two lengths a page and an agreement both state, held here for the same
 *  reason, and the business days inside which the small audit's list is sent. */
export const VISIT_LENGTH = 'half day';
export const FULL_AUDIT_LENGTH = 'two to three weeks';
export const AUDIT_LIST_DAYS = 10;

/** The small business audit on video, the whole price, in whole US dollars.
 *
 *  THE HOURLY TEST. Ninety minutes live plus reading the notes and writing the list
 *  is about four hours, so 500 is about $125 an hour against a HOURLY_USD of 150.
 *  It was the AI Fit Assessment's price from 2026-09-27 (D126), and he kept it on
 *  2026-12-25 ("Keep $500") over a lower first price. */
export const SMALL_AUDIT_USD = 500;

/** What comes off the full audit when a small one came first. The whole fee, so
 *  starting small costs a buyer nothing if they go on.
 *
 *  hourly-ok: nothing is SOLD at this figure. The test that matters is what it
 *  leaves behind: 2,000 for the full audit's 20 hours is $100 an hour, above
 *  PRICE_REVIEW_HOURLY_USD (75) in engagement-rates.js. */
export const AUDIT_CREDIT_USD = 500;

export const SMALL_AUDIT_QUALIFIER =
  `That is the whole price, paid before the session. All of it comes off a ${inText(AUDIT_NAMES.full)} booked within ${QUOTE_VALID_DAYS} days.`;

/** The most people a full audit covers at its flat price. Past this the interviews
 *  alone outgrow the hours the price was argued from. */
export const FULL_AUDIT_TEAM_MAX = 10;

/** The full business audit, the whole price, in whole US dollars.
 *
 *  THE HOURLY TEST. About 20 hours at a team of five, so about $125 an hour: 1.5
 *  with the owner, 5 with the people doing the work, 5 watching the work and
 *  putting numbers on each stage, 7 writing the report and the 90-day plan, and
 *  1.5 for the first call and the read-through. A team of ten adds about five
 *  hours of talking, which leaves $100 an hour. Both sit under a HOURLY_USD of 150,
 *  and both clear the 75 this price is reviewed against. Nothing has been sold or timed at
 *  this figure, which D155 records as an accepted risk. TIME THE FIRST ONE.
 *
 *  It shares its digits with WEBSITE_USD below, which is retired from the site, so
 *  the figures table in scripts/lib/published-figures.mjs tells them apart by the
 *  words around them. */
export const FULL_AUDIT_USD = 2500;

export const FULL_AUDIT_QUALIFIER =
  `That is the whole price for a team of up to ${countWord(FULL_AUDIT_TEAM_MAX)}, agreed before it starts. The ${money(AUDIT_CREDIT_USD)} from a ${inText(AUDIT_NAMES.small)} in the last ${QUOTE_VALID_DAYS} days comes off it.`;

/* ── WHAT A WEBSITE BUILD STARTS AT ────────────────────────────────────────
   A SECOND FLOOR, AND IT STAYS ABOVE THE FIRST. FLOOR_USD is the smallest thing
   sold, one shelf tool fitted to a business, and its job is telling a reader
   whether they are in the same world before anything is scoped. A website build
   is that fitting PLUS the pages, sender records so their mail is not junked, a
   search listing, two policy pages, a payment link and a handover with the
   access test actually run. So this figure must always sit above FLOOR_USD, and
   D126 moved FLOOR_USD down rather than let the two meet.

   D126, 2026-09-27: 4500 -> 2500, AND THE BUILD GOT SMALLER WITH IT. The standard
   build is now the founding client's size: three pages and one round of changes
   (PAGE_CEILING and REVISION_ROUNDS in engagement-rates.js), due 30 days after
   kickoff, with the same seven inclusions. The operator chose the figure over
   3000 and 3500, knowing the arithmetic below, because the practice is a side
   business and the first buyers are neighbors. A fourth and fifth page cost
   EXTRA_PAGE_YEAR_ONE_USD each in the first year, which is how a bigger site is
   bought without a second tier here.

   THE HOURLY TEST. HOURLY_USD (150) is a deterrent set above what fixed-price
   work earns, so that asking by the hour never beats agreeing a scope. A
   three-page build is about 25 hours on an estimate nobody has timed — the old
   35 hours for five pages, less two pages at three to four hours each and one
   round. 2500 over 25 is about $100 an hour, under the deterrent, so the fence
   holds with room. The line below which this figure is re-priced is
   PRICE_REVIEW_HOURLY_USD in engagement-rates.js: $75 an hour, which is 33 hours.

   THE ESTIMATE HAS NO MEASUREMENT BEHIND IT AND PUBLISHING IT DOES NOT CHANGE
   THAT. TIME THE NEXT BUILD -- kickoff to acceptance, including the waiting --
   and record it in the rate card's "Checking the price is right". It is
   published as a floor because a floor survives being an underestimate and a
   quote does not. */

/** The published floor for a website build, in whole US dollars. */
export const WEBSITE_USD = 2500;

/** Carries what the figure buys, because the scope IS the argument for the
    number. A floor with no referent is the defect this constant exists to fix,
    so this qualifier does more work than the other two: it names the six things
    rather than only saying the figure can move. */
export const WEBSITE_QUALIFIER =
  'That is a floor for the whole thing — the pages, working email that does not land in junk, your search listing, the two policy pages the law now requires, and one tool of your own built in. What yours costs is agreed before any work begins.';


/* ── ADVISORY AND VISIBILITY LEFT THIS FILE ON 2026-09-20 (D118) ────────────
   Monthly advisory ($4,000 a month, three-month minimum, published 2026-09-10)
   and the monthly visibility reading ($300 a month, published 2026-09-11) were
   cut with the three-door decision, with their pages, their gate counters and
   advisory's own agreement. Both arguments are in git under this file's
   history; neither was ever sold to anyone. */

/* ── WHAT KEEPING IT RUNNING COSTS ─────────────────────────────────────────
   MOVED HERE FROM src/lib/engagement-rates.js ON 2026-09-11, because the operator
   decided to publish the fee. It changed file rather than gaining an exemption
   there, which is the route WEBSITE_BUILD_START_USD took on 2026-09-03 and the
   route that file's own header requires: an exempted constant sitting among the
   figures that must never reach a page is one edit away from a page rendering the
   wrong one.

   THIS IS NOT A SIXTH PRODUCT AND THE FOURTH-PRODUCT TEST IS NOT RUN ON IT.
   Upkeep is the thing that follows a build, bought only by somebody who already
   has one, and a figure becoming PUBLISHED is a different event from a product
   being ADMITTED. Nothing about the catalog changed; what changed is that a price
   a client used to learn from a quote is now on a page.

   THE COLLISION MOVED WITH THE FEE ON 2026-09-27 (D126) AND DID NOT GO AWAY.
   Until then upkeep was 400 and shared its value with EXTRA_PAGE_USD, a rate a
   prospect may not read. It is now 150 and shares its value with HOURLY_USD,
   which a prospect may not read either. So the client-facing comparison sheet
   still cannot print the upkeep figure: scripts/make-compare-pdf.mjs keeps the
   hourly rate on its leak list, and no string-level guard can separate a
   published $150 from an unpublished one. The operator's call from 2026-09-11
   stands: leave that sheet without the figure rather than narrow a guard on his
   hourly rate or move a real price to suit a checker. Every page that shows the
   fee interpolates it, which is the only form the scanner in check-dist.mjs
   accepts. */

/** Monthly upkeep, in whole US dollars — the light monthly touch already promised
 *  on /websites/ and /main-street/: small fixes and changes as they come up.
 *
 *  D126, 2026-09-27: 400 -> 150, THE FOUNDING CLIENT'S FIGURE MADE EVERYONE'S. It
 *  was 150 once before, until 2026-09-10, and went to 400 on a market argument: ten
 *  to twenty per cent of project value a month, and owners in public calling $379
 *  fair. That argument is still true of the market and is not what sets this now.
 *  The practice is a side business (D124), the buyers are neighbors, and the
 *  operator made what the founding client pays after launch the standard. At 150
 *  against a 2500 build this is six per cent a month, below the market band on
 *  purpose.
 *
 *  THE HOURLY TEST, AND WHY THE MINUTES MOVED WITH IT. HOURLY_USD is also 150, so a
 *  full hour included would make the retainer cost exactly what calling by the hour
 *  costs, and a retainer with no band between the two is not a product: neither
 *  side has a reason to prefer it. At 45 minutes the worst case is $200 an hour for
 *  the practice against $112.50 of work bought by the hour, so the client pays about
 *  $37 a month for not having to ask. That is the same fix the founding figure got
 *  on 2026-09-12, moved by the minutes rather than the fee.
 *
 *  THE CAP IS HALF THE PRODUCT, and at a lower fee it matters more rather than less.
 *
 *  It is a SERVICE SUBSCRIPTION and never a license. Cancel it and everything keeps
 *  running unchanged in the client's own accounts — see docs/ownership-delivery.md
 *  section 8, which is what keeps "no subscription, no lock-in" true on the public
 *  pages alongside recurring revenue. */
export const UPKEEP_MONTHLY_USD = 150;

/** Minutes of changes included in a month of upkeep, before MIN_BILLING_MINUTES
 *  and HOURLY_USD in engagement-rates.js take over.
 *
 *  IT EXISTS BECAUSE THE WORDS ALONE HAVE NO EDGE. "Small fixes and changes as they
 *  arise" is four documents' wording for something with no stated limit, and every
 *  individual request under it is reasonable — which is exactly how an open retainer
 *  is built, one yes at a time. The bound has to be a number, because a judgment
 *  call made monthly is a negotiation held monthly.
 *
 *  FORTY-FIVE SINCE D126, and the block above says why it is not sixty: at the same
 *  150 as the hourly rate, sixty minutes leaves no band and no product.
 *
 *  IT DOES NOT ROLL FORWARD. An unused month that banks is a liability growing
 *  quietly against a fixed number of evening hours, and the first client to spend
 *  half a year of banked minutes at once would discover the practice cannot serve
 *  them.
 *
 *  IT TRAVELS WITH THE FIGURE EVERYWHERE, and that is not a style rule. A published
 *  monthly fee with no stated limit beside it is where an unbounded expectation gets
 *  set. */
export const UPKEEP_INCLUDED_MINUTES = 45;

/** Months after delivery before the first upkeep charge falls. Since D126 the
 *  standard, and the founding client's before that.
 *
 *  A START DATE, NOT FREE MONTHS OF A RUNNING ARRANGEMENT. The arrangement is signed
 *  at delivery with the payment method set up then, and the first charge falls
 *  afterwards. The reason is the work, and it is true of any build rather than of
 *  one client: the first months after a launch go mostly on correcting the
 *  practice's own work, which is not work a client should pay for. */
export const UPKEEP_FREE_MONTHS = 3;

/** Travels with the fee for the reason FLOOR_QUALIFIER does: a monthly number
 *  without what it includes is a smaller commitment than the one being sold. */
export const UPKEEP_QUALIFIER =
  `That is the whole monthly price, and it includes ${UPKEEP_INCLUDED_MINUTES} minutes of changes a month. Unused minutes do not roll forward, anything past them is quoted, and stopping it turns nothing off — what was built stays yours and keeps running. Nothing is charged for the first ${UPKEEP_FREE_MONTHS} months after your site goes live.`;


/* ── WHAT A FACTORY TOOL STARTS AT, PER PLANT ─────────────────────────────────
   ADMITTED 2026-09-20 (D118) AND THE FOURTH-PRODUCT TEST WAS RUN RATHER THAN
   ASSUMED. A manufacturer buying a factory tool buys none of the others: no
   website is built, no shelf tool is fitted, no assessment is required first,
   and no rescue read applies, because nothing of ours is being repaired. The
   buyer is a planner or a materials lead at a plant, not a local owner who
   wants something built. It passes.

   A FLOOR, NEVER A QUOTE, AND PUBLISHED AS A FLOOR FOR AN HONEST REASON: there
   is no measurement under it yet. Nothing has been sold at it. The operator
   set it on 2026-09-20 with the credibility argument in front of him — a
   figure too low reads as a hobby, and a floor is what a buyer compares against
   a quote — and the first plant sold is the first measurement, which this
   comment must then carry.

   WHAT IT SITS BESIDE, READ 2026-09-27 WHEN HE ASKED IF IT WAS TOO HIGH, and
   registered in src/data/external-claims.js. At or below every alternative a
   plant would set it against: one year of the cheapest named planning product
   read ($900 a month, netstock-starting-price), the bottom of the common custom
   software project range ($10,000–$49,999, clutch-custom-software-range), and
   57 to 74 hours of a senior SAP functional contractor ($135–$175 an hour,
   sap-functional-contract-rate). Above only the four featured Upwork
   supply-chain profiles ($20–$49 an hour), which sell to a different buyer.
   THIS SENTENCE SAID a plant "spends more than this on a consultant's week"
   until that day; at the contractor band a week is $5,400 to $7,000, so the
   reason was wrong even where the figure is not.

   THE HOURLY TEST, run on the shape rather than derived from it. Against
   HOURLY_USD (150) this is about sixty-seven hours, and a tool built to order
   on a real extract is likely more than that: the read of the extract comes
   first, the rules are the plant's own, and the handover is a hosted copy in
   their account plus the file that runs offline. So its effective rate sits at
   or below the deterrent, which is the fence every fixed price here must keep,
   and at 133 hours it reaches PRICE_REVIEW_HOURLY_USD, the line that reopens it.

   THE QUALIFIER TRAVELS WITH THE FIGURE for the reason FLOOR_QUALIFIER does. It
   says PER PLANT, because a second plant is a second extract and a second set
   of rules, and it says the price is agreed before anything starts, because
   the manufacturer page sells nothing by checkout. */

/** The published floor for a factory tool built to order, per plant, in whole
    US dollars. About sixty-seven hours at HOURLY_USD; the block above says why
    that is a check on the shape and not a derivation. */
export const INDUSTRIAL_TOOL_USD = 10000;

/** Travels with the figure. Half of it — the floor without "per plant" and
    without "agreed before" — is a different and worse offer. */
export const INDUSTRIAL_TOOL_QUALIFIER =
  'That is a floor per plant for a tool built to order on your own extract, never a quote. What yours costs is agreed before any work begins.';

/* ── THE LAB'S THREE JOBS AND THE TWO LOCAL ONES (D150, 2026-11-30) ─────────
   He ticked all five at the turnover's wording stop. Each is his standing
   HOURLY_USD (150) times the hours its job takes, and each block below names
   those hours as the box he answered showed them. They are estimates until the
   first job of each kind is timed, which is D139's accepted risk.

   THE FOURTH-PRODUCT TEST, run for each rather than assumed. A Floor test is
   bought by the company that builds an agent, a supplier's-side reading by a
   supplier, and a plant trial by a plant deciding whether to buy an agent. None
   of the three needs any other figure in this file bought first, and none of
   their buyers is the local owner the shelf sells to. The small AI audit is bought
   by a local business testing a tool somebody else sold it, which needs nothing
   built here. All four pass.

   THE VISIT IS THE SMALL AUDIT DONE IN PERSON, a second form of one product. The
   two forms differ by the half day and the driving, and both credit
   AUDIT_CREDIT_USD.

   THE QUALIFIERS ARE HIS SIGNED WORDS, moved here so one copy exists, and
   src/data/offer.js reads each one back. For a lab job it is the sentence saying
   what the fixed price delivers. On a plant trial and a supplier's-side reading
   the AI host bills the client directly (his pick at the same stop), so those
   two prices cover only the hours. */

/** A Floor test of one maker's agent, the whole price, in whole US dollars.
 *  Argued on the 18 questions of one seed of today's set, as 30 hours at
 *  HOURLY_USD: 3 setting up with the maker and the question file, 3 turning the
 *  returned file into a scored run, 14 reading every reply below full marks
 *  against its key, 6 for the results page and the written verdicts, 3 asking
 *  again any question found unclear, and 1 for the call.
 *  Asking one seed of every set, 38 questions three times each, is estimated at
 *  about 41 hours. He held the price there on 2026-12-01 ("Hold $4,500, recount
 *  later"), so until a first job is timed the hours are that estimate, and the
 *  job earns about 110 an hour against the HOURLY_USD it was argued from. */
export const FLOOR_TEST_USD = 4500;
export const FLOOR_TEST_QUALIFIER =
  "A results page for your agent alone: its score by kind of question and by plant size, how often it named bad data or planned on it, every miss with the question, your agent's reply and the right answer, and the questions and keys once the test is done.";

/** A supplier's-side reading of one quote, the whole price, in whole US dollars.
 *  8 hours at HOURLY_USD: 2 writing the buyer's brief with the supplier, 2
 *  running the two buyers and checking each run, 2 reading every run, 1.5
 *  writing the reading, and 0.5 for the call. */
export const SUPPLIER_READING_USD = 1200;
export const SUPPLIER_READING_QUALIFIER =
  'The written reading, with every finding tied to the run it came from, so you can open any claim and read the reply behind it.';

/** A month-long plant trial, the whole price for the hours, in whole US dollars.
 *  40 hours at HOURLY_USD: 6 setting up the extract, the rules and the host
 *  account, 25 for the daily cycle at about twenty working days of an hour and a
 *  quarter, 6 for the month-end reading, 2 asking again or correcting a misread
 *  rule, and 1 for the call. */
export const PLANT_TRIAL_USD = 6000;
export const PLANT_TRIAL_QUALIFIER =
  "Every day's rows with each disagreement and your planners' reason beside it, three agreement rates for the month, and the places where your practice differs from your written rule.";

/** The small business audit done in person, the whole price, in whole US dollars.
 *  6.7 hours at HOURLY_USD is about 1,005, set at 1,000: 4 for a half day in the
 *  business, 0.7 for the driving, 1.5 for the written list, 0.5 for the call.
 *
 *  ITS CREDIT, TESTED ON WHAT IT LEAVES BEHIND. A visit followed by a full audit
 *  brings in 3,000 in all for about 27 hours, about $111 an hour. */
export const ONSITE_VISIT_USD = 1000;
export const ONSITE_VISIT_QUALIFIER =
  `That is the whole price, the driving included. ${money(AUDIT_CREDIT_USD)} of it comes off a ${inText(AUDIT_NAMES.full)} booked within ${QUOTE_VALID_DAYS} days.`;

/** The most of a buyer's own cases a small AI audit runs. */
export const AI_AUDIT_CASES = 10;

/** The small AI audit: one AI tool or one piece of software, tried on the buyer's
 *  own cases. The whole price, in whole US dollars. It folds the Counter test (600)
 *  and the read of existing software (500) into one job (D155).
 *  4 hours at HOURLY_USD: 1 gathering the cases and the answers the owner would
 *  give, 1 running the tool on each case, 1.5 writing the verdict, 0.5 for the call. */
export const AI_AUDIT_USD = 600;
export const AI_AUDIT_QUALIFIER =
  `That is the whole price, for one tool and up to ${countWord(AI_AUDIT_CASES)} of your cases. The tool's own fees stay yours.`;
