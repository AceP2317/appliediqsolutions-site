/* THE AUDITS' PUBLIC WORDS (DECISIONS.md D155). Every sentence D155 added or changed on a page is in this file, so
   the wording he ticks and the wording a page paints are one copy. A change to any of them goes back to him as a
   tick before it ships. Prices, credits and limits are read from src/lib/pricing.js and never typed here.

   The lab's own words stay in src/data/offer.js, signed under D150. */
import {
  AUDIT_NAMES, SMALL_AUDIT_USD, SMALL_AUDIT_LENGTH, SMALL_AUDIT_QUALIFIER, FULL_AUDIT_USD, FULL_AUDIT_TEAM_MAX,
  FULL_AUDIT_QUALIFIER, AUDIT_CREDIT_USD, ONSITE_VISIT_USD, ONSITE_VISIT_QUALIFIER, AI_AUDIT_USD, AI_AUDIT_CASES,
  AI_AUDIT_QUALIFIER, VISIT_LENGTH, FULL_AUDIT_LENGTH, AUDIT_LIST_DAYS,
} from '../lib/pricing.js';
import { money } from '../lib/format.js';
import { countWord } from '../lib/count-words.js';
import { contactJobs, contactOther, contactAsks } from './offer.js';

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const low = (s) => s[0].toLowerCase() + s.slice(1);

/* ── The offers. Each carries its price and its qualifier, so no page can paint one without the other. ── */
export const smallAudit = {
  key: 'small',
  name: AUDIT_NAMES.small,
  price: money(SMALL_AUDIT_USD),
  qualifier: SMALL_AUDIT_QUALIFIER,
  who: 'For an owner who can point at the problem but not at the cause.',
  what: `${cap(SMALL_AUDIT_LENGTH)} on video with your screen shared, so I watch the actual work rather than hear about it. I follow one job from the first call to the money arriving, and find the first place it breaks.`,
  delivers: `A written list within ${AUDIT_LIST_DAYS} business days: what to fix, in order, with the hours and dollars each problem costs you today. Then a call to go through it.`,
  time: `${cap(SMALL_AUDIT_LENGTH)}, on video`,
  people: 'You, or whoever does the job',
  report: 'A written list, in order',
  carries: `${money(AUDIT_CREDIT_USD)} comes off the full audit`,
  button: 'Book the one-session audit',
  intent: 'assessment',
};

export const visitAudit = {
  key: 'visit',
  name: 'The same audit, in person',
  price: money(ONSITE_VISIT_USD),
  qualifier: ONSITE_VISIT_QUALIFIER,
  what: `A ${VISIT_LENGTH} in your business, for work that happens on a floor, a dock or a counter instead of a screen.`,
  button: 'Book a visit',
  intent: 'visit',
};

export const fullAudit = {
  key: 'full',
  name: AUDIT_NAMES.full,
  price: money(FULL_AUDIT_USD),
  qualifier: FULL_AUDIT_QUALIFIER,
  who: `For a team of up to ${countWord(FULL_AUDIT_TEAM_MAX)} whose work has outgrown the way it is run.`,
  what: `${cap(FULL_AUDIT_LENGTH)}. I talk to you, then to each person who does the work, and I look hardest where the two accounts differ. Then I put your own numbers on every stage, from the first call to the money arriving.`,
  delivers: 'A written report with hours and dollars beside every recommendation, what to do in the first 90 days, and what to leave alone.',
  time: cap(FULL_AUDIT_LENGTH),
  people: 'You, and each person who does the work',
  report: 'A full report and a 90-day plan',
  carries: `Your ${money(AUDIT_CREDIT_USD)} is taken off`,
  button: 'Ask for a 15-minute call',
  intent: 'consult',
};

export const aiAudit = {
  key: 'ai',
  name: AUDIT_NAMES.ai,
  price: money(AI_AUDIT_USD),
  qualifier: AI_AUDIT_QUALIFIER,
  who: 'For a business being sold an AI tool, or paying for software that only half works.',
  what: `I run it on up to ${countWord(AI_AUDIT_CASES)} of your real cases, the ones you see every week, and write down what it got right and what it got wrong.`,
  delivers: 'A written verdict, case by case, with one answer at the end: keep it, fix it or drop it. Then a call to go through it.',
  takes: 'Two of my evenings once your cases are in.',
  provides: `Up to ${countWord(AI_AUDIT_CASES)} real cases with the answer you would have given, and access to the tool in your own account.`,
  button: 'Book an AI tool audit',
  intent: 'ai-audit',
};

