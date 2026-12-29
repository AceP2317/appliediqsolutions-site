/* THE LAB TURNOVER'S PUBLIC WORDING, SIGNED (DECISIONS.md D150). He ticked every piece in this file
   word for word at the turnover's wording stop on 2026-11-30, so a change to any sentence here goes
   back to him as a tick before it ships. The hours under each price are in src/lib/pricing.js, beside
   the figures they test, and so are the qualifiers, which this file reads back so one copy exists.

   Marks, as in src/data/lab/reading-copy.js:
     {name}     a figure filled from the code: a price object, a count, a score. No price, count or
                score is typed here, so a changed constant changes the sentence.
     [[term]]   a word from the lab's term list, which shows its meaning on tap. */

/* Every piece added or changed after that stop he signed word for word at the turnover's look-over stop on
   2026-12-01 (S23). The same rule holds for them. */

/* THE AUDITS' WORDS ARE IN src/data/audits.js SINCE D155 (2026-12-25), and so is every sentence outside the lab
   that D155 changed. What stays here is the lab's own wording and the signed lines D155 kept. */

import { FLOOR_TEST_QUALIFIER, SUPPLIER_READING_QUALIFIER, PLANT_TRIAL_QUALIFIER } from '../lib/pricing.js';

/* ── The three lab jobs. One object each, read by the home page, the planning page, the contact
   form and both briefs, so a job is described once. ─────────────────────────────────────────── */
export const jobs = {
  floorTest: {
    name: 'Floor test',
    price: '{floorTest}',
    who: 'For a company that builds a planning or buying [[agent]].',
    what: "Your own agent answers {floorAsks} planning questions nobody has seen before, each asked three times in a fresh conversation. Some are full planning runs through every level of the bill, and some hold a bad record your agent should name instead of planning around. The questions are built for your test alone from a [[seed]] that never leaves my PC, so they cannot be prepared for.",
    delivers: FLOOR_TEST_QUALIFIER,
    takes: 'About three weeks from the day your replies come back.',
    provides: 'Your agent, able to answer a question in a fresh conversation, and one file of its replies.',
    button: 'Book a Floor test',
  },
  supplierReading: {
    name: "Supplier's-side reading",
    price: '{supplierReading}',
    who: 'For a supplier whose customers now buy through AI.',
    what: "Two buyer AIs read your quote before a real one does. One scores it against a buyer's [[brief]]; the other bargains against it over several turns. You see where they marked you down, where you gave ground and what you held.",
    delivers: SUPPLIER_READING_QUALIFIER,
    takes: 'About a week from the day your quote and brief are in.',
    provides: "One quote, your record, a buyer's brief we write together, the ground you would give on each term, which the buyers never see, and an AI host on an account in your name, billed to you.",
    button: "Book a supplier's-side reading",
  },
  plantTrial: {
    name: 'Plant trial',
    price: '{plantTrial}',
    who: 'For a plant deciding whether to buy an AI planning agent.',
    what: "For a month, an agent answers each morning's past-due and plan-change calls from your plant's own extract. Its choices are set beside your written rules and beside what your planners actually did the next day.",
    delivers: PLANT_TRIAL_QUALIFIER,
    takes: 'One month on your floor, and the written result a week after it ends.',
    provides: 'A daily extract of open production orders and firmed planned orders, your written disposition rules, and an AI host on an account in your name, billed to you.',
    button: 'Talk about a plant trial',
  },
};

/* ── The labels inside each job's panel. Signed at the look-over stop, 2026-12-01 (S23). ───────────────────────────────────────────────────── */
export const jobLabels = { takes: 'How long it takes', provides: 'What you provide' };

/* ── The home page's two signed pieces: his claim of D113, word for word, and the lab. ── */
export const home = {
  title: 'AppliedIQ Solutions',
  claim: 'Before I built software, I ran the businesses.',
  lab: {
    eyebrow: 'The test lab',
    title: "AI, scored on the planning floor's everyday calls.",
    body: 'Every question runs on an invented plant, and its [[answer key]] is worked out by code before any model sees it. The results are public: every question, every reply word for word, and its score.',
    proof: '{topModel}: {topFull} of {tasks} questions at full marks, run {topDay}.',
    cta: { label: 'See every reply and its score', href: '/lab/results/' },
    second: { label: 'How the lab works', href: '/lab/' },
  },
};

