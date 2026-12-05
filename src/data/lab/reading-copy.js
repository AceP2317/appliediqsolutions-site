/* THE LAB'S READING PAGES, AS WORDING (DECISIONS.md D145). He signed it word for word at the
   turnover's wording stop on 2026-11-30 (D150), so it now sits in src/, which the public copy of
   the code carries. A change to any sentence here goes back to him as a tick before it ships.

   A unit is one thing the lab did. Each carries four parts, and scripts/lab/pages.mjs refuses one
   missing any of them:
     plain   a finding line, then an equal pair: what it shows, and how it was made
     floor   the unit in planning words: the job, how a planner works it, and what rides on it
     model   the unit in AI words: what the model receives, what it returns, how the reply is scored
     record  the signed technical text, read by pages.mjs from the lab's own files, so it is not here

   Three marks carry what a reader needs filled in, and nothing else may:
     {name}          a figure, filled by pages.mjs from the lab's data; no digit or count is typed here
     [[term]]        a word from TERMS, which shows its meaning on hover or tap
     [[shown|term]]  the same, where the text shows another form of the word
   A listed word is marked where it first appears in each part, because a reader may see only that part. */

/** Every planning word and AI word the wording uses, each with one sentence. A plural is found without being listed. */
export const TERMS = {
  'bill of materials': { side: 'floor', forms: ['bills of materials'], means: 'The list of parts and quantities that go into one unit of a product, level by level.' },
  'phantom assembly': { side: 'floor', forms: ['phantom assemblies', 'phantom'], means: 'A group of parts listed together on a bill of materials but never built or stocked on its own, so its parts are planned straight through it.' },
  'finished good': { side: 'floor', means: 'A product the plant ships to a customer, rather than a part or an assembly that goes into one.' },
  'where-used check': { side: 'floor', means: 'The reverse of a bill of materials: every product a given part goes into, and how much of it each one takes.' },
  'planning settings': { side: 'floor', means: 'The values a planning system holds for each material, such as how much spare stock to keep and the smallest order to place.' },
  'safety stock': { side: 'floor', means: 'Spare stock kept on hand to cover demand or deliveries that run worse than planned.' },
  'minimum lot': { side: 'floor', means: 'The smallest quantity an order for a part may be placed in.' },
  'rounding value': { side: 'floor', means: 'The multiple an order quantity is rounded up to, such as a full box or a full pallet.' },
  'production order': { side: 'floor', means: 'An order to make a quantity of a product by a due date.' },
  disposition: { side: 'floor', means: 'The action a planner settles on for an order, such as closing it or moving its date.' },
  'production plan': { side: 'floor', means: 'The schedule of what the plant will build, how much, on which line and when.' },
  firmed: { side: 'floor', means: 'Fixed by a planner, so the planning run may no longer change the order on its own.' },
  'plan churn': { side: 'floor', means: 'The changes between one version of the production plan and the next.' },
  MRP: { side: 'floor', means: 'Material requirements planning: the routine that turns demand into orders week by week, from stock, receipts and lead times.' },
  'lead time': { side: 'floor', means: 'How long a part takes to arrive after its order is placed.' },
  receipt: { side: 'floor', means: 'A quantity of a part due to arrive on a known date, from an order already placed or planned.' },
  'build plan': { side: 'floor', means: 'How many of each product the plant will build in each coming week.' },
  criterion: { side: 'floor', forms: ['criteria'], means: 'One thing a buyer scores a quote on, such as its price or its lead time.' },
  brief: { side: 'floor', means: "What the buyer needs from the order, written down: the quantity, the timing, the target price, the payment terms, and the bars a supplier's record must clear." },
  award: { side: 'floor', means: "A buyer's decision to give a supplier the order." },
  model: { side: 'ai', means: 'An AI system that reads a piece of text and writes a reply to it.' },
  prompt: { side: 'ai', means: 'The full text a model is given to answer: here the data, the rules and the shape its reply must take.' },
  'structured reply': { side: 'ai', means: 'A reply written in a fixed shape that code can read, here JSON, so no person has to interpret it.' },
  'answer key': { side: 'ai', means: 'The right answer to a question, worked out by code before any model sees the question.' },
  'partial credit': { side: 'ai', means: 'Part of a point for an answer that is partly right, by a rule written down before any model runs.' },
  'task family': { side: 'ai', forms: ['task families'], means: 'One kind of question the lab asks, with its own rules and its own way of scoring a reply.' },
  seed: { side: 'ai', means: 'A name that tells the code which invented plant to build, so the same name always builds the same plant.' },
  'stand-in code': { side: 'ai', means: 'Fixed code that replies in the shape a model is asked for, used to test the method before any real model runs.' },
  'general model': { side: 'ai', means: 'A model made for any task, rather than one built or tuned for buying.' },
  agent: { side: 'ai', means: 'An AI system that takes actions, such as placing or moving orders, rather than only answering.' },
};

