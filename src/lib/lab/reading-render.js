/**
 * Draws the lab's reading pages (D145): the Overview band, each unit with its parts, and each unit's record.
 * scripts/lab/pages.mjs reads every drawn page back by the fixed markers written here (data-layer,
 * data-line, data-block and the closing <!--/name--> comments), so the private pages and the site must
 * draw through this one copy. Every word a reader sees arrives as an argument: this file holds no wording.
 */
import { FAMILIES, CHAIN_KINDS } from '../../data/lab/tasks.js';

/** Every kind a unit can be named after: today's six, then the chained question. */
const KIND_NAMES = { ...FAMILIES, ...CHAIN_KINDS };

const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
export const say = (v) => (Number.isInteger(v) && v >= 0 && v < SMALL.length ? SMALL[v] : typeof v === 'number' ? v.toLocaleString('en-US') : String(v));

export const MARK = /\[\[([^\]]+?)\]\]/g;
export const FIGURE = /\{([\w.]+)\}/g;

export const termIndex = (terms) => {
  const m = new Map();
  for (const [k, t] of Object.entries(terms)) for (const form of [k, ...(t.forms || [])]) m.set(form.toLowerCase(), k);
  return m;
};
export const markTerm = (inner) => inner.split('|').pop().trim();
export const resolveTerm =(idx, name) => { const n = name.toLowerCase(); return idx.get(n) ?? idx.get(n.replace(/s$/, '')) ?? idx.get(n.replace(/es$/, '')) ?? null; };

/** The text a reader sees: every figure filled and every mark shown as its word. */
export const fill = (s, figs) => s.replace(FIGURE, (m, n) => (n in figs ? say(figs[n]) : m)).replace(MARK, (_, inner) => inner.split('|')[0]);

export const escH = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const capital = (s) => s[0].toUpperCase() + s.slice(1);