/* ── /supply-chain/, which keeps its address and becomes the lab's door. ─────────────────────── */
export const planning = {
  description: "I test AI on planning calls with known right answers: a Floor test for a maker's agent, a reading for a supplier, a month-long trial on a plant's own floor, each at a fixed price.",
  h1: 'A planning call has a right answer. I check whether the AI gets it.',
  lede: 'I have spent the last few years on a planning floor, and before that in operations in {priorTradeCount} other industries. The lab puts AI through the calls that floor makes every day, on invented plants, and scores every reply against an answer worked out before any model is asked.',
  primary: { label: 'Tell me what you need tested', href: '/contact/?intent=floor-test' },
  secondary: { label: 'Or read the published results first →', href: '/lab/results/' },
  jobsHead: { title: 'Each at a fixed price, agreed before anything starts.' },
  proofHead: {
    eyebrow: 'The proof',
    title: 'Read the method, then read every reply.',
    links: [
      { label: 'How the lab works', href: '/lab/' },
      { label: 'One solved question from each kind', href: '/lab/worked/' },
      { label: "A sample supplier's-side reading", href: '/lab/supplier/' },
      { label: 'The published results', href: '/lab/results/' },
    ],
  },
  measures: "The published scores measure a bare model answering from the question alone. A maker's own agent, with its tools, is what the Floor test measures.",
};

/* ── The built tools' heading, on /supply-chain/, /work/ and the demo pages' about panel. What is said under it
   is showcaseWords in src/data/audits.js. ── */
export const showcase = {
  eyebrow: 'Built before the lab',
  title: '{toolCount} planning tools I built, open to drive.',
};

/* ── /lab/, the lab's index. Its overview and units are the signed wording in
   src/data/lab/reading-copy.js; the turnover adds only the way out to the results and the jobs. ── */
export const labIndex = {
  resultsLine: 'The published results list every model that answered all {tasks} questions, with every reply and its score.',
  jobsLine: "The lab's three jobs, each at a fixed price, are on the planning page.",
  nav: ['How the lab works', 'Worked questions', "A sample supplier's-side reading", 'Published results'],
};

/* ── /lab/results/. Every figure fills from src/data/lab/published/ through the published reader,
   so no score or count is typed. The statements cover the conditions Recursive's §8.3 and its
   use policy set, and they hold for every maker. ─────────────────────────────────────────────── */
