/* THE LAB'S PUBLISHED RESULTS, read back. Pure: the site and the lab check hand it the records, so
   both run the same reading.

   scripts/lab/promote.mjs is the one way a record reaches src/data/lab/published/. A record holds one
   model's reply to each public task, carrying the fingerprint of the question it answered and the
   score it was given, and nothing else from the run. Each reply is scored again here and its
   fingerprint compared with today's question. Any difference is a problem, and the results page
   refuses to build on a problem. Nothing is dropped, because a dropped reply would change a published
   score without saying so.

   One reading reads one question set (src/data/lab/sets.js). Today's set is read from the top of the
   published folder, and each harder set from a folder of its own name inside it. A harder set's reply
   also says whether it was cut off. A cut-off reply carries no score and is not scored again, and a
   row's mean counts only the replies that were scored. A bad-data row also gives three counts, each over
   the questions of its half that drew a reply: faults declined naming the bad record, faults answered
   anyway, and clean twins declined. faultOutcome in tasks.js says which, and the scorer reads the same function.

   A model a paid lane calls has a row that says so. What the paid runs cost in all is never in a model's record: it
   sits in a record of its own, the paid spend record, which promote.mjs writes from the paid lanes' run files (D152,
   narrowing D150). Today's results refuse a paid row while that record is missing or unreadable, because the page
   says what the paid runs cost. */
import { questionHash, faultOutcome, PUBLIC_SEEDS, PRIVATE_SEED } from '../../data/lab/tasks.js';
import { set as setNamed, setOf, hostSeconds, DEFAULT_SET } from '../../data/lab/sets.js';
import { MODELS, MAKERS } from '../../data/lab/models.js';
import { LANES, paid, paidModel } from '../../data/lab/lanes.js';
import { CLAIMS } from '../../data/external-claims.js';

export const KIND = 'planning-lab published result';
/** The only fields a published reply carries. Nothing else in a run file crosses. */
export const FIELDS = ['model', 'served', 'task', 'family', 'size', 'seed', 'qhash', 'reply', 'score', 'day', 'startedAt'];
/** How a harder set's reply can have been cut off: at the reply limit, at its host's time limit, or by its host
 *  sooner, twice (cutOff in sets.js). */
export const CUTS = ['length', 'time', 'host'];
/** The kind of the paid spend record: each paid lane's spend, run count and call count, and nothing else. */
export const SPEND_KIND = 'planning-lab paid spend';
/** What the paid runs cost in all as the page prints it, or why the record cannot give it. spend: that record, or null. */
export function paidSpend(spend) {
  if (!spend) return { text: null, total: null, problems: ['there is no paid spend record, so the page cannot say what the paid runs cost'] };
  if (spend.kind !== SPEND_KIND || !spend.lanes || typeof spend.lanes !== 'object') return { text: null, total: null, problems: [`the paid spend record is not one (its kind is "${spend.kind}")`] };
  const problems = [];
  for (const [name, l] of Object.entries(spend.lanes)) {
    if (!Object.hasOwn(LANES, name) || !paid(LANES[name])) problems.push(`the paid spend record names "${name}", which is not a paid lane`);
    if (!(Number.isFinite(l?.spent) && l.spent >= 0 && Number.isInteger(l?.runs) && Number.isInteger(l?.calls))) problems.push(`the paid spend record's ${name} entry is not a spend, a run count and a call count`);
  }
  const total = Object.values(spend.lanes).reduce((a, l) => a + (Number.isFinite(l?.spent) ? l.spent : 0), 0);
  if (total < 0.005) problems.push(`the paid spend record adds to ${total} dollars, which prints as nothing`);
  return { text: problems.length ? null : `$${total.toFixed(2)}`, total, problems };
}
/** The fields a reply of this set carries: a set that counts a cut-off as asked adds cut, which is null on a scored reply. */
export const fieldsOf = (S) => (S.cutOffAsked ? [...FIELDS, 'cut'] : FIELDS);
export const STAND_IN = 'stand-in/';
/** The file a model's record is written to. */
export const recordFile = (model) => `${model.replace(/[^a-z0-9.-]+/gi, '_')}.json`;

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const mean = (xs) => (xs.length ? xs.reduce((a, x) => a + x.score, 0) / xs.length : null);
const byKey = (xs, keys, field) => Object.fromEntries(keys.map((k) => [k, mean(xs.filter((x) => x[field] === k))]));
/** A bad-data row's three counts, or null for a set whose kinds are not split into bad data and a clean twin. */
function faultCounts(S, read) {
  if (!read.some((r) => typeof S.kinds[r.family]?.faulted === 'boolean')) return null;
  // A reply cut off before it came back neither named, answered nor declined, so no count's denominator holds it.
  const half = (faulted) => read.filter((r) => r.score !== null && S.kinds[r.family]?.faulted === faulted);
  const bad = half(true), clean = half(false);
  const n = (xs, how) => xs.filter((r) => r.how === how).length;
  return { faulted: bad.length, clean: clean.length, named: n(bad, 'named'), answered: n(bad, 'answered'), wrongly: n(clean, 'declined') };
}

