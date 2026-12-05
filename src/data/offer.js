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

import { FLOOR_TEST_QUALIFIER, SUPPLIER_READING_QUALIFIER, PLANT_TRIAL_QUALIFIER, ONSITE_VISIT_QUALIFIER, COUNTER_TEST_QUALIFIER } from '../lib/pricing.js';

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

/* ── The labels inside each job's panel, and the opener the home page folds two of them behind. Signed at the look-over stop, 2026-12-01 (S23). ───────────────────────────────────────────────────── */
export const jobLabels = { takes: 'How long it takes', provides: 'What you provide', more: 'What it takes' };

/* ── The two local jobs that are new or back (the assessment on video and the read of existing
   software keep their live wording in src/data/services.ts). ─────────────────────────────── */
export const counterTest = {
  name: 'Counter test',
  price: '{counterTest}',
  who: 'For a local business being sold an AI tool, or already paying for one.',
  what: 'I test the tool on your own real cases, the ones your counter sees every week, and write down what it got right and what it got wrong.',
  delivers: 'A written verdict, case by case, and a call to go through it.',
  takes: 'Two of my evenings once your cases are in.',
  provides: 'Up to ten real cases with the answer you would have given, and access to the tool in your own account.',
  qualifier: COUNTER_TEST_QUALIFIER,
  button: 'Book a Counter test',
};

export const visit = {
  name: 'The assessment, in your business',
  price: '{visit}',
  what: 'A half day in your business while the work is happening, asking the people who do the job and not only the owner. Then the written list, and a call to go through it.',
  who: 'A shop floor, a kitchen, a dock, a yard, a van, a waiting room: anywhere the bottleneck is a place rather than a file.',
  qualifier: ONSITE_VISIT_QUALIFIER,
  button: 'Book a visit',
};

/* ── The home page, in the arrangement he picks: him and the career first, the lab as one claim
   with one proof, the three jobs beneath, then the Main Street door. The claim stays his pick of
   D113 word for word, and the trades line stays the derived seven. ───────────────────────── */
export const home = {
  title: 'AppliedIQ Solutions',
  description: "Ian Provencher works a planning floor and ran the businesses first. He runs an independent test lab for AI on the planning floor, with three fixed-price jobs, and advice for a local business on Main Street.",
  claim: 'Before I built software, I ran the businesses.',
  label: 'Supply chain planning · AI tested on the planning floor',
  operatorLine: "{tradeCount} domains that share nothing, and the same failure in every one: the work outran the software, and somebody closed the gap by hand. I owned that. Now I test the AI being sold to close it.",
  visionLead: 'AI is being sold to planning floors faster than anyone is checking its answers. A planning call has a right answer, so I built a lab that asks the call and scores the reply against it.',
  visionAccent: 'faster than anyone is checking its answers',
  lab: {
    eyebrow: 'The test lab',
    title: "AI, scored on the planning floor's everyday calls.",
    body: 'Every question runs on an invented plant, and its [[answer key]] is worked out by code before any model sees it. The results are public: every question, every reply word for word, and its score.',
    proof: '{topModel}: {topFull} of {tasks} questions at full marks, run {topDay}.',
    cta: { label: 'See every reply and its score', href: '/lab/results/' },
    second: { label: 'How the lab works', href: '/lab/' },
  },
  jobsBand: {
    eyebrow: 'Three jobs, each at a fixed price',
    title: 'Put the lab on your agent, your quote or your floor.',
  },
  local: {
    eyebrow: 'Home base · New Bern, NC',
    title: 'In New Bern? Start on Main Street.',
    body: 'Advice for a local business: where AI fits your work, a read of the software you already pay for, and a test of the AI tool you are being sold. In person, at your counter.',
    facts: [
      'The AI Fit Assessment, on video or in your business',
      'The Counter test: the AI tool you are being sold, tried on your own cases',
      '{shelfCount} finished tools, open one now, no login',
      'The free check: two numbers in, one about your business back',
      'The Craven County deadlines list, free',
    ],
  },
};

