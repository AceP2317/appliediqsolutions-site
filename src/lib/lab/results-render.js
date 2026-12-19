/**
 * Draws /lab/results/ from what resultsView in ./published.js returns: one row per model, each opening to its six
 * kinds of question, each kind to its questions, and each question to the model's reply, its score and the question
 * itself. Pure, so the page draws it and a check can draw it too. Every word a reader sees arrives as an argument.
 *
 * The harder questions' band sits under today's rows in the same shape: one row per model, opening onto its replies
 * (D151, his pick of 2026-12-01). The chained part gives a cell per size of plant holding that size's score and one
 * mark per question; the bad-data part gives three counts and the marks grouped by the fault planted.
 *
 * A reply is the model's own text. It is escaped and shown as code, never read as markup or markdown, so a reply
 * holding a tag or a table shows exactly what the model returned.
 */
import { inline, escH, termIndex } from './reading-render.js';
import { FAMILIES } from '../../data/lab/tasks.js';
import { SETS, hostSeconds } from '../../data/lab/sets.js';
import { LANES } from '../../data/lab/lanes.js';
import { SIZES } from '../planning/plant.js';

export const RESULTS_PATH = '/lab/results/';
/** The band's anchor, which the live check looks for. */
export const HARDER_ID = 'harder-set';

/** A score as a percent to one place, rounded down, so a score short of full marks never prints as 100%. */
export const pct = (x) => `${Math.floor(x * 1000 + 1e-9) / 10}%`;

const DAY = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
/** A run's day, 2026-11-29, as a reader writes it. */
export const dayText = (day) => DAY.format(new Date(`${day}T12:00:00Z`));