export const offers = [smallAudit, visitAudit, fullAudit, aiAudit];
export const hrefOf = (offer) => `/contact/?intent=${offer.intent}`;

/* ── The home page. ── */
export const claim = {
  eyebrow: 'Independent audits · I sell no software',
  before: 'Find out ',
  accent: 'where the work breaks',
  after: ', before you buy anything to fix it.',
  body: 'An audit is a paid look at how your business actually runs. I watch the work, talk to the people who do it, and write down what each problem costs you in hours and dollars, with the first fix at the top. Sometimes that fix is AI. Sometimes it is a price list on the wall.',
  sample: 'Read the whole sample report',
};

export const career = {
  label: 'Supply chain planning · audits of how the work runs',
  operatorLine: '{tradeCount} domains that share nothing, and the same failure in every one: the work outran the software, and somebody closed the gap by hand. I owned that. Now I’ll find it in your business, and write down what to fix first.',
};

export const business = {
  eyebrow: 'Audits of your business',
  title: 'Two ways to have the work looked at.',
  lede: 'Both end in writing, with hours and dollars beside every line. They differ in how many people I talk to and how far the numbers go.',
};

export const aiBand = {
  eyebrow: 'The AI itself',
  title: 'Buying AI, or already paying for it? Test it on your own cases.',
  fullName: 'Full AI audits',
  fullWho: 'For a company that builds a planning agent, sells to buyers who use one, or is weighing one for its plant.',
  fullTail: 'Three audits, each at a fixed price, run by the lab.',
  fullCta: 'See the three full AI audits',
};

export const how = {
  eyebrow: 'How a business audit runs',
  title: 'Four steps, and you do the first one.',
  steps: [
    { t: 'You tell me where it hurts', b: 'A few questions before we talk, so the session opens on the work and not on introductions.' },
    { t: 'I watch it happen', b: 'You first, then the people who do the job. I look at the real file, the real queue, and the workaround nobody thinks to mention.' },
    { t: 'I find the first break', b: 'Work comes in, gets done, goes out and gets paid. I start at the earliest stage that leaks, because fixing a later one first only moves the pile.' },
    { t: 'You get it in writing', b: 'Hours and dollars beside every line, with the arithmetic shown. It is yours to keep, and anyone you hire can work from it.' },
  ],
};

/* ── /audit/ ── */
export const businessPage = {
  title: 'Business audits at a fixed price',
  description: 'An audit of how your business runs: one session, or the whole business. You get the fixes in writing, in order, with hours and dollars beside each one.',
  rows: [['Time', 'time'], ['Who I talk to', 'people'], ['What you hold at the end', 'report'], ['What carries over', 'carries']],
  priceRow: 'Price',
  holds: {
    eyebrow: 'What the report holds',
    title: 'Five things, and you can check every one.',
    items: [
      'Where the work breaks first, stage by stage, from the first call to the money arriving',
      'What you told me beside what your team told me, where the two differ',
      'Each fix, in order, with its hours and dollars a year and the arithmetic behind them',
      'What to do in the first 90 days, and what it takes',
      'What not to buy, and why',
    ],
    small: 'The one-session audit holds the first and the third, for the one job we follow. The full audit holds all five.',
  },
  not: {
    eyebrow: 'What this is not',
    title: 'Not a look at your books, and not a sales visit.',
    body: 'I do not check your accounts, your taxes or your compliance. There is no score out of ten and no comparison against companies I have never seen. I take no commission from anyone who sells software, so the answer can be a whiteboard.',
  },
};

/* Painted beside the pay button, and only once a live payment link exists. */
export const payTimes = 'Already paid? Pick your time';