/** Why a model cannot be published on its maker's terms, or null: its maker needs a reading on publishing raw replies on file. */
export function readingFault(model, { models = MODELS, makers = MAKERS, claims = CLAIMS } = {}) {
  const entry = models.find((m) => m.id === model);
  if (!entry) return `${model} is not on the lab's model list`;
  const id = makers[entry.maker]?.claims?.replies;
  if (!id || !claims.some((c) => c.id === id)) return `${makers[entry.maker]?.name ?? entry.maker} has no reading of its terms on publishing a model's raw replies on file, so ${model} cannot be published`;
  return null;
}

/* A task is built the same way from its family, size and seed every time, so one build serves every read in a run. */
const tasks = new Map();
const idsBySet = new Map();
const publicIds = (S) => { if (!idsBySet.has(S.name)) idsBySet.set(S.name, S.tasks().map((t) => t.id)); return idsBySet.get(S.name); };
/* How many questions each kind holds, or null when the kinds hold different numbers. */
const perKindBySet = new Map();
const perKind = (S) => {
  if (!perKindBySet.has(S.name)) {
    const ts = S.tasks(), n = Object.keys(S.kinds).map((k) => ts.filter((t) => t.family === k).length);
    perKindBySet.set(S.name, new Set(n).size === 1 ? n[0] : null);
  }
  return perKindBySet.get(S.name);
};