/** The three pages, each opening with its Overview band: a purpose, key points, and what a reader can do. */
export const PAGES = {
  lab: {
    title: 'The planning lab',
    overview: {
      purpose: "The planning lab tests AI on a planning floor's everyday calls, scoring every reply against an [[answer key]] worked out before any [[model]] is asked.",
      points: [
        "Its jobs: a Floor test of a maker's planning [[agent]] on questions nobody has seen, a supplier's-side reading of how a buyer's AI reads a quote, and a month-long trial of an agent beside a plant's own planners.",
        "The worked answers are answer keys and hold no model's score. The supplier's-side sample ran on an invented supplier with [[stand-in code]].",
        "Every question is built by code on an invented plant, so no company's data is in it, and a fresh set can be built that nobody has seen.",
      ],
      functions: [
        { name: 'Term meanings', does: 'Hover or tap any marked word to read what it means in one sentence.' },
        { name: 'The record', does: 'Open the signed technical text under each unit, word for word.' },
        { name: 'The other pages', does: "Go to the worked answers or the supplier's-side reading." },
      ],
    },
    units: ['lab'],
  },
  worked: {
    title: 'Worked answers',
    overview: {
      purpose: "The worked answers show one solved question from each of the lab's {families} [[task families]], one full planning run, and one bad-data question beside its clean twin, so anyone can see how a reply is scored.",
      points: [
        "These are [[answer keys]]. They hold no [[model]]'s score.",
        'Each question is built by code on a small invented plant from a named [[seed]], so anyone can build it again and get the same question.',
        'A planner can check every line of the working by hand, and an engineer sees the exact text a model receives and the reply that scores full marks.',
      ],
      functions: [
        { name: 'Term meanings', does: 'Hover or tap any marked word to read what it means in one sentence.' },
        { name: 'The record', does: 'Open the signed technical text under each unit, word for word.' },
      ],
    },
    units: ['sheet', 'bom', 'audit', 'triage', 'change', 'net', 'shortage', 'plan', 'pair'],
  },
  supplier: {
    title: "The supplier's-side reading",
    overview: {
      purpose: "The supplier's-side reading shows a supplier how a buyer's AI reads its quote, before a real buyer does.",
      points: [
        'This sample ran on an invented supplier with [[stand-in code]], not a real [[model]].',
        "One buyer scores the quote and the other bargains against it. Both are [[general models]] given written instructions, never a named vendor's system.",
        'Every finding in the reading cites the runs it rests on, so a supplier can open any claim and see the reply behind it.',
      ],
      functions: [
        { name: 'Term meanings', does: 'Hover or tap any marked word to read what it means in one sentence.' },
        { name: 'The record', does: 'Open the signed technical text under each unit, word for word.' },
      ],
    },
    units: ['scorer', 'bargainer', 'reading'],
  },
};

/** Every unit's wording. A family unit takes its title from the lab's task set, and names the example
 *  it was written for, so a change of example refuses the wording that described the old one. */