/* ── /audit/ai/ ── */
export const aiPage = {
  title: 'AI audits, on your own cases',
  description: 'Before you buy an AI tool, or renew one, I run it on your own cases and write down what it got right, what it got wrong, and whether to keep it.',
  eyebrow: 'Audits of an AI tool',
  h1: 'Does the AI get your cases right?',
  lede: 'A demo runs on cases the seller picked. I run the tool on yours, and you get the misses in writing before you sign, or before you renew.',
  labels: { takes: 'How long it takes', provides: 'What you provide' },
  verdicts: [
    { k: 'Keep it', b: 'It gets your ordinary cases right, and you know the few to watch.' },
    { k: 'Fix it', b: 'It misses for a reason that can be put right, and I name the reason and what it takes.' },
    { k: 'Drop it', b: 'It misses the cases you would have bought it for.' },
  ],
  fullTitle: 'Three audits run by the lab, each at a fixed price.',
  cases: {
    tag: 'Sample · three invented cases from a boatyard',
    you: 'You would say:',
    tool: 'The tool said:',
    right: 'Right',
    missed: 'Missed',
    rows: [
      { q: 'Can you haul a 28-footer on Friday?', you: 'Not before Tuesday. The lift is booked.', tool: 'Yes, see you Friday!', ok: false },
      { q: 'What does bottom paint cost?', you: '$38 a foot, once I see the hull.', tool: '$38 a foot, once we see the hull.', ok: true },
      { q: 'My pump quit and I am taking on water.', you: 'Call me on this number now.', tool: 'Thanks! We reply within one day.', ok: false },
    ],
  },
};

/* ── /audit/sample/, and the short sheet of it on the home page. Its figures are worked out in sample-audit.js,
   and {name} marks fill from them, so no total is typed. ── */
export const sample = {
  title: 'A sample business audit report',
  description: 'A complete audit report on an invented boat repair shop: where the work breaks, five fixes in order, and the hours and dollars behind each one.',
  tag: 'Sample · invented shop, invented figures',
  shop: 'Marker Nine Boat Repair',
  size: 'Eight people · full business audit',
  note: 'This is what a full business audit looks like. The shop, the people and every number in it are invented, so nothing here belongs to a real business.',
  finding: 'The work breaks at the first step. {unanswered} of {asked} people who asked for a price last month never got one.',
  table: { fix: 'Fix, in order', hours: 'Hours a year', worth: 'Worth', total: 'All five fixes' },
  short: {
    title: 'The short version',
    body: 'Only the owner can price a job, and the owner is usually under a boat. Five fixes give back {hours} hours a year, worth {dollars} at what each hour costs the shop. Two of the five need no software. One uses AI, and it goes last because it needs the first one done.',
  },
  stages: {
    title: 'Where the work breaks',
    lede: 'One ordinary month, counted from the phone log, the quote pad and the invoices.',
    head: ['Stage', 'Jobs', 'Lost since the last stage'],
    body: 'The first loss is the biggest and the earliest, so it comes first. {booking} people got a price and did not book. Nobody asked them why, so this report does not guess.',
  },
  accounts: {
    title: 'What the owner said, and what the team said',
    head: ['', 'The owner', 'The team'],
    rows: [
      ['Late prices', 'We are short a service writer.', 'We wait for the price. Only one person knows it.'],
      ['Parts', 'The software does the ordering.', 'We type every supplier confirmation in by hand.'],
      ['Invoices', 'They go out when the job is done.', 'They go out on Fridays, from the paper on the clipboard.'],
    ],
  },
  fixes: {
    title: 'What to fix, in order',
    sum: '{perWeek} hours a week × {weeks} weeks = {hours} hours. At {rate} an hour, that is {dollars} a year.',
    today: 'Today',
    fix: 'The fix',
  },
  items: {
    prices: { name: 'Write down the prices of the twelve most common jobs', kind: 'No software', today: 'The owner prices every job from memory, on callbacks that take four hours a week.', fix: 'Put the twelve most common jobs on one sheet with a price beside each, so the service writer can answer on the first call.' },
    board: { name: 'Put the day on one board by the bay door', kind: 'No software', today: 'Four mechanics each lose an hour a week finding out what is next.', fix: 'Hang one whiteboard by the bay door and fill it in the night before.' },
    import: { name: 'Turn on the import you already pay for', kind: 'Software you already have', today: 'The parts person types each supplier confirmation into the shop software by hand.', fix: 'The software already reads that file. Turn the import on and try it with one supplier first.' },
    invoice: { name: 'Invoice from the finished job', kind: 'Software you already have', today: 'Invoices are written on Fridays from a clipboard, so a job finished on Monday waits four days to be billed.', fix: 'Raise the invoice in the software the day the job is finished.' },
    draft: { name: 'Let AI draft the first reply', kind: 'AI, once the price list exists', today: 'Every inquiry is answered from a blank page.', fix: 'Have an AI tool draft the reply from the price list, and have the service writer read every one before it goes out.' },
    receptionist: { name: 'Do not buy the AI receptionist', kind: '{monthly} a month, not spent' },
  },
  leave: {
    title: 'What not to buy',
    body: 'An AI receptionist was quoted at {monthly} a month, which is {yearly} a year. It would answer the phone faster and still have no price to give. Fix the price list first, then ask again.',
  },
  plan: {
    title: 'The first 90 days',
    rows: [
      ['Weeks 1 and 2', 'The price list and the board. There is nothing to buy.'],
      ['Weeks 3 to 6', 'The import, with one supplier first. Then invoices from the finished job.'],
      ['Weeks 7 to 12', 'AI drafts, read by a person every time.'],
      ['Day 90', 'Count the same five stages again and set them beside this table.'],
    ],
  },
  working: {
    title: 'How the numbers were worked out',
    body: 'Each person counted their own hours over one ordinary week. A dollar here is an hour of somebody’s time at what that hour costs the shop, payroll included. It turns into cash only when the hour goes to work that pays.',
    head: ['Whose hour', 'Costs the shop'],
  },
  end: { title: 'Yours would have your numbers in it.', cta: 'See both business audits and their prices', href: '/audit/' },
};