/** Every record read back: one row per model, and every problem found. records: [{ name, record }]. opts.set names the question set. */
export function publishedResults(records, opts = {}) {
  const S = setNamed(opts.set ?? DEFAULT_SET);
  const problems = [], rows = [], seen = new Set();
  const ids = publicIds(S);
  const taskFor = (r) => {
    if (!tasks.has(r.task)) { try { tasks.set(r.task, S.build(r.family, r.size, r.seed)); } catch { tasks.set(r.task, null); } }
    return tasks.get(r.task);
  };
  for (const { name, record: rec } of records) {
    const says = (p) => problems.push(`${name}: ${p}`);
    if (!rec || rec.kind !== KIND) { says(`is not a published lab result (its kind is "${rec?.kind}")`); continue; }
    if (!same(Object.keys(rec).sort(), ['kind', 'model', 'replies'])) says(`holds ${Object.keys(rec).join(', ')}, and a published result holds kind, model and replies only`);
    const model = rec.model;
    if (typeof model !== 'string' || !model) { says('names no model'); continue; }
    if (seen.has(model)) says(`publishes ${model} a second time`);
    seen.add(model);
    if (model.startsWith(STAND_IN)) says(`${model} is a stand-in, and a stand-in's scores are not a measurement`);
    const fault = readingFault(model, opts);
    if (fault) says(fault);
    if (PRIVATE_SEED.test(JSON.stringify(rec))) says('holds a private seed');
    const replies = Array.isArray(rec.replies) ? rec.replies : [];
    if (!replies.length) { says('holds no replies'); continue; }
    const read = [], fields = fieldsOf(S);
    for (const [i, r] of replies.entries()) {
      const at = `reply ${i + 1}${r?.task ? ` (${r.task})` : ''}`;
      if (!r || typeof r !== 'object' || !same(Object.keys(r).sort(), [...fields].sort())) { says(`${at} holds ${Object.keys(r || {}).join(', ') || 'nothing'}, not exactly ${fields.join(', ')}`); continue; }
      if (r.model !== model) says(`${at} names ${r.model}, not ${model}`);
      if (setOf(r.family) !== S) { says(`${at} answers the kind "${r.family}", which the ${S.name} set does not ask`); continue; }
      if (!PUBLIC_SEEDS.includes(r.seed)) { says(`${at} is on the seed "${r.seed}", which is not a public seed`); continue; }
      if (r.task !== `${r.family}-${r.size}-${r.seed}`) { says(`${at} names a task its family, size and seed do not give`); continue; }
      if (read.some((x) => x.task === r.task)) { says(`${at} is a second reply to one task, and a record holds one reply to each`); continue; }
      const t = taskFor(r);
      if (!t) { says(`${at} names a task the lab cannot build`); continue; }
      if (questionHash(t.question) !== r.qhash) { says(`${at} answered a question since reworded; promote the model again on the question as it reads today`); continue; }
      if (S.cutOffAsked && r.cut !== null) {
        if (!CUTS.includes(r.cut)) { says(`${at} says it was cut off by "${r.cut}", which is not one of ${CUTS.join(', ')}`); continue; }
        if (r.cut === 'time' && hostSeconds(model) === null) { says(`${at} says its host's time limit cut it off, and no time limit is on file for ${model}`); continue; }
        if (r.score !== null) { says(`${at} was cut off and carries the score ${r.score}, and a cut-off reply carries none`); continue; }
        read.push({ ...r, name: t.name, question: t.question, notes: [], score: null, how: null });
        continue;
      }
      const s = S.score(t, r.reply);
      if (s.score !== r.score) says(`${at} scores ${s.score} today and the record says ${r.score}; promote the model again`);
      read.push({ ...r, name: t.name, question: t.question, notes: s.notes, score: s.score, how: faultOutcome(t, r.reply) });
    }
    const covered = new Set(read.map((r) => r.task));
    const missing = ids.filter((id) => !covered.has(id));
    if (missing.length) says(`answers ${covered.size} of the ${ids.length} public tasks as they read today (missing ${missing.slice(0, 4).join(', ')}${missing.length > 4 ? ', and more' : ''})`);
    const scored = read.filter((r) => r.score !== null);
    rows.push({
      model, paid: paidModel(model), served: [...new Set(read.map((r) => r.served).filter(Boolean))], day: read.map((r) => r.day).sort().at(-1) ?? null,
      runs: new Set(read.map((r) => r.startedAt)).size, answered: scored.length, cut: read.length - scored.length,
      full: scored.filter((r) => r.score === 1).length, mean: mean(scored),
      byFamily: byKey(scored, Object.keys(S.kinds), 'family'), bySize: byKey(scored, S.sizes, 'size'), counts: faultCounts(S, read), replies: read,
    });
  }
  return { rows, problems };
}

/** What the results page draws, and every reason it must not be built: a problem the reader reports, no record
 *  at all, or a model with no name to show. The page and the gate both call this, so neither passes what the
 *  other refuses. Rows run from the highest mean score down, and a row with none scored comes last. A harder set
 *  with no record is no fault: the page leaves its band out. */
export function resultsView(records, opts = {}) {
  const S = setNamed(opts.set ?? DEFAULT_SET);
  const { rows, problems } = publishedResults(records, opts);
  const faults = [...problems];
  if (!rows.length && S.name === DEFAULT_SET) faults.push('there is no published record, and the results page lists only models that answered every question');
  const models = opts.models ?? MODELS;
  for (const r of rows) {
    r.name = models.find((m) => m.id === r.model)?.name ?? null;
    if (!r.name) faults.push(`${r.model} has no name on the lab's model list to show on the results page`);
  }
  rows.sort((a, b) => (b.mean ?? -1) - (a.mean ?? -1) || b.full - a.full || a.model.localeCompare(b.model));
  const top = rows[0];
  const figs = {
    tasks: publicIds(S).length, families: Object.keys(S.kinds).length, sizes: S.sizes.length,
    models: rows.length, topModel: top?.name ?? '', topFull: top?.full ?? 0,
  };
  if (perKind(S) !== null) figs.perKind = perKind(S);
  /* Today's page says what the paid runs cost whenever a paid model has a row there. opts.spend: the paid spend record. */
  if (S.name === DEFAULT_SET && rows.some((r) => r.paid)) {
    const s = paidSpend(opts.spend ?? null);
    faults.push(...s.problems);
    if (s.text) figs.paidCost = s.text;
  }
  return { rows, figs, faults };
}