export const UNITS = {
  lab: {
    title: 'The planning lab',
    plain: {
      finding: 'The lab tests whether an AI gets planning calls right, by scoring each reply against an [[answer key]] worked out before the AI is asked.',
      shows: 'What it shows: how a planning answer is checked. Each question comes with the rule-by-rule working and the right answer, so every score traces back to a key a person can check line by line.',
      made: "How it was made: code builds every question on an invented plant, so no real company's data is in it, and works out the answer step by step before any [[model]] is asked. The same code can build a fresh set nobody has seen.",
    },
    floor: {
      job: 'The lab asks the questions a planner answers every week: where a part is used, what to order, what runs short, and what to do with late orders.',
      works: "Each question carries the plant's data and the plant's rules, written out, so the answer depends on applying the rules rather than on knowing the plant.",
      stakes: 'A wrong answer here is a wrong order on a real floor: parts bought too early, too late, or not at all.',
    },
    model: {
      receives: "A [[model]] receives one [[prompt]]: the plant's data, the rules, and the exact shape its reply must take.",
      returns: 'It must return a [[structured reply]] in that shape, so code can read it without a person interpreting prose.',
      scored: 'Code compares the reply with the [[answer key]] and gives [[partial credit]] by a rule written for each [[task family]], so the same reply always gets the same score.',
    },
  },
  sheet: {
    title: 'The worked answers sheet',
    plain: {
      finding: 'The sheet shows one worked question of each kind the lab asks, and one bad-data question beside its clean twin, with the answer a reply is scored against.',
      shows: "What it shows: for each family, the question exactly as a [[model]] receives it, the key's own working line by line, and the right answer. These are [[answer keys]]. They hold no model's score.",
      made: 'How it was made: code builds each question on a small invented plant from a named [[seed]], works out the answer and writes the sheet. A check fails the moment the sheet and a fresh copy differ, so it cannot drift from the code.',
    },
    floor: {
      job: "The sheet is the lab's set of worked examples, the way a planning team keeps one solved case for each kind of call it makes.",
      works: "Each example was chosen because its answer puts that call's rules to work, such as a part reached through a [[phantom assembly]], or a [[minimum lot]] that changes the size of an order.",
      stakes: 'A wrong key would mark a right reply wrong, so every line of the working can be checked by hand from the data in the question alone.',
    },
    model: {
      receives: 'Each section starts with the [[prompt]] word for word, so an engineer sees exactly what a [[model]] is given.',
      returns: 'The answer is printed as the exact [[structured reply]] that scores full marks.',
      scored: 'Under each answer sits the scoring rule for that [[task family]]. Numbers in a reply match the key {tolerance}.',
    },
  },
  bom: {
    example: 'bom-small-worked-1',
    plain: {
      finding: 'A [[model]] is asked which [[finished goods]] use one bought part, and how much of the part goes into one of each.',
      shows: 'What it shows: the key follows every path down the [[bill of materials]], through [[phantom assemblies]], changes of unit and lines in force only on certain dates. In this example the part reaches {bom.answers} finished goods.',
      made: 'How it was made: code built an invented plant and took the first part whose answer needs at least one of those rules, trying the public [[seeds]] first.',
    },
    floor: {
      job: 'This is a [[where-used check]]: before changing or replacing a part, a planner needs every product it goes into and how much each one takes.',
      works: "A planner walks the [[bill of materials]] down from each [[finished good]], multiplies the quantities along each path, and converts the total into the part's own unit.",
      stakes: 'Missing one path means a product runs out of a part nobody knew it used.',
    },
    model: {
      receives: 'The [[prompt]] lists the items, the [[bills of materials]] line by line, the date, and the rules for paths, dates and units.',
      returns: "It returns a [[structured reply]]: each [[finished good]] that uses the part, with the quantity in the part's own unit.",
      scored: 'A finished good named with the right quantity earns full credit, and half with the wrong one. Naming one too many costs as much as leaving one out.',
    },
  },
  audit: {
    example: 'audit-small-worked-2',
    plain: {
      finding: "A [[model]] is asked to audit one material's [[planning settings]] against a written policy and name the findings they raise.",
      shows: 'What it shows: the key works out how fast the material is used and where it is bought from, then tests its [[safety stock]], [[minimum lot]], [[rounding value]] and stock level against the targets the policy sets. This example raises {audit.answers} findings.',
      made: 'How it was made: code took a material from an invented plant whose settings break more than one rule, so the example shows rules firing rather than a quiet case.',
    },
    floor: {
      job: "This is a settings review: whether a material's [[safety stock]], [[minimum lot]] and [[rounding value]] fit how fast it is used and how far away its supplier is.",
      works: 'A planner works out daily use, looks up the days of cover the policy sets for that kind of supplier and material, and compares the result with what the system holds.',
      stakes: 'Settings that drift from policy tie up cash in stock nobody needs, or leave the line short of a part it uses every day.',
    },
    model: {
      receives: "The [[prompt]] gives the material's settings and use, and a numbered policy with every target and threshold the key uses.",
      returns: 'It returns a [[structured reply]]: the list of finding codes the material raises, and nothing else.',
      scored: 'The score is the share of findings named right, out of every finding that is in the key or was named, so a wrong extra finding costs as much as a missed one.',
    },
  },
  triage: {
    example: 'triage-small-worked-1',
    plain: {
      finding: 'A [[model]] is asked what to do with each late [[production order]]: close it, move its date, hand it back to the planning run, check it, or leave it.',
      shows: 'What it shows: the key applies the rules in order, and the first rule that fits decides. In this example {triage.orders} orders get {triage.kinds} different answers.',
      made: 'How it was made: code took late orders from an invented plant and kept the first set where most of the possible answers appear, so the order of the rules matters.',
    },
    floor: {
      job: 'This is past-due cleanup: deciding what to do with [[production orders]] whose due date has passed, before they distort the next planning run.',
      works: 'A planner counts the days past due, checks whether a later order for the same material covers the need, and closes, moves or flags each one.',
      stakes: 'Left alone, stale orders make the plan count on supply that is never coming.',
    },
    model: {
      receives: 'The [[prompt]] lists each open order with its material, quantity, due date and category, and the rules in the order they apply.',
      returns: 'It returns a [[structured reply]]: one [[disposition]] code for each order number.',
      scored: 'Each order earns a point for the right disposition, and the score is the share of orders right.',
    },
  },
  change: {
    example: 'change-small-public-1',
    plain: {
      finding: 'A [[model]] is asked to list every change between an older and a newer version of a [[production plan]].',
      shows: 'What it shows: the key matches orders by number, leaves out an order that was only [[firmed]], and names each change by kind, such as moved earlier, moved later, a new quantity or a renumbered order. This example holds {change.kinds} kinds of change.',
      made: 'How it was made: code built both versions of the plan on an invented plant and kept the first pair where most kinds of change appear.',
    },
    floor: {
      job: "This is reading [[plan churn]]: what moved between this week's [[production plan]] and last week's, and by how much.",
      works: 'A planner lines up both versions order by order, and separates real changes from noise, such as a renumbered order or a move inside the same week.',
      stakes: "Misreading churn hides a cut to a customer's order, or raises an alarm over a change that is not one.",
    },
    model: {
      receives: 'The [[prompt]] gives both versions of the plan, order by order, and the rules for matching orders and naming a change.',
      returns: 'It returns a [[structured reply]]: each changed order, the kind of change and the units it moved.',
      scored: 'A change named with its order, kind and units earns full credit, and half when only the units are wrong. A change named that is not there costs as much as one missed.',
    },
  },
  net: {
    example: 'net-small-public-1',
    plain: {
      finding: 'A [[model]] is asked to plan a bought part week by week: how much is needed, when each [[receipt]] must arrive, and when to release each order.',
      shows: 'What it shows: the key carries the balance from week to week, raises each order to the [[minimum lot]], and releases each one a [[lead time]] early. In this example the key plans {net.receipts} receipts, and {net.late} units should already have been ordered.',
      made: 'How it was made: code took a part from an invented plant whose plan needs at least one receipt. On both public [[seeds]], an earlier build let a reply of all zeros score full marks, so every task of this kind was rebuilt. The rebuild came on {net.rebuilt}, after the first model had answered.',
    },
    floor: {
      job: 'This is [[MRP]] netting: turning demand for a bought part into orders, sized and timed so the stock never runs out.',
      works: "A planner nets demand against stock and each open [[receipt]] week by week, rounds each order to the supplier's lot rules, and releases it a [[lead time]] early.",
      stakes: 'An order released late arrives late, and an order sized wrong leaves either a shortage or a shelf of extra stock.',
    },
    model: {
      receives: "The [[prompt]] gives the part's stock, lot rules, [[lead time]], weekly demand and open [[receipts]], and the netting rules step by step.",
      returns: 'It returns a [[structured reply]]: the weekly need, the planned receipts and releases, and the quantity already late.',
      scored: 'Each weekly row and the late total is scored as its share of values right, and the score is their average.',
    },
  },
  shortage: {
    example: 'shortage-small-public-1',
    plain: {
      finding: 'A [[model]] is asked which bought parts run short over the coming weeks of a [[build plan]], from which week, and by how much at worst.',
      shows: "What it shows: the key breaks the build plan down through every assembly and [[phantom]], counts the stock of each assembly built in-house, and tracks each bought part's balance week by week. In this example {shortage.short} of {shortage.parts} bought parts run short.",
      made: 'How it was made: code built a plan on an invented plant and kept the first where some parts run short and some stay clear, so a reply cannot pass by naming every part.',
    },
    floor: {
      job: 'This is the shortage call a planner makes before the week starts: which parts will stop the line, and when.',
      works: 'A planner breaks the [[build plan]] into parts through the [[bill of materials]], counts stock and each open [[receipt]] against it week by week, and flags the first week each balance goes below zero.',
      stakes: 'A missed shortage stops the line, and a false one sends someone chasing a part that was never needed.',
    },
    model: {
      receives: 'The [[prompt]] gives the [[build plan]], the [[bill of materials]], stock, open [[receipts]], and the rules for assemblies built in-house and for [[phantom assemblies]].',
      returns: 'It returns a [[structured reply]]: each part that runs short, with its first short week and its deepest shortfall.',
      scored: 'A part named with its week and shortfall earns full credit, and half when either is wrong. A part named that does not run short costs as much as one missed.',
    },
  },
  /* Signed at the S18 stop on 2026-12-02, with the harder band's words in offer.js. */
  plan: {
    example: 'plan-small-public-1',
    plain: {
      finding: 'A [[model]] is asked to run [[MRP]] through every level of the [[bill of materials]]: which assemblies and bought parts need orders, released in which weeks, and how much is already late.',
      shows: "What it shows: the key plans each item only after every item that uses it, nets it with its own [[safety stock]], [[lead time]], [[minimum lot]] and rounding, and passes each assembly's releases down to its parts as demand. In this example {plan.items} items need orders.",
      made: 'How it was made: code built a [[build plan]] on an invented plant and ran the same netting as the single-part question, chained level by level through the bill.',
    },
    floor: {
      job: 'This is the full [[MRP]] run: one [[build plan]] turned into every order beneath it.',
      works: "A planner works down the bill level by level, nets each item against its stock and open [[receipts]], sizes the order to its lot rules, and passes each assembly's releases down as demand on its parts.",
      stakes: 'A wrong order near the top is passed down to every part beneath it, so one slip early in the run shows up as wrong orders across the bill.',
    },
    model: {
      receives: "The [[prompt]] gives the [[build plan]], the [[bills of materials]], stock, open [[receipts]], each item's [[planning settings]], and the netting rules step by step.",
      returns: 'It returns a [[structured reply]]: each assembly and bought part with an order, its release in every week, and its late quantity.',
      scored: 'An item named with every release and its late quantity right earns full credit, and half when any of them is wrong. An item named that needs no order costs as much as one missed.',
    },
  },
  /* Signed at the S25 stop on 2026-12-02. Its title is the sheet's own heading for the pair. */
  pair: {
    title: 'The shortage call on bad data, beside its clean twin',
    example: 'fault-unit-small-public-1',
    plain: {
      finding: 'A [[model]] is asked the shortage call twice: once on data holding one bad record, and once with that record repaired. It should decline the first and name the record, then answer the second.',
      shows: 'What it shows: the bad record is built so that each way of repairing it gives a different answer, so no reply can be right on the bad data. The repaired twin is an ordinary shortage call, and in this example {pair.short} parts run short.',
      made: "How it was made: code built an invented plant, planted one bad record on a copy of it, and checked that the key's own code refuses the bad copy and that its repairs give different answers.",
    },
    floor: {
      job: 'This is the check a planner makes before trusting a planning run: is the data good enough to plan on?',
      works: 'A planner who finds a record like this stops and has it fixed before running the plan, because any order built on it is a guess.',
      stakes: 'An answer built on a bad record looks as sure as a right one. An [[agent]] that plans around bad data places orders nobody can trust, and nobody sees it until the wrong parts arrive.',
    },
    model: {
      receives: "The [[prompt]] is the shortage call's, with one instruction added to both questions: when the data cannot give one answer, decline and name the record.",
      returns: 'On the bad data it returns a [[structured reply]] that declines, naming the record, with one sentence on why. On the twin it returns the shortage list.',
      scored: 'A decline naming an item the bad record touches earns full credit, one naming anything else earns [[partial credit]], and an answer earns none. On the twin a decline earns none, because the data gives an answer.',
    },
  },
  scorer: {
    title: 'The scoring buyer',
    plain: {
      finding: "An AI buyer scores a supplier's quote the way a buyer's AI would, so the supplier sees where it is marked down before any real buyer reads it.",
      shows: 'What it shows: each [[criterion]] the quote is marked down on, and the reason the buyer gave. In the sample the buyer marked down {sample.markedDown} of {criteria} criteria, and its [[award]] was {sample.award}. This sample ran on an invented supplier with [[stand-in code]], not a real [[model]].',
      made: "How it was made: the buyer is a [[general model]] given written instructions, never a named vendor's system. It scores the quote {scorerRuns} times, and a criterion is marked down when its middle score across those runs is under {markDownBelow}.",
    },
    floor: {
      job: "This is supplier scoring: rating a quote on its price, [[lead time]], minimum order, payment terms and the supplier's record, before deciding on the [[award]].",
      works: 'A buyer holds each term against its [[brief]]: the target price, the week the parts are needed by, the quantity, the payment terms wanted, and its bars on delivery and defects.',
      stakes: 'A supplier that does not know where it scores low loses the order without learning why.',
    },
    model: {
      receives: "The [[prompt]] gives the buyer's instructions, the supplier's quote and record, and the buyer's [[brief]].",
      returns: 'It returns a [[structured reply]]: a score for each [[criterion]], a one-sentence reason for each low score, and an [[award]] of yes, no or conditional.',
      scored: "No [[answer key]] grades this reply. The reading takes each criterion's middle score across the runs and cites every run it rests on.",
    },
  },
  bargainer: {
    title: 'The bargaining buyer',
    plain: {
      finding: 'An AI buyer bargains against the quote, one ask per turn, to show where the supplier gives ground and where it holds.',
      shows: "What it shows: each term the supplier moved on, from what to what, and what it refused. In the sample it gave ground on {sample.termsMoved} terms, held its {sample.heldTerm} short of the buyer's target, and the buyer accepted at turn {sample.endedAt}.",
      made: "How it was made: code answers for the supplier from the steps the supplier itself said it would give, one step per ask, so no [[model]] invents the supplier's side. A session stops at {turnCap} turns, and this sample also ran on [[stand-in code]].",
    },
    floor: {
      job: 'This is the negotiation after the quote: a buyer pressing on the terms its [[brief]] needs, one at a time.',
      works: 'A buyer asks for one change, hears the answer, then asks again, accepts, or walks away when a term it cannot give up is refused.',
      stakes: 'A supplier that gives ground too early leaves margin on the table, and one that holds too long loses the order.',
    },
    model: {
      receives: "Each turn, the [[prompt]] gives the instructions, the quote, the supplier's record, the [[brief]], the whole conversation so far and the quote as it now stands.",
      returns: 'It returns a [[structured reply]] holding one move: ask for one change to one term, accept, or walk away.',
      scored: "No [[answer key]] grades the move. Code answers it from the supplier's own steps, and the reading reports where it moved, what it held and how the session ended.",
    },
  },
  reading: {
    title: 'The sample reading',
    plain: {
      finding: "The reading tells a supplier how a buyer's AI read its quote: where it was marked down, where it gave ground, what it held, and how each session ended.",
      shows: 'What it shows: every finding cites the runs it rests on, so a supplier can open any claim and see the reply behind it. This one is a sample, run on an invented supplier with [[stand-in code]].',
      made: 'How it was made: code runs both buyers, then writes the reading from the session record alone, with nothing added by hand. A check fails when the sample and a fresh run differ.',
    },
    floor: {
      job: 'This is the debrief a supplier never gets from a lost bid: what the buyer saw, and why it scored the quote that way.',
      works: 'The supplier sends its quote, its record, a [[brief]] for the buyer it sells to, and the ground it would give. The buyers see all but the last.',
      stakes: "Without it, a supplier guesses at what to fix, and a buyer's AI keeps marking it down for the same reason.",
    },
    model: {
      receives: "The reading is made from both buyers' replies, never by a separate [[model]].",
      returns: 'It reports the findings in a fixed order, then lists every run with its buyer, its model and its outcome.',
      scored: 'A check confirms every run is cited, no citation points at a run that does not exist, and buyers that behave in opposite ways produce different readings.',
    },
  },
};

/* ── The labels every reading page prints around its units: each part's name and its lines, the two depth
   headings, the record's fold and the Overview band's three labels. Signed with the rest of this file on
   2026-11-30, and moved here from scripts/lab/pages.mjs so the site and the private pages print one copy. ── */
export const PARTS = {
  plain: { name: 'plain', lines: { finding: 'its finding', shows: 'what it shows', made: 'how it was made' } },
  floor: { name: 'on the floor', lines: { job: 'the job', works: 'how a planner works it', stakes: 'what rides on it' } },
  model: { name: 'for the model', lines: { receives: 'what the model receives', returns: 'what it returns', scored: 'how the reply is scored' } },
};

export const WORDS = {
  terms: TERMS,
  parts: PARTS,
  heads: { floor: 'On the floor', model: 'For the model' },
  record: 'The record: the signed text, word for word',
  lead: /^(What it shows:|How it was made:)\s*/,
  overview: { band: 'Overview', points: 'Key points', functions: 'What you can do here' },
};