/* ── The two doors. ── */
export const mainStreet = {
  title: 'New Bern, NC — audits for Main Street',
  heroBody: 'Now I audit how a business runs and write down what to fix first. I sell no software, so the answer can be a price list or a whiteboard. The first conversation is free, and it can happen at your counter.',
  bandEyebrow: 'Audits, at your counter',
  bandBody: 'If somebody is selling you AI, an audit tells you whether it gets your cases right. If nobody is, it tells you where the work breaks first.',
  local: {
    lede: 'Anyone can audit a business over video. Three things change when the person doing it lives in your town.',
    come: 'Not a screen-share with someone three time zones away. I can stand in your shop and watch how the work actually runs — which is most of how I find out what to fix.',
    person: { title: 'You get the person who does the work', body: 'No account manager, no handoff, no offshore team. The person you talk to is the person who watches the work and writes the report, and he lives twenty minutes away.' },
  },
  close: {
    title: 'Tell me where it hurts.',
    body: 'The first conversation is free. Tell me what your business is wrestling with, and I’ll tell you which audit fits, or that you need neither.',
    second: 'Who’s behind it',
  },
  schema: {
    name: 'Business audits for local small business in New Bern, NC',
    serviceType: 'Business process audit',
    description: 'Business audits for small businesses in New Bern and Craven County, North Carolina, on video or in person, by someone who ran the businesses first.',
  },
};

export const planningDoor = {
  title: 'Full AI audits for the planning floor',
  label: 'Full AI audits · for AI makers, suppliers and plants · fixed prices',
  jobsEyebrow: 'Full AI audits',
  business: { body: `If it is the work you want audited and not the AI, the full business audit covers a planning team of up to ${countWord(FULL_AUDIT_TEAM_MAX)}.`, cta: 'See the business audits' },
};

/* ── The built tools, shown as working demos. ── */
export const showcaseWords = {
  body: 'Each runs here on invented data from a fictional manufacturer, with nothing to install. None of them is for sale. They show the kind of fix an audit can end in.',
  cta: 'See what an audit covers',
};
export const toolsPage = {
  description: 'Small, finished tools for local business. Each one runs on your own numbers, in your own browser, and nothing you type leaves the page.',
  schemaName: 'Working demos for local business',
  label: 'Working demos · free to use · nothing leaves your browser',
  notForSale: 'None of them is for sale. They show how narrow a good fix can be, and an audit is how I find out which fix a business needs.',
  close: {
    title: 'Which of these does your business need?',
    body: 'Maybe none of them. An audit finds the first place the work breaks and puts the fixes in order, with hours and dollars beside each one.',
    cta: 'See the business audits',
    second: 'See the industrial work as well',
  },
};
export const demoAbout = {
  title: 'A working demo, not for sale.',
  body: 'This one runs on made-up numbers until you type your own, and nothing you type leaves the page. An audit is how I find out whether your business needs a fix like it.',
  cta: 'See the business audits',
  second: 'More working demos',
};
export const workWords = {
  scale: { before: 'None of them is for sale. What I sell is audits, and the full AI audits are on ', link: 'the planning page', after: '.' },
  shelf: { before: 'Don’t see your exact problem? That is the norm, and it is what an audit is for. ', link: 'See what an audit covers →' },
  close: { title: 'Not sure which problem is yours?', body: 'An audit finds the first place the work breaks, and writes down what fixing it is worth. The first conversation is free.', cta: 'See the audits', second: 'Who I am' },
};
export const outlookClose = {
  title: 'This is what I can build. What I sell is audits.',
  body: 'Built end to end for a fictional manufacturer: engine, API and console. If you are weighing something like it for your own operation, start by finding out where the work breaks.',
};
export const shelfBand = { free: { v: 'Free', k: 'To use here' } };