/* ── /supply-chain/, which keeps its address and becomes the lab's door. ─────────────────────── */
export const planning = {
  title: 'An independent test lab for AI on the planning floor',
  description: "I test AI on planning calls with known right answers: a Floor test for a maker's agent, a reading for a supplier, a month-long trial on a plant's own floor, each at a fixed price.",
  label: 'For AI makers, suppliers and plants · fixed prices · never a day rate',
  h1: 'A planning call has a right answer. I check whether the AI gets it.',
  lede: 'I have spent the last few years on a planning floor, and before that in operations in {priorTradeCount} other industries. The lab puts AI through the calls that floor makes every day, on invented plants, and scores every reply against an answer worked out before any model is asked.',
  primary: { label: 'Tell me what you need tested', href: '/contact/?intent=floor-test' },
  secondary: { label: 'Or read the published results first →', href: '/lab/results/' },
  jobsHead: { eyebrow: 'Three jobs', title: 'Each at a fixed price, agreed before anything starts.' },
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

/* ── The built tools, kept as a showcase that invites a conversation and prints no price (D150's
   "Ask, no price"). Used on /supply-chain/ and in the demo pages' about panel. ─────────────────── */
export const showcase = {
  eyebrow: 'Built before the lab',
  title: '{toolCount} planning tools I built, open to drive.',
  body: 'Each runs here on invented data from a fictional manufacturer, with nothing to install. They are no longer the main offer, and I still fit one to a plant when it is the right answer. That starts with a conversation about your plant, not a price.',
  ask: { label: 'Ask about fitting one', href: '/contact/?intent=quote' },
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

/* ── /main-street/, led by advice (D150's "Counter test"). The shelf follows unchanged; the
   websites link and the upkeep aside go. ──────────────────────────────────────────────────── */
export const mainStreet = {
  adviceHead: {
    eyebrow: 'Advice first',
    title: 'Before you buy software or AI, ask someone who ran a counter.',
    body: 'Most of what a local business is sold now has AI in it. I tell you where it fits your work, whether the software you already pay for is worth keeping, and whether the AI tool on offer gets your cases right.',
  },
  order: ['assessment', 'visit', 'softwareRead', 'counterTest'],
  guides: {
    lead: 'Free advice, no form:',
    items: [
      { label: 'What it costs to be paid', href: '/websites/getting-paid/' },
      { label: 'Where to sell online', href: '/websites/selling-online/' },
    ],
  },
};

/* ── The contact form's job names: the rows that join ContactForm.jsx's list. The quote row stays
   and now asks about a built tool. ──────────────────────────────────────────────────────────── */
export const contactJobs = [
  { key: 'floor-test', label: 'Book a Floor test', blurb: 'Your planning agent on questions nobody has seen, scored against the key.' },
  { key: 'supplier-reading', label: "Book a supplier's-side reading", blurb: 'Two buyer AIs read your quote before a real one does.' },
  { key: 'plant-trial', label: 'Talk about a plant trial', blurb: "A month of an agent's calls set beside your planners'." },
  { key: 'counter-test', label: 'Book a Counter test', blurb: 'The AI tool you are being sold, tested on your own cases.' },
  { key: 'quote', label: 'Ask about a built tool', blurb: 'One of the planning tools or the shelf, fitted to your work.' },
];

/* The form's other four rows, MOVED HERE VERBATIM from src/components/ContactForm.jsx on 2026-11-30. The words
   predate the turnover and are not new. They sit beside contactJobs so the form, the menu check and the link
   check read one list of keys: the menu check held a hand-typed copy that did not know the new jobs, and two
   guides linked a key, "question", that no list had. */
export const contactOther = [
  { key: 'consult', label: 'Request a consult', blurb: 'A working session to pressure-test it. The first one is free.' },
  { key: 'assessment', label: 'Where does AI fit?', blurb: 'You want to use it and cannot see where. I look at how the work runs, then write it down.' },
  { key: 'founding', label: 'Claim a founding build', blurb: 'One of the free builds for a New Bern business. No invoice at the end of it.', foundingOnly: true },
  { key: 'inquiry', label: 'General inquiry', blurb: 'Anything else — open-ended.' },
];
/** Every key /contact/?intent= can open the form on. */
export const contactIntentKeys = [...contactJobs, ...contactOther].map((r) => r.key);

/* ── Signed 2026-12-01 (S23). The contact page around the form. The which-one-to-pick panel's local line closes
   with home.local.body, which is signed. ───────────────────────────────────────────────────────────────── */
export const contactPage = {
  lede: "Pick how you'd like to start: one of the lab's three jobs, a Counter test, a read of where AI fits, a built tool, or a plain question. I'll take it from there. Every price is on the page that sells it, beside what it covers. The first conversation is free.",
  description: "Start with one of the lab's three jobs, a Counter test, a read of where AI fits, a built tool, or a plain question. The first conversation is free.",
  replyBody: 'A straight read on what you need, and what I would do about it.',
  pickLab: { before: 'If you build an AI agent for planning, sell to buyers who now use one, or are weighing one for your plant, that is one of ', link: "the lab's three jobs", after: ', each at a fixed price.' },
  pickLocal: { before: 'If you run a local business, start on ', link: 'Main Street', after: '.' },
  known: 'And if you already know which one you want, none of that applies. Pick it on the form.',
};

/* ── Signed 2026-12-01 (S23). The form's main question for each new job, which otherwise asks an AI maker what
   takes too long at their business. A job with no row here keeps the form's own question. ─────────────────── */
export const contactAsks = {
  'floor-test': { label: 'What does your agent do, and which calls should it be tested on?', placeholder: 'What it reads, what it decides, and who acts on its answer…' },
  'supplier-reading': { label: 'What do you sell, and which of your customers buys through AI?', placeholder: 'The part or service, the quote you send, and what you know of how they buy…' },
  'plant-trial': { label: 'Which agent are you weighing, and for which calls?', placeholder: 'The product, the calls it would make, and who makes them today…' },
  'counter-test': { label: 'Which AI tool are you being sold, and what should it get right?', placeholder: 'The tool, what it promises, and the cases your counter sees every week…' },
};
export const contactMore = 'Tell me a bit more. A couple of sentences is enough.';

/* ── Signed 2026-12-01 (S23). The home page's search-result title after the brand. It read "Supply Chain
   Planning Tools", which the turnover retired as the lead. Under 60 characters with the brand. ─────────── */
export const homeTitleSuffix = 'AI Tested on the Planning Floor';

/* ── Signed 2026-12-01 (S23). The terms page's "This page is not your contract" panel opens with it. ── */
export const termsLead = 'If I take on work for you';

/* ── Signed 2026-12-01 (S23). The hover note on the footer's page day. The day is the newest change to the page
   or to any file its words are drawn from, so it can run ahead of the words a reader sees, never behind. ── */
export const stampDayNote = 'The latest day this page, or a file its words come from, was changed.';

/* ── Signed 2026-12-01 (S23). /work/ sold the factory tools as built to order for a plant and sent readers to the
   planning page to learn how, which that page stopped saying under D150. scaleLine opens with the signed showcase
   sentence; the rest is new. ── */
export const workPage = {
  ledeScale: 'The first set came off a planning floor before the lab;',
  scaleLine: { before: "They are no longer the main offer, and I still fit one to a plant when it is the right answer. The lab's three jobs are on ", link: 'the planning page', after: '.' },
};

/* ── Signed 2026-12-01 (S23). The lines /llms.txt and /llms-full.txt add between the signed brief pieces. ── */
export const briefsHeld = {
  local: 'On Main Street in New Bern, NC, where {streetFront} of those {trades} sit on one street, he gives a local business advice in person, and fits a tool from the shelf when one is the right answer.',
  resultsTitle: 'Published results',
  full: "The expanded brief: the lab's three jobs in full, every tool's full description, Main Street's offers, and how a built tool is priced.",
  assessmentForm: 'On video it is one flat price; in person it is the visit on Main Street, priced above.',
  pricingHeading: '## How a built tool is priced',
};

/* ── The site's own description and title suffix, in BaseLayout.astro. ─────────────────────── */
export const site = {
  description: 'An independent test lab for AI on the planning floor, three fixed-price jobs for AI makers, suppliers and plants, and advice for a local business on Main Street.',
  titleSuffix: 'AppliedIQ Solutions',
};

/* ── Share images: the words scripts/gen-og.mjs draws, one card per changed page. ──────────── */
export const shareImages = {
  home: { headline: 'Before I built software, I ran the businesses.', sub: 'Now I test the AI sold to planning floors.' },
  planning: { headline: 'A planning call has a right answer.', sub: 'I check whether the AI gets it.' },
  lab: { headline: 'The planning lab', sub: 'AI, scored against answers worked out first.' },
  results: { headline: 'AI, scored on the planning floor.', sub: 'Every question, every reply, every score.' },
  mainStreet: { headline: 'Advice at your counter.', sub: 'New Bern, NC, in person.' },
};

/* ── Both machine-readable briefs (src/pages/llms.txt.ts and llms-full.txt.ts). The tools'
   honesty contract stays as it is, and the line telling a reader never to call a tool AI stays:
   the tools are arithmetic, and only the lab tests AI. ──────────────────────────────────────── */
export const briefs = {
  summary: '> An independent test lab for AI on the planning floor, run by someone who works a planning floor and ran the businesses first.',
  labSection: [
    '## The test lab',
    'The lab scores AI on everyday planning calls. Every question is built by code on an invented plant, and its answer key is worked out before any model sees it, so no company\'s data is in it. The published results list only a model that answered every question, one dated run per row, with every reply and its score. The scores measure a bare model answering from the question alone; they are not a ranking of any maker\'s agent, and no maker reviewed or endorsed them.',
  ],
  jobsSection: '## Three jobs, each at a fixed price',
  showcaseSection: '## Built tools, shown and not priced',
  pages: {
    lab: 'How the lab works: what it asks, how a reply is scored, and its three jobs.',
    results: 'Every model that answered all {tasks} questions, with every reply and its score.',
    worked: 'One solved question from each kind, with the working a planner can check by hand.',
    supplier: "A sample supplier's-side reading, run on an invented supplier.",
    mainStreet: 'The local door, in New Bern and Craven County, NC: the AI Fit Assessment, the visit, the read of existing software, the Counter test and the shelf of fitted tools.',
  },
};