/** One line of wording as a page shows it: its figures filled, and each marked word carrying its meaning. */
export function inline(s, figs, idx, terms) {
  const f = s.replace(FIGURE, (_, n) => {
    if (!(n in figs)) throw new Error(`the wording names the figure {${n}}, which the lab's data does not hold`);
    return say(figs[n]);
  });
  let out = '';
  let last = 0;
  for (const m of f.matchAll(MARK)) {
    out += escH(f.slice(last, m.index));
    const key = resolveTerm(idx, markTerm(m[1]));
    if (!key) throw new Error(`the wording marks [[${m[1]}]], which the term list does not hold`);
    out += `<span class="term" tabindex="0" data-means="${escH(terms[key].means)}">${escH(m[1].split('|')[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + escH(f.slice(last));
}

const lead = (s, figs, idx, words) => {
  const m = words.lead.exec(s);
  return m ? `<b class="lead">${m[1]}</b> ${inline(s.slice(m[0].length), figs, idx, words.terms)}` : inline(s, figs, idx, words.terms);
};

const tables = (h) => h.replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, '</table></div>');
/* A record sits under its unit's own heading, so its headings start two levels down. A page keeps one top heading,
   which a search engine reads as the page's subject. */
const nested = (h) => h.replace(/<(\/?)h([1-6])\b/g, (_, close, n) => `<${close}h${Math.min(6, Number(n) + 2)}`);

/** A unit's record: each markdown passage rendered by md, each prompt or reply shown as code, each with its source. */
export async function recordHtml(items, md) {
  let h = '';
  for (const [i, it] of items.entries()) {
    h += it.md != null
      ? `<div class="md" data-block="${i}">${tables(nested((await md.render(it.md)).code))}<!--/block--></div>`
      : `<figure class="ex" data-block="${i}"><figcaption>${escH(it.label)}</figcaption><pre><code>${escH(it.code)}</code></pre><!--/block--></figure>`;
    h += `<p class="src" data-src="${i}">Source: ${escH(it.from)}</p>`;
  }
  return h;
}

/* Every region the check reads ends in a comment naming it, so a region holding a table's own <div> still
   ends where it should. The record sources hold no HTML comments (checked 2026-11-29); one that did would
   end its region early and fail the check loudly, never pass it. */
export function unitHtml(k, u, figs, idx, rec, words) {
  const { parts, heads, record, terms } = words;
  const plain = Object.keys(parts.plain.lines).map((l) => (l === 'finding'
    ? `<p class="finding" data-line="finding">${inline(u.plain.finding, figs, idx, terms)}</p>`
    : `<p data-line="${l}">${lead(u.plain[l], figs, idx, words)}</p>`)).join('');
  const depth = (p) => `<section class="depth" data-layer="${p}"><h3>${heads[p]}</h3>`
    + (p === 'model' && u.example ? `<p class="muted">Example <code>${escH(u.example)}</code></p>` : '')
    + `<dl class="kv">${Object.entries(parts[p].lines).map(([l, label]) => `<dt>${capital(label)}</dt><dd data-line="${l}">${inline(u[p][l], figs, idx, terms)}</dd>`).join('')}</dl></section><!--/${p}-->`;
  return `<article class="unit" id="u-${k}" data-unit="${k}"><h2>${inline(u.title ?? KIND_NAMES[k].name, figs, idx, terms)}</h2>`
    + `<div class="plain" data-layer="plain">${plain}</div><!--/plain-->`
    + `<div class="pair">${depth('floor')}${depth('model')}</div>`
    + `<details class="rec" data-layer="record"><summary>${record}</summary><div class="recbody">${rec}</div></details><!--/record-->`
    + '</article><!--/unit-->';
}

/** The Overview band every page opens with. */
export function overviewHtml(o, figs, idx, words) {
  const { terms, overview: label } = words;
  return '<section class="ov" data-layer="plain" data-overview><p class="lbl">' + label.band + '</p>'
    + `<p class="purpose" data-line="purpose">${inline(o.purpose, figs, idx, terms)}</p>`
    + `<p class="lbl">${label.points}</p><ul class="points">${o.points.map((p, i) => `<li data-line="point-${i}">${inline(p, figs, idx, terms)}</li>`).join('')}</ul>`
    + `<p class="lbl">${label.functions}</p><dl class="fns">${o.functions.map((f, i) => `<dt data-line="fn-${i}-name">${inline(f.name, figs, idx, terms)}</dt><dd data-line="fn-${i}-does">${inline(f.does, figs, idx, terms)}</dd>`).join('')}</dl>`
    + '</section><!--/plain-->';
}

/** A reading page's document: its title, the Overview band, each unit with its record, and the one box that shows
 *  a term's meaning. The private pages and the site both draw this, so one check reads both by the same markers. */
export async function docHtml(pg, { units, figs, recs, md, words }) {
  const idx = termIndex(words.terms);
  let body = '';
  for (const k of pg.units) {
    if (!recs[k]) throw new Error(`the unit "${k}" has no record to draw`);
    body += unitHtml(k, units[k], figs, idx, await recordHtml(recs[k], md), words);
  }
  return `<h1>${inline(pg.title, figs, idx, words.terms)}</h1>${overviewHtml(pg.overview, figs, idx, words)}${body}<div class="tip" role="tooltip" hidden></div>`;
}

/** Where each reading page is built on the site: the lab's index at /lab/, each other page beneath it. */
export const readingPath = (pk) => (pk === 'lab' ? '/lab/' : `/lab/${pk}/`);

/** A marked word and its meaning box. The lab's documents carry these inside DOC_CSS, and a marketing page whose
 *  signed wording marks a term carries them alone, through src/components/lab/TermsHost.astro. */
export const TERM_CSS = `:is(#doc,.terms-host) .term{border-bottom:1px dotted var(--accent);cursor:help}
:is(#doc,.terms-host) .tip{position:absolute;z-index:5;background:var(--surf2);color:var(--ink);border:1px solid var(--line-2);border-radius:4px;padding:8px 11px;font-size:13.5px;line-height:1.45;box-shadow:0 8px 24px var(--shade);pointer-events:none}`;

/** The document's own stylesheet. Every rule sits under #doc, so the page around it is untouched. It reads its
 *  colors and faces from custom properties the host page sets: --g, --surf, --surf2, --line, --line-2, --ink,
 *  --dim, --faint, --accent, --shade and --mono, and --display where the title and unit headings take another face. */
export const DOC_CSS = `
#doc{position:relative;color:var(--dim);font-size:15px;line-height:1.6;overflow-wrap:anywhere}
#doc :is(h1,h2,h3,p){margin:0}
#doc :is(h1,h2,h3){color:var(--ink);letter-spacing:-.005em}
#doc>h1,#doc .unit>h2{font-family:var(--display,inherit)}
#doc :focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:2px}
#doc h1{font-size:28px;line-height:1.2;margin-bottom:14px}
#doc .ov{background:var(--surf);border:1px solid var(--line);border-radius:4px;padding:16px;margin-bottom:24px;max-width:780px}
#doc .lbl{font-size:11.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--faint);font-weight:600;margin:12px 0 4px}
#doc .ov>.lbl:first-child{margin-top:0}
#doc .purpose{color:var(--ink);font-size:16px}
#doc .points{margin:0;padding-left:20px}
#doc .points li{margin:3px 0}
#doc .fns{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:0}
#doc .fns dt{color:var(--ink);font-weight:600}
#doc .fns dd{margin:0}
#doc .unit{padding:20px 0;border-top:1px solid var(--line)}
#doc .unit h2{font-size:20px;line-height:1.3;margin-bottom:8px}
#doc .plain{max-width:780px}
#doc .plain p+p{margin-top:8px}
#doc .finding{color:var(--ink);font-weight:600;font-size:16px}
#doc .lead{color:var(--ink);font-weight:600}
#doc .pair{display:grid;grid-template-columns:1fr;gap:16px 20px;margin-top:16px}
@media (min-width:800px){#doc .pair{grid-template-columns:1fr 1fr}}
#doc .depth{background:var(--surf);border:1px solid var(--line);border-radius:4px;padding:12px 16px}
#doc .depth h3{font-size:11.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--accent);margin-bottom:2px}
#doc .muted{color:var(--faint);font-size:13px}
#doc .kv{margin:0}
#doc .kv dt{color:var(--ink);font-weight:600;font-size:13.5px;margin-top:10px}
#doc .kv dd{margin:2px 0 0}
${TERM_CSS}
#doc .rec summary{cursor:pointer;color:var(--accent);font-weight:600;font-size:14px;padding:12px 0 4px}
#doc .recbody{border-left:2px solid var(--line-2);padding-left:16px}
#doc .md :is(h3,h4,h5,h6){font-size:15px;color:var(--ink);margin:14px 0 6px}
#doc .md :is(p,ul,ol){margin:8px 0}
#doc pre{background:var(--surf2);border:1px solid var(--line);border-radius:4px;padding:10px 12px;white-space:pre-wrap;font-family:var(--mono);font-size:12.5px;line-height:1.5;color:var(--ink);margin:8px 0}
#doc code{font-family:var(--mono);font-size:.92em}
#doc .tbl{overflow-x:auto;margin:8px 0}
#doc .tbl table{border-collapse:collapse;font-size:13px}
#doc .tbl :is(th,td){border:1px solid var(--line);padding:4px 8px;text-align:left;overflow-wrap:normal;vertical-align:top}
#doc .src{font-size:12px;color:var(--faint);margin:4px 0 12px}
#doc figure{margin:12px 0 0}
#doc figcaption{color:var(--ink);font-weight:600;font-size:13.5px}`;

/** Shows a marked word's meaning on hover, tap or focus, in the meaning box of the #doc or .terms-host that holds
 *  the word. It needs only that holder and its .tip, so a page with no theme switch can run it, and a page with
 *  several holders runs it once. */
export const TERMS_SCRIPT = `(function(){
if(window.__termsBox)return;window.__termsBox=1;
var tip=null;
function term(e){return e.target.closest?e.target.closest('.term'):null}
function show(t){var host=t.closest('#doc,.terms-host'),box=host&&host.querySelector('.tip');if(!box)return;if(tip&&tip!==box)tip.hidden=true;tip=box;tip.textContent=t.dataset.means;tip.hidden=false;var pr=host.getBoundingClientRect(),r=t.getBoundingClientRect(),w=Math.min(340,pr.width-24);tip.style.width=w+'px';tip.style.left=Math.max(12,Math.min(r.left-pr.left,pr.width-w-12))+'px';tip.style.top=(r.bottom-pr.top+6)+'px'}
function hide(){if(tip)tip.hidden=true}
document.addEventListener('pointerover',function(e){var t=term(e);if(t)show(t)});
document.addEventListener('pointerout',function(e){if(e.pointerType!=='mouse')return;var t=term(e);if(t&&!t.contains(e.relatedTarget))hide()});
document.addEventListener('pointerdown',function(e){if(!term(e))hide()});
document.addEventListener('focusin',function(e){var t=term(e);if(t)show(t)});
document.addEventListener('focusout',function(e){if(term(e))hide()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
})();`;