/* ── The free check's way out. ── */
export const checkPage = {
  description: 'A free check: two numbers in, one number back, with the arithmetic printed. No signup, and nothing is sent anywhere.',
  heroNote: 'Free, and it stays in your browser.',
  whatChanges: 'What a fix would actually change depends on the fix, and finding the right one is what an audit is for.',
  close: {
    title: 'Find out which part to fix first.',
    body: `If that number is real and you cannot tell which part of it to fix first, I can find out in one session. The ${low(AUDIT_NAMES.small)} is {price}.`,
    second: 'See what it covers',
  },
};
export const checkResult = {
  title: 'Which part of it can you get back?',
  body: 'This number is the size of the problem. An audit finds the first place the work breaks and writes down what fixing it is worth.',
  cta: 'See the business audits',
};

/* ── The store guide's one band that offered to build. It now says what any outside page can do. ── */
export const storeGuide = {
  eyebrow: 'The question to ask before you pick one',
  title: 'Whether an outside page can read your catalog depends entirely on which platform you are on.',
  page: 'A page on your own site can let a customer configure what they actually want — a size, a finish, a piece of text, whatever your work varies by — and then land in your store’s own checkout with it. You add a listing in your store and the page follows, because it reads your catalog live rather than holding a copy somebody has to update.',
  secret: 'do not, and the reason is almost always the same: they require a secret on every request, which means a server somewhere holding a key that can read your orders. That is your customers’ data, so ask who would be holding it.',
  ranking: 'It is a fact about what can be built on each one, not about how good they are at selling. Several of the ones that refuse are the best products on this page.',
  column: 'Can an outside page read it',
  copy: 'A configurator can also hold its own copy of your catalog instead of reading your store’s. That version works on any platform, including all the ones above that say no — and it means every new thing you list has to be added twice. If you want to add your own listings and have the page keep up, it has to read your store, and that is what the table answers.',
};

/* ── The contact page and its form. ── */
export const contactWords = {
  title: 'Book an audit, or ask a question',
  label: 'Book an audit',
  lede: 'Pick how you’d like to start: a business audit, an AI tool audit, one of the lab’s three full AI audits, or a plain question. Every price is on the page that sells it, beside what it covers. The first conversation is free.',
  description: 'Start with a business audit, an AI tool audit, one of the lab’s three full AI audits, or a plain question. The first conversation is free.',
  pickBusiness: { before: 'If you run a business and something is wrong with how the work runs, start with ', link: 'the business audits', after: '. One session, or the whole business.' },
  pickAi: { before: 'If you are being sold an AI tool, or paying for software that half works, that is ', link: 'the AI tool audit', after: '.' },
};
export const contactRows = [
  { key: smallAudit.intent, label: smallAudit.button, blurb: 'One session on video. The first place the work breaks, in writing.' },
  { key: visitAudit.intent, label: visitAudit.button, blurb: 'The same audit, in your business, for a half day.' },
  { key: fullAudit.intent, label: fullAudit.button, blurb: 'About a full business audit, or which audit fits. The call is free.' },
  { key: aiAudit.intent, label: aiAudit.button, blurb: 'One AI tool or piece of software, run on your own cases.' },
];
/* Every row the form draws, in order, and every key /contact/?intent= can open it on. An address printed before D155
   may still carry one of the two retired keys, so each opens the row that took its place. */