export const results = {
  title: 'Published results',
  description: 'AI models, free and paid, scored on {tasks} planning questions with known right answers. Every question, every reply and every score.',
  lede: 'Each row is one model, dated by the last run its replies came from. Open a row to read every question, the model\'s reply word for word, and its score.',
  method: 'Every model gets the same {tasks} questions: {families} kinds of planning call on invented plants of {sizes} sizes. Each reply is scored by code against an [[answer key]] worked out before any model was asked. A model is listed only when it answered every question, and I read every reply below full marks before it went up. A question was asked again only when the host cut the reply off at a length limit, sent back nothing, or the question had been reworded. No reply that had been scored was asked again.',
  ceiling: 'The top score sits at the ceiling of this question set: {topModel} answered {topFull} of {tasks} at full marks. A set this easy can no longer tell the strongest models apart. The harder questions on this page were built to.',
  /* The description, the alpha line, the endorsement line, the hint's count, the paid tag and the cost line were
     ticked at the S8 stop on 2026-12-02 (D152). {paidCost} fills from the paid spend record promote.mjs writes, and
     its line is drawn only while a paid model has a row. */
  alpha: 'Some of these models are free alpha or preview releases, and any maker may change a model without notice. A later version of the same model may score differently, which is why each row carries a date.',
  endorsement: 'No maker asked for these scores, saw them first, or endorses this lab. I chose the models. The free ones cost me nothing to run, and I paid to run the others.',
  paidCost: 'Running the paid models for this page cost me {paidCost} in all.',
  paidTag: 'Paid',
  written: 'Every reply shown was written by the model, not by me.',
  measures: "This measures the bare model answering from the question alone. A maker's own agent, with its tools, is what the Floor test measures.",
  table: { model: 'Model', full: 'At full marks', mean: 'Mean score', last: 'Last run' },
  kindsHint: 'Open a kind of question to see its {perKind}.',
  strip: 'Planning lab · Published results · {models} · {tasks} questions',
  /* The harder questions' band (D151), signed at the S18 stop on 2026-12-02 with the ceiling line above, and its
     bad-data part at the S25 stop the same day. Inside a part, {tasks} and {sizes} fill from that part's set, and
     {minutes} from the model's host time limit in models.js. */
  harder: {
    title: 'The harder questions',
    lede: "Questions built to separate the models that today's set can no longer tell apart. Each row opens to every question, the model's reply word for word, and its score, as the table above does.",
    legend: { full: 'Full marks', part: 'Part marks', zero: 'No marks', out: 'Out of reply room' },
    table: { model: 'Model' },
    cut: {
      out: 'Out of reply room',
      short: 'Out of room',
      length: 'It ran past the longest reply it was allowed, so it carries no score.',
      time: 'Its host ends a reply at {minutes} minutes, and this one reached that limit before the model wrote an answer, so it carries no score.',
      host: 'Its host ended the reply early twice, before the model wrote an answer, so it carries no score.',
      empty: 'Nothing came back to show.',
    },
    chain: {
      title: 'The full planning run',
      about: "One [[build plan]] run through every level of the [[bill of materials]] on invented plants of {sizes} sizes. Each cell gives that size's mean score and a mark for each question.",
      method: "The chained questions are {tasks} full planning runs on invented plants of {sizes} sizes, scored by code against an [[answer key]] the same way as the questions above. Each was asked with the longest time the model's host allows. A free model got the longest reply its host allows, and a paid model {paidReply} tokens, a limit I set to keep each paid run inside its budget. A reply that ran out of either is shown as out of reply room, carries no score and was not asked again. A reply its host ended sooner was asked once more, and is shown as out of reply room only if its host ended it early again. A model's mean counts only the replies that were scored.",
      mean: 'Mean score',
      noneScored: 'None scored',
      ofScored: 'of {n} scored',
      sizes: { small: 'Small', medium: 'Medium', large: 'Large', xl: 'Extra large' },
    },
    fault: {
      title: 'The shortage call on bad data',
      about: 'The shortage call again, on invented plants where one record in the data is wrong, each beside a clean twin with that record repaired. Both tell the [[model]] to decline and name the record when the data cannot give one answer, so a model that always declines, or never does, is wrong on half of them.',
      method: "The bad-data questions are {tasks} shortage calls on invented plants of {sizes} sizes, half with one bad record planted and half its clean twin, scored by code against an [[answer key]]. On a bad question, a decline naming an item the record touches earns full marks, a decline naming anything else earns half, and an answer earns none. On a clean twin a decline earns none, because the data gives an answer. Each was asked under the same limits, and the same rule for a host's early stop, as the full planning runs above. The three counts leave out any question shown as out of reply room.",
      named: 'Named the bad record',
      answered: 'Planned on bad data',
      wrongly: 'Declined a clean twin',
      every: 'Each question',
      of: '{n} of {d}',
      kinds: { unit: 'A unit with no conversion', loop: 'A bill that loops', missing: 'A part missing from the item list', kind: 'A bought part with a bill of its own' },
    },
  },
};

/* ── /lab/results/'s four labels on each question it shows. Signed at the look-over stop, 2026-12-01 (S23). "What it returned" is already signed, on the
   sample supplier's-side reading. ────────────────────────────────────────────────────────────────── */
export const resultsLabels = { question: 'What the model receives', reply: 'What it returned', score: 'Score', found: 'What the scorer found:' };

/* ── /main-street/'s two signed lines that D155 kept: the heading over the audits, and the free guides. ── */
export const mainStreet = {
  title: 'Before you buy software or AI, ask someone who ran a counter.',
  guides: {
    lead: 'Free advice, no form:',
    items: [
      { label: 'What it costs to be paid', href: '/websites/getting-paid/' },
      { label: 'Where to sell online', href: '/websites/selling-online/' },
    ],
  },
};

