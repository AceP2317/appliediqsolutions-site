/* THE MODELS THE PLANNING LAB MAY SCORE, and the reading of each party's terms that lets it.

   Every party whose terms bind a call was read on two points: whether test results may be
   published, and whether the model may be used in paid client work. The parties are the reseller,
   the maker whose service answers the call, and, where the model's weights carry their own license,
   that license. Each reading is a `human` claim in src/data/external-claims.js carrying the page's
   address and the day it was read, so it ages and warns like every other claim. A model may be
   called only when every party on its entry passes. check-lab.mjs --terms refuses a listed model
   that fails, and run.mjs refuses a live run on a model this list does not hold or whose readings
   are overdue.

   A reading the page leaves unclear passes only beside a dated ruling of the operator's. The code
   holds the ruling's day and its decision number; his words stay in DECISIONS.md. A page that
   forbids a point holds its party off the list, and no ruling lifts that. A party off the list
   keeps both readings on file, so a later round starts from what its pages said.

   A maker whose models may be published on the site carries a third reading, under claims.replies:
   its terms read in full on publishing scores and a model's raw replies beside them. It is checked
   like the other two, and src/lib/lab/published.js refuses a model whose maker has none. */
import { CLAIMS, maxAgeFor } from '../external-claims.js';
import { todayEt } from '../../lib/format.js';

/** Every call goes through this one account. */
export const RESELLER = 'openrouter';

/** The two points every reading answers. */
export const POINTS = ['publishing', 'clientWork'];

/** Readings that let a party's models be scored. "unclear" passes only beside a ruling; anything else holds the party off. */
export const PUBLISHING_OK = ['allowed', 'silent'];
export const CLIENT_WORK_OK = ['allowed'];
export const RULABLE = ['unclear'];
/* ponytail: a ruling's `scope` is read by people only. A ruling lets its party pass the client-work
   point so its models may be scored, and nothing here asks whether a model may serve a client. The
   day something does, split that point in two, may be scored and may serve a client, rather than
   reading the scope's words. */

/** Each party whose terms bind a run: the domains its own pages live on, and what its pages said. */
export const MAKERS = {
  openrouter: {
    name: 'OpenRouter', domains: ['openrouter.ai'], publishing: 'silent', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-openrouter-publishing', clientWork: 'lab-terms-openrouter-client-work' },
  },
  anthropic: {
    name: 'Anthropic', domains: ['anthropic.com'], publishing: 'silent', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-anthropic-publishing', clientWork: 'lab-terms-anthropic-client-work', replies: 'lab-publish-terms-anthropic' },
  },
  openai: {
    name: 'OpenAI', domains: ['openai.com'], publishing: 'allowed', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-openai-publishing', clientWork: 'lab-terms-openai-client-work', replies: 'lab-publish-terms-openai' },
    rulings: { naming: { day: '2026-11-26', decision: 'D141' } },
  },
  google: {
    name: 'Google', domains: ['google.com'], publishing: 'unclear', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-google-publishing', clientWork: 'lab-terms-google-client-work' },
    rulings: { publishing: { day: '2026-11-26', decision: 'D141' } },
  },
  nvidia: {
    name: 'Nvidia', domains: ['nvidia.com'], publishing: 'forbids', clientWork: 'forbids',
    claims: { publishing: 'lab-terms-nvidia-publishing', clientWork: 'lab-terms-nvidia-client-work' },
  },
  'gemma-4': {
    name: 'The Gemma 4 license', domains: ['gemma.ai'], publishing: 'silent', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-gemma-4-publishing', clientWork: 'lab-terms-gemma-4-client-work' },
  },
  'openmdw-1.1': {
    name: 'The OpenMDW-1.1 license', domains: ['openmdw.ai'], publishing: 'allowed', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-openmdw-publishing', clientWork: 'lab-terms-openmdw-client-work' },
  },
  'nvidia-open-model': {
    name: 'The NVIDIA Open Model Agreement', domains: ['nvidia.com'], publishing: 'silent', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-nvidia-open-model-publishing', clientWork: 'lab-terms-nvidia-open-model-client-work' },
  },
  baidu: {
    name: 'Baidu', domains: ['baidu.com'], publishing: 'unclear', clientWork: 'forbids',
    claims: { publishing: 'lab-terms-baidu-publishing', clientWork: 'lab-terms-baidu-client-work' },
  },
  liquid: {
    name: 'Liquid AI', domains: ['liquid.ai'], publishing: 'silent', clientWork: 'unclear',
    claims: { publishing: 'lab-terms-liquid-publishing', clientWork: 'lab-terms-liquid-client-work' },
    rulings: { clientWork: { day: '2026-11-28', decision: 'D144', scope: 'lab only: scored in the private lab, never offered for client work until the maker says yes in writing' } },
  },
  'particle-ai': {
    name: 'Particle AI', domains: ['particle.ai'], publishing: 'silent', clientWork: 'allowed',
    claims: { publishing: 'lab-terms-particle-ai-publishing', clientWork: 'lab-terms-particle-ai-client-work', replies: 'lab-publish-terms-particle' },
  },
  recursive: {
    name: 'Recursive', domains: ['recursive.com'], publishing: 'allowed', clientWork: 'unclear',
    claims: { publishing: 'lab-terms-recursive-publishing', clientWork: 'lab-terms-recursive-client-work', replies: 'lab-publish-terms-recursive' },
    rulings: { clientWork: { day: '2026-11-28', decision: 'D144', scope: 'lab only: scored in the private lab, never offered for client work until the maker says yes in writing' } },
  },
};