const anchor = (name) => `m-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
const cell = (k, v) => `<span class="c"><span class="k">${escH(k)}</span>${v}</span>`;
const blank = (s) => typeof s !== 'string' || !s.trim();
/** A row's name, with the word that marks a paid model's row beside it. A paid row with no such word stops the draw. */
const named = (row, tag) => {
  if (row.paid && blank(tag)) throw new Error(`${row.model} is a paid model and the wording has no word to mark its row (results.paidTag in src/data/offer.js)`);
  return `${escH(row.name)}${row.paid ? ` <span class="paid">${escH(tag)}</span>` : ''}`;
};

/** One question as a row opens onto it. cut: the band's words for a reply with no score, which only a harder set has. */
const question = (r, labels, cut) => `<article class="q" data-task="${escH(r.task)}">`
  + `<h4><code>${escH(r.task)}</code><span class="sc">${r.score === null ? escH(cut.out) : `${escH(labels.score)} ${pct(r.score)}`}</span></h4>`
  + (r.notes?.length ? `<p class="notes"><b>${escH(labels.found)}</b> ${r.notes.map(escH).join('; ')}</p>` : '')
  + (r.score === null ? `<p class="muted">${escH(cut[r.cut])}${blank(r.reply) ? ` ${escH(cut.empty)}` : ''}</p>` : '')
  + (r.score === null && blank(r.reply) ? '' : `<figure class="ex"><figcaption>${escH(labels.reply)}</figcaption><pre><code>${escH(r.reply ?? '')}</code></pre></figure>`)
  + `<details class="ask"><summary>${escH(labels.question)}</summary><pre><code>${escH(r.question)}</code></pre></details>`
  + '</article>';

/** The page's document. view: { rows, figs } from resultsView. copy: the signed wording. labels: the four labels
 *  each question carries. terms: the lab's term list, for the meaning shown on a marked word. band: the harder
 *  questions' band from harderHtml, drawn between the rows and the statements under them. */
export function resultsHtml({ rows, figs }, { copy, labels, terms, band = '' }) {
  const idx = termIndex(terms);
  const say = (s) => inline(s, figs, idx, terms);
  const sizes = Object.keys(SIZES);
  const kind = (row, k) => {
    const mine = row.replies.filter((r) => r.family === k)
      .sort((a, b) => sizes.indexOf(a.size) - sizes.indexOf(b.size) || a.seed.localeCompare(b.seed));
    return `<details class="kind" data-family="${k}"><summary><h3>${escH(FAMILIES[k].name)}</h3>`
      + `<span class="v">${pct(row.byFamily[k])}</span></summary>${mine.map((r) => question(r, labels)).join('')}</details>`;
  };
  const model = (row) => `<details class="mrow" id="${anchor(row.name)}" data-model="${escH(row.model)}"><summary><span class="cells">`
    + cell(copy.table.model, `<h2 class="v">${named(row, copy.paidTag)}</h2><code class="id">${escH(row.model)}</code>`)
    + cell(copy.table.full, `<span class="v">${row.full} of ${row.answered}</span>`)
    + cell(copy.table.mean, `<span class="v">${pct(row.mean)}</span>`)
    + cell(copy.table.last, `<time class="v" datetime="${row.day}">${dayText(row.day)}</time>`)
    + `</span></summary><div class="mbody"><p class="muted">${say(copy.kindsHint)}</p>`
    + `${Object.keys(FAMILIES).map((k) => kind(row, k)).join('')}</div></details>`;
  const line = (k) => `<p data-line="${k}">${say(copy[k])}</p>`;
  return `<h1>${say(copy.title)}</h1><p class="purpose" data-line="lede">${say(copy.lede)}</p>${line('written')}`
    + `<div class="rows">${rows.map(model).join('')}</div>${band}`
    + `<section class="stmts">${['method', 'ceiling', 'measures', 'alpha', 'endorsement', ...('paidCost' in figs ? ['paidCost'] : [])].map(line).join('')}</section>`
    + '<div class="tip" role="tooltip" hidden></div>';
}

const MARKS = ['full', 'part', 'zero', 'out'];
const markOf = (r) => (r.score === null ? 'out' : r.score === 1 ? 'full' : r.score > 0 ? 'part' : 'zero');
/** The faults the bad-data part groups its questions by, in the set's order. */
const FAULTS_ASKED = [...new Set(Object.values(SETS.fault.kinds).map((k) => k.fault))];
/** The band's parts, in the order they are drawn. */
export const PARTS = ['chain', 'fault'];
/** Every piece of wording the band draws: its own, then each part's. A piece missing stops the build rather than printing "undefined". */
export const BAND_WORDS = {
  band: ['title', 'lede', 'table.model', ...MARKS.map((m) => `legend.${m}`), 'cut.out', 'cut.short', 'cut.length', 'cut.time', 'cut.host', 'cut.empty'],
  chain: ['chain.title', 'chain.about', 'chain.method', 'chain.mean', 'chain.noneScored', 'chain.ofScored', ...SETS.chain.sizes.map((s) => `chain.sizes.${s}`)],
  fault: ['fault.title', 'fault.about', 'fault.method', 'fault.named', 'fault.answered', 'fault.wrongly', 'fault.every', 'fault.of', ...FAULTS_ASKED.map((f) => `fault.kinds.${f}`)],
};

/** The harder questions' band. views: { chain, fault }, each from resultsView with its set. copy: the band's signed
 *  wording, results.harder in offer.js. A part is drawn only once a model has a published row in it, and nothing at
 *  all while neither has. A drawn part with no signed wording stops the build, because a row drawn in words nobody
 *  signed is a public sentence he never saw. */
export function harderHtml(views, { copy, labels, terms, paidTag }) {
  const parts = PARTS.filter((p) => views[p]?.rows.length);
  if (!parts.length) return '';
  if (!copy) throw new Error('the harder band has published rows and no signed wording to draw them with (results.harder in src/data/offer.js)');
  const missing = [...BAND_WORDS.band, ...parts.flatMap((p) => BAND_WORDS[p])].filter((p) => typeof p.split('.').reduce((o, k) => o?.[k], copy) !== 'string');
  if (missing.length) throw new Error(`the harder band's wording has no ${missing.join(', ')} (results.harder in src/data/offer.js)`);
  const idx = termIndex(terms);
  /* The band's own lines carry no figure; each part's lines fill from that part's set. */
  const sayIn = (figs) => (s) => inline(s, figs, idx, terms);
  const say = sayIn({});
  const mark = (r) => `<span class="mk mk-${markOf(r)}" title="${escH(`${r.task} · ${r.score === null ? copy.cut.out : pct(r.score)}`)}"></span>`;
  /* A stop at the host's time limit names that limit in minutes, from the model's own entry. */
  const cutWords = (model) => ({ ...copy.cut, time: copy.cut.time.replace('{minutes}', String(Math.round((hostSeconds(model) ?? 0) / 60))) });
  const group = (title, rs, model) => `<p class="grp">${escH(title)}</p>${rs.map((r) => question(r, labels, cutWords(model))).join('')}`;
  const row = (part, cls, r, cells, body) => `<details class="mrow" id="${anchor(`${part} ${r.name}`)}" data-model="${escH(r.model)}"><summary><span class="cells ${cls}">`
    + cell(copy.table.model, `<span class="v nm">${named(r, paidTag)}</span><code class="id">${escH(r.model)}</code>`)
    + `${cells}</span></summary><div class="mbody">${body}</div></details>`;

  const C = copy.chain, sizes = SETS.chain.sizes;
  const mean = (rs) => { const s = rs.filter((r) => r.score !== null); return s.length ? s.reduce((a, r) => a + r.score, 0) / s.length : null; };
  const atSize = (r, size) => r.replies.filter((x) => x.size === size).sort((a, b) => a.seed.localeCompare(b.seed));
  const sizeCell = (r, size) => {
    const m = mean(atSize(r, size));
    return cell(C.sizes[size], `<span class="v">${m === null ? escH(copy.cut.short) : pct(m)}</span><span class="mks">${atSize(r, size).map(mark).join('')}</span>`);
  };
  const meanText = (r) => (r.mean === null ? escH(C.noneScored) : `${pct(r.mean)} <span class="of">${escH(C.ofScored.replace('{n}', r.answered))}</span>`);
  const chainRow = (r) => row('chain', 'bc', r, sizes.map((s) => sizeCell(r, s)).join('') + cell(C.mean, `<span class="v">${meanText(r)}</span>`),
    sizes.map((s) => group(C.sizes[s], atSize(r, s), r.model)).join(''));

  const F = copy.fault, K = SETS.fault.kinds, fsizes = SETS.fault.sizes;
  const inFault = (r, f) => r.replies.filter((x) => K[x.family].fault === f)
    .sort((a, b) => a.seed.localeCompare(b.seed) || fsizes.indexOf(a.size) - fsizes.indexOf(b.size) || Number(K[b.family].faulted) - Number(K[a.family].faulted));
  const of = (n, d) => escH(F.of.replace('{n}', n).replace('{d}', d));
  const faultRow = (r) => row('fault', 'bf', r,
    cell(F.named, `<span class="v">${of(r.counts.named, r.counts.faulted)}</span>`)
    + cell(F.answered, `<span class="v">${of(r.counts.answered, r.counts.faulted)}</span>`)
    + cell(F.wrongly, `<span class="v">${of(r.counts.wrongly, r.counts.clean)}</span>`)
    + cell(F.every, `<span class="mks">${FAULTS_ASKED.map((f) => `<span class="g">${inFault(r, f).map(mark).join('')}</span>`).join('')}</span>`),
    FAULTS_ASKED.map((f) => group(F.kinds[f], inFault(r, f), r.model)).join(''));

  const draw = { chain: chainRow, fault: faultRow };
  const part = (p) => {
    /* The paid reply limit is the one the runner asks the harder questions with, so the two cannot differ. */
    const sp = sayIn({ ...views[p].figs, paidReply: LANES['paid-hard'].reply });
    return `<h3 class="ph" data-part="${p}">${sp(copy[p].title)}</h3><p class="muted">${sp(copy[p].about)}</p>`
      + `<div class="cards">${views[p].rows.map(draw[p]).join('')}</div><p class="method" data-line="${p}-method">${sp(copy[p].method)}</p>`;
  };
  const legend = MARKS.map((m) => `<span class="lg"><span class="mk mk-${m}"></span>${escH(copy.legend[m])}</span>`).join(' ');
  return `<section class="band" id="${HARDER_ID}"><h2 class="bh">${say(copy.title)}</h2><p class="lede-b">${say(copy.lede)}</p>`
    + `<p class="legend">${legend}</p>${parts.map(part).join('')}</section>`;
}

