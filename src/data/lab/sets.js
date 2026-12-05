/* THE LAB'S QUESTION SETS. A set is a group of kinds of question that are asked together and
   reported apart. Today's 36 questions are the base set, and a harder set sits beside it without
   changing a word of it.

   A kind of question belongs to exactly one set, so a reply's kind names its set and nothing else
   has to. A set whose questions come in pairs makes each half of a pair a kind of its own, so every
   question is still named by its kind, its size and its seed.

   Each set says how its run is judged complete. The base set needs three models that answered
   every public question. A harder set needs every model it asked to have none missing. On a harder
   set a reply cut off at the reply limit counts as asked and is shown with no score, because
   running out of room on a long question is a result rather than a host failure. So does a reply
   its host ended at the longest time it lets a reply run, after the model had begun and before it
   wrote a word of answer: Flint's host ends a reply at thirty minutes and reports it as an error,
   measured on 2026-12-01. A reply its host ended sooner is the host's fault, so its question is
   asked once more, and only a second such stop on it is shown as out of reply room. */
import { taskSet, buildTask, scoreReply, FAMILIES, PUBLIC_SEEDS, CHAIN_KINDS, FAULT_KINDS, builderFor, scorerFor, questionHash } from './tasks.js';
import { SIZES, HARD_SIZES } from '../../lib/planning/plant.js';
import { MODELS } from './models.js';

export const DEFAULT_SET = 'base';

/** Every kind of the set at every size, for each seed given, in seed, size, kind order. */
const everyTask = (S) => (seeds = S.seeds, sizes = S.sizes) => seeds.flatMap((s) => sizes.flatMap((z) => Object.keys(S.kinds).map((k) => S.build(k, z, s))));

const base = {
  name: 'base',
  about: 'six kinds of question on three sizes of plant',
  kinds: FAMILIES,
  sizes: Object.keys(SIZES),
  seeds: PUBLIC_SEEDS,
  tasks: taskSet,
  build: buildTask,
  score: scoreReply,
  need: 12,
  fullModels: 3,
  cutOffAsked: false,
};

/* need is half of one model's eight questions: a cut-off reply is a result and carries no score, so a
   lane can settle the set with few scored replies, and fewer than four has not measured it. */
const chain = {
  name: 'chain',
  about: 'one full planning run through every level of the bill, on four sizes of plant',
  kinds: CHAIN_KINDS,
  sizes: [...Object.keys(SIZES), ...Object.keys(HARD_SIZES)],
  seeds: PUBLIC_SEEDS,
  build: builderFor(CHAIN_KINDS),
  score: scorerFor(CHAIN_KINDS),
  need: 4,
  fullModels: null,
  cutOffAsked: true,
};

/* Each fault on the small and medium plants of both seeds, beside its clean twin. need is half of one
   model's 32 questions, for the reason the chain set gives. */
const fault = {
  name: 'fault',
  about: 'the shortage call on four kinds of bad record, each beside its clean twin, on two sizes of plant',
  kinds: FAULT_KINDS,
  sizes: ['small', 'medium'],
  seeds: PUBLIC_SEEDS,
  build: builderFor(FAULT_KINDS),
  score: scorerFor(FAULT_KINDS),
  need: 16,
  fullModels: null,
  cutOffAsked: true,
};

export const SETS = { base, chain, fault };
for (const S of Object.values(SETS)) S.tasks ??= everyTask(S);

/** One seed's questions in every set, set by set: what a Floor test asks of a maker's agent. */
export const seedTasks = (seed) => Object.values(SETS).flatMap((S) => S.tasks([seed]));

/** The set with this name, or an error naming the sets there are. */
export function set(name = DEFAULT_SET) {
  const S = SETS[name];
  if (!S) throw new Error(`there is no question set "${name}"; the sets are ${Object.keys(SETS).join(', ')}`);
  return S;
}

const owner = new Map();
for (const S of Object.values(SETS)) {
  for (const k of Object.keys(S.kinds)) {
    if (owner.has(k)) throw new Error(`the kind "${k}" is in both the ${owner.get(k).name} and the ${S.name} sets, and a reply's kind must name one set`);
    owner.set(k, S);
  }
}
/** The set a kind of question belongs to, or null when no set asks it. */
export const setOf = (kind) => owner.get(kind) ?? null;

/** Each of a set's questions with its fingerprint, in the set's order: what a pin holds. */
export const fingerprints = (S) => S.tasks().map((t) => ({ task: t.id, qhash: questionHash(t.question) }));

const HOST_SECONDS = new Map(MODELS.filter((m) => m.hostSeconds).map((m) => [m.id, m.hostSeconds]));
/** The longest a model's host lets one reply run, in seconds, or null where it was never measured (models.js). */
export const hostSeconds = (model) => HOST_SECONDS.get(model) ?? null;
/* The host's clock and the reseller's record differ by a few seconds, so a stop this close to the limit is at it. */
const AT_LIMIT_S = 10;

/** How a reply that carries no score was cut off, on a set that counts a cut-off as asked: 'length' when it ran to
 *  the reply limit; 'time' when its host ended it with no message, after the model had used tokens on it, at the
 *  longest time that host lets a reply run; 'host' when the host ended it so sooner, or its limit was never
 *  measured. Null for every other reply, and on every set that does not count a cut-off as asked. x is a run file's
 *  reply or a merged one, and its seconds say how long the reply ran. */
export function cutOff(x, S = setOf(x.family)) {
  if (!S?.cutOffAsked) return null;
  if (x.finish === 'length') return 'length';
  const empty = typeof x.reply !== 'string' || !x.reply.trim();
  if (!(x.finish === 'error' && empty && !!x.served && (x.tokens?.completion ?? 0) > 0)) return null;
  const limit = hostSeconds(x.model);
  return limit !== null && typeof x.seconds === 'number' && x.seconds >= limit - AT_LIMIT_S ? 'time' : 'host';
}

/** Whether a reply settles its question: scored on today's question, or cut off on it where its set counts a cut-off
 *  as asked. A host stop short of the host's limit settles only when that model's same question was already stopped
 *  so once before (again, set by mergeRuns in results.js), so the first such stop leaves the question to be asked again. */
export const settles = (x, S = setOf(x.family)) => {
  if (!S || !x.current) return false;
  if (x.score !== null) return true;
  const cut = cutOff(x, S);
  return cut === 'length' || cut === 'time' || (cut === 'host' && x.again === true);
};