/* The reseller's exact model names, read from its public model list
   (https://openrouter.ai/api/v1/models). The paid models were read on 2026-11-25: each maker's top,
   middle and small models of the current line, without the "-pro" names, which are the same OpenAI
   models in a costlier reasoning mode. The free Gemmas were read on 2026-11-26, with their host,
   Google AI Studio, from the same list's endpoints page. On 2026-11-27 Google's host refused the
   Gemmas all day, and the free models of the four other makers on the list were read the same way
   (DECISIONS.md D142). Each is served by its own maker. Only Particle-1 passed both points without
   a ruling, so it alone was added that day, and Baidu's terms forbid client work. Flint and LFM-3
   joined on 2026-11-28 under his ruling D144: lab only, never offered for client work. LFM-3 caps
   a reply at 8,192 tokens, so it is asked at 8,000.

   hostSeconds is the longest a model's host lets one reply run, where it was measured. Flint's host
   ends a reply at 1,800 seconds: OpenRouter's records of three chained replies on 2026-12-01, read
   2026-12-02, each show 1,802 seconds of generation and then error 502 from Recursive. A host stop
   at that limit is out of reply room, and one sooner is asked again (cutOff in sets.js, his pick of
   2026-12-02 at the S18 stop).

   hostReply is the longest reply a free model's host allows, in tokens, where it was read. On the harder
   questions a free model is asked with it, and the runner refuses a free model with none, because the results
   page says each free model got that much room. Flint's is 235,929, from OpenRouter's listing of its free host,
   read 2026-12-02; its chained and bad-data runs were asked with it.

   A published model carries the name the results page shows it by, the one he used for it when he ticked
   it (D145); its id beside the name carries the version. The two paid models' names were ticked at the S8 stop
   on 2026-12-02 (D152). Particle-1's paid listing joined the same day for the harder questions only, under the
   name he ticked for its free listing, because the free one had no host (D153). GPT-6.2 Sol's name was ticked
   at that build's signing box (D153). */
export const MODELS = [
  { id: 'anthropic/claude-fable-5.2', maker: 'anthropic' },
  { id: 'anthropic/claude-opus-5.5', maker: 'anthropic' },
  { id: 'anthropic/claude-sonnet-5.5', maker: 'anthropic' },
  { id: 'anthropic/claude-haiku-5.5', maker: 'anthropic', name: 'Claude Haiku 5.5' },
  { id: 'openai/gpt-6.2-astra', maker: 'openai' },
  { id: 'openai/gpt-6.2-sol', maker: 'openai', name: 'GPT-6.2 Sol' },
  { id: 'openai/gpt-6-luna', maker: 'openai', name: 'GPT-6 Luna' },
  { id: 'google/gemma-4-31b-it:free', maker: 'google', license: 'gemma-4' },
  { id: 'google/gemma-4-26b-a4b-it:free', maker: 'google', license: 'gemma-4' },
  { id: 'particle-ai/particle-1:free', maker: 'particle-ai', name: 'Particle-1' },
  { id: 'particle-ai/particle-1', maker: 'particle-ai', name: 'Particle-1' },
  { id: 'recursive/flint-v1.0:free', maker: 'recursive', name: 'Flint', hostSeconds: 1800, hostReply: 235929 },
  { id: 'liquid/lfm-3-1.7b:free', maker: 'liquid' },
];

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DECISION = /^D\d+$/;
const daysBetween = (from, to) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);
const hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
const onSite = (host, domains) => domains.some((d) => host === d || host.endsWith(`.${d}`));