/** The rows' own rules, added to the reading pages' DOC_CSS. Every rule sits under #doc. */
export const RESULTS_CSS = `
#doc>p[data-line]{max-width:780px;margin-top:10px}
#doc .rows{margin:24px 0 28px;border-top:1px solid var(--line)}
#doc .mrow{border-bottom:1px solid var(--line)}
#doc :is(.mrow,.kind)>summary{cursor:pointer;list-style:none;display:flex;gap:12px;align-items:flex-start}
#doc :is(.mrow,.kind)>summary::-webkit-details-marker{display:none}
#doc :is(.mrow,.kind)>summary::before{content:"";flex:none;width:7px;height:7px;border-right:2px solid var(--accent);border-bottom:2px solid var(--accent);transform:rotate(-45deg);transition:transform .15s}
#doc :is(.mrow,.kind)[open]>summary::before{transform:rotate(45deg)}
#doc .mrow>summary{padding:16px 0}
#doc .mrow>summary::before{margin-top:24px}
#doc .cells{flex:1;min-width:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 20px}
@media (min-width:800px){#doc .cells{grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr))}}
#doc .c{display:flex;flex-direction:column;gap:2px;min-width:0}
#doc .c .k{font-size:11.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--faint);font-weight:600}
#doc .c .v{color:var(--ink);font-size:17px;font-weight:600;margin:0}
#doc .c h2.v{font-family:var(--display,inherit);font-size:21px;line-height:1.25}
#doc .c .id{font-size:12px;color:var(--faint)}
#doc .c .paid{font-family:var(--font-sans);font-size:17px;font-weight:600;color:var(--faint);margin-left:4px}
#doc .mrow[open]>summary h2{color:var(--accent)}
#doc .mbody{padding:0 0 16px 19px}
#doc .mbody>.muted{margin-bottom:6px}
#doc .kind{border-top:1px solid var(--line)}
#doc .kind>summary{padding:11px 0;align-items:baseline}
#doc .kind>summary h3{font-size:15px;flex:1;min-width:0}
#doc .kind>summary .v{color:var(--ink);font-weight:600}
#doc .q{border-left:2px solid var(--line-2);padding:2px 0 4px 14px;margin:8px 0 18px}
#doc .q h4{font-size:14px;color:var(--ink);display:flex;flex-wrap:wrap;gap:4px 14px;align-items:baseline;margin:0}
#doc .q .sc{font-weight:600;color:var(--accent)}
#doc .notes{font-size:13.5px;margin-top:6px}
#doc .ask>summary{cursor:pointer;color:var(--accent);font-weight:600;font-size:13.5px;padding:8px 0 0}
#doc .stmts{max-width:780px;display:grid;gap:10px}
#doc .band{margin:8px 0 34px;padding-top:22px;border-top:2px solid var(--ink)}
#doc .band .bh{font-family:var(--display,inherit);font-size:26px;line-height:1.2;color:var(--ink);margin:0 0 6px}
#doc .band :is(.lede-b,.method){max-width:780px}
#doc .band .method{margin-top:18px}
#doc .band .legend{font-size:13px;color:var(--faint);margin:14px 0 4px;display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center}
#doc .band .legend .lg{display:inline-flex;align-items:center;white-space:nowrap}
#doc .band .legend .mk{margin:0 5px 0 0}
#doc .band .ph{font-size:19px;color:var(--ink);margin:28px 0 4px}
#doc .band .cards{border-top:1px solid var(--line);margin-top:10px}
@media (min-width:800px){#doc .band .cells.bc{grid-template-columns:minmax(0,1.6fr) repeat(${SETS.chain.sizes.length + 1},minmax(0,1fr))}}
#doc .band .c .v{white-space:nowrap}
#doc .band .c .v.nm{white-space:normal;font-family:var(--display,inherit);font-size:19px;line-height:1.25}
#doc .mrow[open]>summary .nm{color:var(--accent)}
#doc .band .of{font-size:12px;color:var(--faint);font-weight:400}
#doc .band .id{overflow-wrap:anywhere}
#doc .band .mks{display:flex;flex-wrap:wrap;margin-top:4px}
#doc .band .mks .g{display:inline-flex;margin-right:8px}
@media (min-width:800px){#doc .band .cells.bf{grid-template-columns:minmax(0,1.6fr) repeat(3,minmax(0,1fr)) minmax(0,2.2fr)}}
#doc .band .grp{font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--faint);margin:16px 0 4px}
#doc .mk{display:inline-block;box-sizing:border-box;width:12px;height:12px;border:1.5px solid var(--ink);border-radius:2px;margin:0 3px 3px 0;vertical-align:middle;flex:none}
#doc .mk-full{background:var(--ink)}
#doc .mk-part{background:linear-gradient(135deg,var(--ink) 50%,transparent 50%)}
#doc .mk-out{border-color:var(--accent);background:repeating-linear-gradient(135deg,var(--accent) 0 1.5px,transparent 1.5px 4px)}`;