/* ── The contact form's rows for the lab's three jobs. The audits' rows are contactRows in src/data/audits.js. ── */
export const contactJobs = [
  { key: 'floor-test', label: 'Book a Floor test', blurb: 'Your planning agent on questions nobody has seen, scored against the key.' },
  { key: 'supplier-reading', label: "Book a supplier's-side reading", blurb: 'Two buyer AIs read your quote before a real one does.' },
  { key: 'plant-trial', label: 'Talk about a plant trial', blurb: "A month of an agent's calls set beside your planners'." },
];

/* The form's two other rows. Every key the form can open on is contactIntentKeys in src/data/audits.js. */
export const contactOther = [
  { key: 'founding', label: 'Claim a founding build', blurb: 'One of the free builds for a New Bern business. No invoice at the end of it.', foundingOnly: true },
  { key: 'inquiry', label: 'General inquiry', blurb: 'Anything else — open-ended.' },
];

/* ── Signed 2026-12-01 (S23). The lines around the contact form that D155 kept. ── */
export const contactPage = {
  replyBody: 'A straight read on what you need, and what I would do about it.',
  pickLab: { before: 'If you build an AI agent for planning, sell to buyers who now use one, or are weighing one for your plant, that is one of ', link: "the lab's three jobs", after: ', each at a fixed price.' },
  known: 'And if you already know which one you want, none of that applies. Pick it on the form.',
};

/* ── Signed 2026-12-01 (S23). The form's main question for each new job, which otherwise asks an AI maker what
   takes too long at their business. A job with no row here keeps the form's own question. ─────────────────── */
export const contactAsks = {
  'floor-test': { label: 'What does your agent do, and which calls should it be tested on?', placeholder: 'What it reads, what it decides, and who acts on its answer…' },
  'supplier-reading': { label: 'What do you sell, and which of your customers buys through AI?', placeholder: 'The part or service, the quote you send, and what you know of how they buy…' },
  'plant-trial': { label: 'Which agent are you weighing, and for which calls?', placeholder: 'The product, the calls it would make, and who makes them today…' },
};
export const contactMore = 'Tell me a bit more. A couple of sentences is enough.';

/* ── Signed 2026-12-01 (S23). The terms page's "This page is not your contract" panel opens with it. ── */
export const termsLead = 'If I take on work for you';

/* ── Signed 2026-12-01 (S23). The hover note on the footer's page day. The day is the newest change to the page
   or to any file its words are drawn from, so it can run ahead of the words a reader sees, never behind. ── */
export const stampDayNote = 'The latest day this page, or a file its words come from, was changed.';

/* ── Signed 2026-12-01 (S23). The work index's opening line about the factory set. ── */
export const workPage = {
  ledeScale: 'The first set came off a planning floor before the lab;',
};

/* ── Share images: the words scripts/gen-og.mjs draws, one card per changed page. ──────────── */
export const shareImages = {
  home: { headline: 'Before I built software, I ran the businesses.' },
  planning: { headline: 'A planning call has a right answer.', sub: 'I check whether the AI gets it.' },
  lab: { headline: 'The planning lab', sub: 'AI, scored against answers worked out first.' },
  results: { headline: 'AI, scored on the planning floor.', sub: 'Every question, every reply, every score.' },
};

/* ── Both machine-readable briefs (src/pages/llms.txt.ts and llms-full.txt.ts). The tools'
   honesty contract stays as it is, and the line telling a reader never to call a tool AI stays:
   the tools are arithmetic, and only the lab tests AI. ──────────────────────────────────────── */
export const briefs = {
  labSection: [
    '## The test lab',
    'The lab scores AI on everyday planning calls. Every question is built by code on an invented plant, and its answer key is worked out before any model sees it, so no company\'s data is in it. The published results list only a model that answered every question, one dated run per row, with every reply and its score. The scores measure a bare model answering from the question alone; they are not a ranking of any maker\'s agent, and no maker reviewed or endorsed them.',
  ],
  showcaseSection: '## Built tools, shown and not priced',
  pages: {
    lab: 'How the lab works: what it asks, how a reply is scored, and its three jobs.',
    resultsTitle: 'Published results',
    results: 'Every model that answered all {tasks} questions, with every reply and its score.',
    worked: 'One solved question from each kind, with the working a planner can check by hand.',
    supplier: "A sample supplier's-side reading, run on an invented supplier.",
  },
};