/** Every ruling on file, as [party, point, ruling], so a check can resolve each one against DECISIONS.md. */
export function rulingsOnFile(makers = MAKERS) {
  return Object.entries(makers).flatMap(([key, mk]) => Object.entries(mk.rulings || {}).map(([point, r]) => [key, point, r]));
}

/** What is wrong with one party's record: a missing, misfiled, off-site, undated or overdue claim, or a malformed ruling. */
export function recordProblems(key, { makers = MAKERS, claims = CLAIMS, today = todayEt() } = {}) {
  const mk = makers[key];
  if (!mk) return [`"${key}" has no reading of its terms in src/data/lab/models.js`];
  const out = [];
  const domains = Array.isArray(mk.domains) ? mk.domains : [];
  if (!domains.length) out.push(`${mk.name} names no domain of its own`);
  for (const point of [...POINTS, ...(mk.claims?.replies ? ['replies'] : [])]) {
    const id = mk.claims?.[point];
    const c = id && claims.find((x) => x.id === id);
    if (!id) { out.push(`${mk.name} has no claim for its reading on ${point}`); continue; }
    if (!c) { out.push(`${mk.name}'s ${point} reading names "${id}", which src/data/external-claims.js does not hold`); continue; }
    if (c.kind !== 'human') out.push(`${id} is a "${c.kind}" claim, and a reading of terms is a person's, so it must be "human"`);
    const host = hostOf(c.source || c.url);
    if (!onSite(host, domains)) out.push(`${id} was read off ${host || 'no address'}, which is not ${mk.name}'s own site (${domains.join(' or ') || 'none named'})`);
    if (!DAY.test(c.verified || '')) { out.push(`${id} carries no read date`); continue; }
    const age = daysBetween(c.verified, today);
    if (age < 0) out.push(`${id} says it was read on ${c.verified}, after today`);
    else if (age > maxAgeFor(c)) out.push(`${id} was read ${age} days ago, past its ${maxAgeFor(c)}-day limit; read the page again and move the date`);
  }
  for (const [, point, r] of rulingsOnFile({ [key]: mk })) {
    if (!r || !DAY.test(r.day || '') || !DECISION.test(r.decision || '')) out.push(`${mk.name}'s ruling on ${point} needs a day and a decision number`);
  }
  return out;
}

/** What is wrong with relying on one party: its record, or a reading that does not pass. Empty when it may be relied on. */
export function readingProblems(key, opts = {}) {
  const makers = opts.makers || MAKERS;
  const out = recordProblems(key, opts);
  const mk = makers[key];
  if (!mk) return out;
  const ok = { publishing: PUBLISHING_OK, clientWork: CLIENT_WORK_OK };
  const said = { publishing: 'on publishing results', clientWork: 'on paid client work' };
  for (const point of POINTS) {
    const v = mk[point];
    if (ok[point].includes(v)) continue;
    const r = mk.rulings?.[point];
    if (RULABLE.includes(v) && r && DAY.test(r.day || '') && DECISION.test(r.decision || '')) continue;
    out.push(RULABLE.includes(v)
      ? `${mk.name}'s terms are read as "${v}" ${said[point]}, and no dated ruling of the operator's is on file for it`
      : `${mk.name}'s terms are read as "${v}" ${said[point]}, and only ${ok[point].join(' or ')} may be scored`);
  }
  return out;
}

/** What is wrong with scoring these models now. Empty when every one may be called. */
export function listProblems({ models = MODELS.map((m) => m.id), listed = MODELS, makers = MAKERS, claims = CLAIMS, today = todayEt() } = {}) {
  if (!models.length) return ['no model was named'];
  const opts = { makers, claims, today };
  const out = readingProblems(RESELLER, opts).map((p) => `the reseller: ${p}`);
  for (const id of models) {
    const entry = listed.find((m) => m.id === id);
    if (!entry) { out.push(`${id} is not on the list in src/data/lab/models.js`); continue; }
    if (id.split('/')[0] !== entry.maker) out.push(`${id} is listed under ${entry.maker}, which is not the maker its name gives`);
    for (const party of [entry.maker, entry.license].filter(Boolean)) out.push(...readingProblems(party, opts).map((p) => `${id}: ${p}`));
  }
  return [...new Set(out)];
}