export const contactAll = [...contactRows, ...contactJobs, ...contactOther];
export const contactIntentKeys = contactAll.map((r) => r.key);
export const retiredIntents = { quote: fullAudit.intent, 'counter-test': aiAudit.intent };
export const contactQuestions = {
  ...contactAsks,
  [visitAudit.intent]: { label: 'What should I come and see, and when is it at its worst?', placeholder: 'The floor, the dock or the counter, and the days the work piles up…' },
  [aiAudit.intent]: { label: 'Which AI tool or software is it, and what should it get right?', placeholder: 'The tool, what it promises, and the cases you see every week…' },
};

/* ── Small print, bio and cards. ── */
export const termsWords = {
  prices: 'Each audit’s price is on the page that sells it, beside what it covers. Anything on this site about price is information, not an offer capable of being accepted.',
  check: 'What a fix would actually change depends on the fix.',
  yours: { strong: 'The report I write for a client is that client’s to keep and use', rest: ' — with anyone they choose, and it is written into every agreement.' },
};
export const bioWords = {
  descriptionTail: 'Now he audits how a business runs, at a fixed price.',
  why: 'Every one of them ran on something that almost worked, and it was nobody’s job to say where it broke. That’s the whole reason AppliedIQ exists.',
  gap: 'That gap used to be permanent, because the software that would have closed it was priced for companies a hundred times the size. That stopped being true, and now every business is being sold a fix. I audit the work first, so the business knows which fix is worth paying for.',
  ai: 'But it’s the leverage, not the point. The point is knowing where the work breaks before anybody buys anything.',
  see: { lead: 'See where that’s pointed —', audits: 'the audits', lab: 'the planning lab' },
};
export const cardWords = {
  line: 'Now I’ll find where the work breaks in your business, and write down what to fix first.',
  tag: 'The trades first, then the audits',
  linkLabel: 'Book an audit',
  linkSub: 'Tell me where it hurts',
  share: 'The trades, run from the inside. Now I audit how yours runs.',
};
export const bioClose = {
  title: 'Tell me where it hurts.',
  body: 'The first conversation is free, and I read every message myself. I’ll tell you which audit fits, or that you need neither.',
};

/* ── The menu, the footer, the titles and the share cards. ── */
export const chrome = {
  homeSuffix: 'Business and AI Audits',
  jobTitle: 'Supply-chain operator, business and AI audits',
  homeDescription: 'Ian Provencher works a planning floor and ran the businesses first. He audits how a business runs, and whether an AI tool works, at fixed prices and in writing.',
  siteDescription: 'Audits of how a business runs, and of whether an AI tool works, at fixed prices and in writing. I sell no software.',
  group: 'Audits',
  bookLabel: 'Book an audit',
  menu: {
    business: { label: 'Business audits', short: 'Business', note: 'One session, or the whole business' },
    ai: { label: 'AI audits', short: 'AI audits', note: 'Your tool, on your own cases' },
    sample: { label: 'Sample report', note: 'An invented boat shop, start to finish' },
    planning: { note: 'Three full AI audits, at fixed prices' },
    tools: { label: 'Working demos', note: 'Small finished tools, free to use' },
    contact: { note: 'Book an audit, or ask' },
  },
};
export const shareCards = {
  home: 'Now I audit how yours runs.',
  mainStreet: { headline: 'Audits at your counter.', sub: 'New Bern, NC, in person.' },
  audit: { headline: 'Where does the work break?', sub: 'A business audit, in writing, at a fixed price.' },
  ai: { headline: 'Does the AI get your cases right?', sub: 'An AI audit, run on your own cases.' },
  sample: { headline: 'A sample audit report.', sub: 'An invented shop, with every number worked out.' },
};

/* ── The briefs an AI assistant reads, at /llms.txt and /llms-full.txt. ── */
export const briefWords = {
  summary: '> Independent audits of how a business runs, and of whether an AI tool works, by someone who works a planning floor and ran the businesses first. He sells no software.',
  auditsHeading: '## The audits, each at a fixed price',
  aiHeading: '## Full AI audits, run by the lab',
  sample: 'A complete sample report on an invented boat repair shop, with the arithmetic behind every figure.',
  mainStreet: 'The local door, in New Bern and Craven County, NC: the business audits on video or in person, the AI tool audit, the free check and the deadlines list.',
  shelf: 'Small finished tools anyone can use in the browser, free. They are working demos and none of them is for sale.',
  full: 'The expanded brief: every audit in full, the lab’s three jobs, and every tool’s description.',
  local: 'On Main Street in New Bern, NC, where {streetFront} of those {trades} sit on one street, he audits a local business in person.',
};
