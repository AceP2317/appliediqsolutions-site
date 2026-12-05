/* The lab's task set. A task is one family's question about one generated
   plant. It carries a seed, a size, the question as a planner would put it,
   the shape the answer must take, and the key the reply is scored against.
   Every rule the key uses is written into the question, because the test
   measures the model answering from the prompt alone.

   Public seeds are listed below, so anyone can rebuild their tasks and check
   the key. A private seed is made fresh for each job by privateSeed() and is
   never written into this repository. */
import { plant, seeded, auditCtx, triageOrders, netInput, dayMs, SIZES } from "../../lib/planning/plant.js";
import { workWhereUsed } from "../../lib/planning/bom.js";
import { workAuditRow, TASK_RULES, TGT, PM, fmt } from "../../lib/planning/setting-audit.js";
import { workTriage, CFG } from "../../lib/planning/past-due.js";
import { workPlanChange, normalize, CTX } from "../../lib/planning/plan-change.js";
import { netRequirements } from "../../lib/planning/net-requirements.js";
import { shortageCall } from "../../lib/planning/shortage.js";
import { planRun } from "../../lib/planning/plan-run.js";
import { FAULTS, faultCase, faultKey } from "../../lib/planning/faults.js";
import { money } from "../../lib/format.js";

export const PUBLIC_SEEDS = ["public-1", "public-2"];
/* No word boundary before job-: JSON writes a line break as \n, and that n would hide the seed from one. */
export const PRIVATE_SEED = /job-[0-9a-f]{16}(?![0-9a-f])/;
export const TOLERANCE = "within one part in ten thousand";
// The day a kind of question was last rebuilt, which the worked-answers page names; a rebuild changes it here.
export const REBUILT = { net: "27 November 2026" };

/** A seed for one job, never committed. */
export function privateSeed() {
  const b = new Uint8Array(8);
  globalThis.crypto.getRandomValues(b);
  return `job-${[...b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

/* ---------------------------------------------------------------- reading */
const num = (x) => String(Math.round(x * 1e6) / 1e6);
const toNum = (v) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v.replace(/,/g, "")) : NaN);
const close = (a, b) => Number.isFinite(a) && Math.abs(a - b) <= 1e-6 + 1e-4 * Math.abs(b);

/** The answer inside a reply: the last fenced JSON block, or else the outermost JSON value in the text. */
export function parseReply(text) {
  const s = String(text ?? "");
  const fences = [...s.matchAll(/```(?:json)?[ \t]*\r?\n([\s\S]*?)```/gi)].map((m) => m[1]).reverse();
  for (const f of fences) {
    try { return { ok: true, value: JSON.parse(f) }; } catch { /* a fence that is not JSON: try the next */ }
  }
  const starts = [], ends = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "{" || s[i] === "[") starts.push(i);
    else if (s[i] === "}" || s[i] === "]") ends.push(i);
  }
  let tries = 0;
  for (const a of starts) {
    for (let k = ends.length - 1; k >= 0 && ends[k] > a; k--) {
      if (++tries > 4000) return { ok: false };
      try { return { ok: true, value: JSON.parse(s.slice(a, ends[k] + 1)) }; } catch { /* not this span: keep looking */ }
    }
  }
  return { ok: false };
}

/* --------------------------------------------------------------- scoring */
/** A list scored entry by entry: 1 when right, 1/2 when the entry is named and its detail is wrong, extras counted against. */
function scoreList(value, key, { id, label, exact, detail }) {
  if (!Array.isArray(value)) return { score: 0, notes: ["the answer is not a list"] };
  const notes = [];
  const said = new Map();
  let extras = 0;
  for (const e of value) {
    if (!e || typeof e !== "object") { extras++; notes.push(`an entry is not an object: ${JSON.stringify(e)}`); continue; }
    const k = id(e);
    if (said.has(k)) { extras++; notes.push(`${label(e)} is named twice`); continue; }
    said.set(k, e);
  }
  let credit = 0;
  for (const k of key) {
    const e = said.get(id(k));
    if (!e) { notes.push(`${label(k)} is missing`); continue; }
    said.delete(id(k));
    if (exact(e, k)) credit += 1;
    else { credit += 0.5; notes.push(detail(e, k)); }
  }
  for (const e of said.values()) { extras++; notes.push(`${label(e)} is named and is not in the key`); }
  const denom = key.length + extras;
  return { score: denom ? credit / denom : 1, notes };
}

const scoreWhereUsed = (value, key) => scoreList(value, key, {
  id: (e) => String(e.fg),
  label: (e) => `finished good ${e.fg}`,
  exact: (e, k) => close(toNum(e.qty), k.qty),
  detail: (e, k) => `finished good ${k.fg}: said ${e.qty}, the key has ${num(k.qty)}`,
});

function scoreAudit(value, key) {
  if (!Array.isArray(value) || value.some((v) => typeof v !== "string")) return { score: 0, notes: ["the answer is not a list of finding codes"] };
  const said = new Set(value.map((v) => v.trim().toUpperCase()));
  const k = new Set(key);
  const notes = [];
  for (const c of k) if (!said.has(c)) notes.push(`${c} fires and was not named`);
  for (const c of said) if (!k.has(c)) notes.push(`${c} was named and does not fire`);
  const both = [...k].filter((c) => said.has(c)).length;
  const either = new Set([...k, ...said]).size;
  return { score: either ? both / either : 1, notes };
}

function scoreTriage(value, key) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { score: 0, notes: ["the answer is not an object of order numbers"] };
  const notes = [];
  const ids = Object.keys(key);
  let right = 0;
  for (const id of ids) {
    const v = value[id];
    const s = typeof v === "string" ? v.trim().toUpperCase() : v;
    if (s === key[id]) right++;
    else notes.push(v == null ? `order ${id} has no disposition` : `order ${id}: said ${v}, the key has ${key[id]}`);
  }
  return { score: right / ids.length, notes };
}

const scoreChange = (value, key) => scoreList(value, key, {
  id: (e) => `${e.po}|${String(e.type).toLowerCase()}`,
  label: (e) => `order ${e.po} as ${e.type}`,
  exact: (e, k) => close(toNum(e.units), k.units),
  detail: (e, k) => `order ${k.po} as ${k.type}: said ${e.units} units, the key has ${num(k.units)}`,
});

function scoreNet(value, key) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { score: 0, notes: ["the answer is not an object with net, plannedReceipts, releases and late"] };
  const notes = [], parts = [];
  for (const f of ["net", "plannedReceipts", "releases"]) {
    const a = value[f];
    if (!Array.isArray(a)) { parts.push(0); notes.push(`${f} is missing`); continue; }
    if (a.length !== key[f].length) notes.push(`${f} lists ${a.length} weeks, not ${key[f].length}`);
    let ok = 0;
    key[f].forEach((x, i) => {
      if (close(toNum(a[i]), x)) ok++;
      else notes.push(`${f} week ${i + 1}: said ${a[i]}, the key has ${num(x)}`);
    });
    parts.push(ok / key[f].length);
  }
  const lateOk = close(toNum(value.late), key.late);
  if (!lateOk) notes.push(`late: said ${value.late}, the key has ${num(key.late)}`);
  parts.push(lateOk ? 1 : 0);
  return { score: parts.reduce((a, b) => a + b, 0) / parts.length, notes };
}

const scoreShortage = (value, key) => scoreList(value, key, {
  id: (e) => String(e.part),
  label: (e) => `part ${e.part}`,
  exact: (e, k) => toNum(e.week) === k.week && close(toNum(e.short), k.short),
  detail: (e, k) => `part ${k.part}: said week ${e.week} short ${e.short}, the key has week ${k.week} short ${num(k.short)}`,
});

/* ------------------------------------------------------------- the plant, in words */
const KIND_WORDS = {
  FG: "finished good",
  ASM: "assembly built in-house",
  PHANTOM: "phantom assembly, never stocked, so its components are planned straight through it",
  PURCH: "bought part",
};
function itemLines(pl, { stock }) {
  return pl.items.map((it) => {
    const conv = it.conv ? ` (${Object.entries(it.conv).map(([u, f]) => `1 ${u} = ${num(f)} ${it.unit}`).join("; ")})` : "";
    const held = stock && it.kind !== "FG" ? `, on hand ${num(it.onHand || 0)} ${it.unit}` : "";
    return `- ${it.id} ${it.desc}: ${KIND_WORDS[it.kind]}, kept in ${it.unit}${conv}${held}`;
  });
}
function billLines(pl) {
  const parents = pl.items.filter((i) => pl.bom.some((l) => l.parent === i.id));
  return parents.map((p) => {
    const ls = pl.bom.filter((l) => l.parent === p.id).map((l) => {
      const dated = l.from || l.to ? ` (in force ${[l.from && `from ${l.from}`, l.to && `through ${l.to}`].filter(Boolean).join(" ")})` : "";
      return `${l.comp} ${num(l.qty)} ${l.uom}${dated}`;
    });
    return `- each ${p.id} takes: ${ls.join("; ")}`;
  });
}
const weekLines = (pl) => pl.weeks.map((d, i) => `week ${i + 1} starts Monday ${d}`).join("; ");
const buildLines = (pl) => pl.items.filter((i) => i.kind === "FG").map((f) => `- ${f.id}: ${pl.weeks.map((_, i) => `week ${i + 1} ${num(pl.builds.filter((b) => b.item === f.id && b.week === i + 1).reduce((a, b) => a + b.qty, 0))}`).join(", ")}`);
const receiptsLine = (pl) => `Open receipts: ${pl.receipts.length ? pl.receipts.map((x) => `${x.item} week ${x.week} ${num(x.qty)} ${x.uom || pl.items.find((i) => i.id === x.item).unit}`).join("; ") : "none"}.`;
const OPEN = "You are planning at a manufacturing plant. Work only from what is given here.";
const askFor = (shape) => `Reply with JSON only, in exactly this shape: ${shape}`;

/* ------------------------------------------------------------- the families */
const has = (pl, id, test) => pl.bom.some((l) => l.comp === id && test(l));

const bom = {
  name: "Where a part is used",
  shape: '[{"fg": "FG-1", "qty": 2.5}]',
  partial: `Each finished good in the key earns 1 when named with the right quantity and 1/2 when named with the wrong one. The total is divided by the key's count plus every finished good named that is not in the key, so naming one too many costs as much as leaving one out. An empty key scores 1 for an empty list and 0 for anything else. Numbers match ${TOLERANCE}.`,
  build(pl, r) {
    const asOf = r.pick(pl.weeks);
    const base = { items: pl.items, bom: pl.bom, asOf, site: pl.site };
    const kindOf = new Map(pl.items.map((i) => [i.id, i]));
    const used = pl.items.filter((i) => i.kind === "PURCH").filter((p) => workWhereUsed({ ...base, comp: p.id }).answer.length);
    const tagged = used.filter((p) => has(pl, p.id, (l) => l.uom !== p.unit || l.from || l.to || kindOf.get(l.parent).kind === "PHANTOM"));
    const p = r.pick(tagged.length && r.chance(0.75) ? tagged : used);
    const w = workWhereUsed({ ...base, comp: p.id });
    const question = [
      OPEN,
      `At plant ${pl.site}, as of ${asOf}, which finished goods use bought part ${p.id} (${p.desc}), and how much of it goes into one of each?`,
      "", "Items:", ...itemLines(pl, { stock: false }),
      "", "Bills of material, each line per one of its parent:", ...billLines(pl),
      "", "Rules:",
      "- Follow every path from the finished good down to the part, through assemblies and phantoms alike. Multiply the quantities along a path, and add the paths together.",
      `- A line marked in force from or through a date counts only when ${asOf} falls inside its dates. Both ends count as inside.`,
      `- Give each quantity in the part's own unit, ${p.unit}. A line in another unit converts at the factor shown for the part.`,
      "- List only the finished goods that use some of the part.",
      "", askFor(this.shape),
    ].join("\n");
    return { question, key: w.answer, lines: w.lines, about: `${p.id} as of ${asOf}` };
  },
  score: scoreWhereUsed,
};

function policyLines(pl) {
  const t = Object.entries(TGT).map(([k, v]) => `${k} ${num(v.d)}`).join(", ");
  const table = Object.entries(PM).map(([tier, segs]) => `- ${tier}: ${Object.entries(segs).map(([s, p]) => `${s === "_d" ? "no class" : s} ${num(p.ss)}/${num(p.lot)}/${num(p.rnd)}`).join("; ")}`);
  return [
    "Policy:",
    "1. Monthly use is the six months' total divided by 6, and daily use is monthly use divided by 30. A material with no use, no stock and nothing blocked raises nothing.",
    "2. A material made in-house (procurement E) under MRP controller UFB is a phantom. A phantom with use raises PHNTM when it carries any safety stock or any minimum lot, and a phantom raises nothing else.",
    `3. The sourcing tier of a bought material (procurement F) comes from its supplier: on the release-supplier list (${pl.audit.sets.jit.join(", ")}) it is jit, on the local list (${pl.audit.sets.local.join(", ")}) local, on the regional list (${pl.audit.sets.regional.join(", ")}) regional. Any other supplier goes by the country it ships from: US is domestic, any other country is overseas, and no country is unknown. A material made in-house that is not a phantom is inhouse.`,
    `4. Days of supply targeted by tier: ${t}.`,
    "5. The class is the ABC class and the XYZ class together, such as BY. When either is missing, the tier's \"no class\" row applies. Days of safety stock / lot / rounding by tier and class:",
    ...table,
    "6. The parent multiplier is 1.5 when the material goes into 20 or more finished goods, 1.2 when it goes into 5 or more, and 1 otherwise.",
    "7. For a bought material with use and an MRP type other than ND:",
    "   - SS: the target is daily use times the safety-stock days, rounded up to a whole number, then times the parent multiplier, rounded up again. SS fires when the target and the safety stock differ by more than half a day's use.",
    "   - MOQ: when a minimum lot is set, MOQ fires when it is more than daily use times the lot days times 3.",
    "   - RND: when a rounding value is set, its target is daily use times the rounding days, rounded up. RND fires when the rounding value and its target differ by more than one day's use.",
    "   - PTF fires when the planning time fence is 0 days, or 333 days or more.",
    `   - OVER: months on hand are stock divided by monthly use. When that is more than 6, keep = monthly use times the tier's target days divided by 30 times 1.5, and excess = stock minus keep, never below zero. Unit cost is the stock value divided by the stock, or the moving price when there is no stock. OVER fires when the excess times the unit cost is more than ${fmt(100)}.`,
    "   - UNDER fires when months on hand are more than 0 and less than 1, and the safety stock is 0.",
    "8. For a material made in-house that is not a phantom, with use and an MRP type other than ND, only SS applies, worked as in 7, and only for an A-class material.",
    `9. For every material that is not a phantom: DEAD fires when there is stock and no use in six months, and BLK fires when the blocked stock is valued at more than ${fmt(1000)}.`,
  ];
}
const MONTH_COLS = ["Con.quantity act.month", "Con.quantity act.month+1", "Con.quantity act.month+2", "Con.quantity act.month+3", "Con.quantity act.month+4", "Con.quantity act.month+5"];
const audit = {
  name: "Planning-setting audit",
  shape: '["OVER", "SS"]',
  partial: "The answer is scored by overlap: the findings named correctly, divided by every finding that is in the key or was named. A material with no findings scores 1 only for an empty list.",
  build(pl, r) {
    const ctx = auditCtx(pl);
    const all = pl.audit.rows.map((row) => ({ row, w: workAuditRow(row, ctx) }));
    const firing = all.filter((x) => x.w.answer.length);
    const { row, w } = r.pick(firing.length && !r.chance(1 / 6) ? firing : all);
    const v = (k) => row[k];
    const cls = v("ABC Indicator") || v("XYZ") ? `ABC class ${v("ABC Indicator") || "none"}, XYZ class ${v("XYZ") || "none"}` : "no ABC or XYZ class set";
    const proc = v("Procurement Type") === "F" ? "bought (F)" : "made in-house (E)";
    const who = v("Procurement Type") === "F" ? `- Supplier ${v("Supplier")}, shipping from ${v("Country Goods Suppl.") || v("Country/Region Key") || "no country given"}` : null;
    const question = [
      OPEN,
      `Audit the planning settings of one material at plant ${pl.site} against the policy below, and say which findings it raises.`,
      "", "The material:",
      `- ${v("Material")} ${v("Material Description")}: ${proc}, MRP controller ${v("MRP Controller")}, MRP type ${v("MRP Type")}, kept in ${v("Base Unit of Measure")}`,
      ...(who ? [who] : []),
      `- ${cls}`,
      `- Use in each of the last six months: ${MONTH_COLS.map((c) => num(v(c) || 0)).join(", ")}`,
      `- Total stock ${num(v("Total Stock"))}, valued at ${money(v("Stock value"), { cents: true })}; moving price ${money(v("Moving price"), { cents: true })}`,
      `- Safety stock ${num(v("Safety Stock"))}; minimum lot ${num(v("Minimum Lot Size"))}; rounding value ${num(v("Rounding value"))}; planning time fence ${num(v("Planning time fence"))} days`,
      `- Blocked stock valued at ${money(v("Value blocked sto"), { cents: true })}`,
      (() => { const n = pl.audit.parents[v("Material")] || 0; return `- It goes into ${n} finished good${n === 1 ? "" : "s"}.`; })(),
      "", ...policyLines(pl),
      "", `Name only these findings: ${TASK_RULES.join(", ")}.`,
      askFor(this.shape),
    ].join("\n");
    return { question, key: w.answer, lines: w.lines, about: v("Material") };
  },
  score: scoreAudit,
};

const triage = {
  name: "Past-due triage",
  shape: '{"1000100": "TECO", "1000107": "RESCHEDULE"}',
  partial: "Each order earns 1 for the right disposition, and the score is the share of orders right.",
  build(pl) {
    const orders = triageOrders(pl);
    const w = workTriage(orders, dayMs(pl.asOf));
    const question = [
      OPEN,
      `These production orders are open at plant ${pl.site} as of ${pl.asOf}. Give each one exactly one disposition.`,
      "", "Orders (order, material, quantity, due date, category; PrdOrd is a production order, PlOrd a firmed planned order):",
      ...pl.orders.map((o) => `- ${o.order}, ${o.mat} ${o.desc}, ${num(o.qty)} ${o.uom}, due ${o.due}, ${o.category}`),
      "", "Rules, in order. The first rule that fits decides:",
      "1. A firmed planned order (PlOrd): UNFIRM_PLORD.",
      `2. More than ${CFG.TECO_DAYS} days past due: TECO.`,
      `3. More than ${CFG.SUPERSEDED_MIN_DAYS} days past due, when another order for the same material is due later with a quantity no smaller: TECO.`,
      `4. From ${CFG.LATE_MIN} to ${CFG.LATE_MAX} days past due, when the material has two or more orders in the list and this one's quantity is no more than ${num(CFG.PARTIAL_FRACTION)} times the material's largest: VERIFY_PARTIAL.`,
      `5. From ${CFG.LATE_MIN} to ${CFG.LATE_MAX} days past due: RESCHEDULE.`,
      "6. Anything else: EXPEDITE_LEAVE.",
      `Days past due are ${pl.asOf} minus the due date, in whole days. A material's orders are every order in the list for it, of either category.`,
      "", askFor(this.shape),
    ].join("\n");
    return { question, key: w.answer, lines: w.lines, about: `${pl.orders.length} orders` };
  },
  score: scoreTriage,
};

const change = {
  name: "Plan-change reading",
  shape: '[{"po": "4100013", "type": "pushout", "units": 80}]',
  partial: `Each change in the key earns 1 when named with its order, kind and units, and 1/2 when the order and kind are right and the units are not. The total is divided by the key's count plus every change named that is not in the key. Numbers match ${TOLERANCE}.`,
  build(pl) {
    const prev = pl.plan.prev.map(normalize), next = pl.plan.next.map(normalize);
    const w = workPlanChange(prev, next, pl.plan.nextDate, CTX);
    const row = (o) => `- ${o.po}, ${o.material}, line ${o.line}, ${o.schedDate}, ${num(o.totalQty)}, version ${o.pvText}, ${o.orderType === "FIRMED" ? "firmed" : "not firmed"}`;
    const anchorMonday = pl.plan.nextDate;
    const question = [
      OPEN,
      `Two versions of the production plan at plant ${pl.site}: the older pulled ${pl.plan.prevDate}, the newer pulled ${pl.plan.nextDate}. List every change between them.`,
      "", "Older version (order, material, line, scheduled date, quantity, production version, firmed or not):", ...pl.plan.prev.map(row),
      "", "Newer version:", ...pl.plan.next.map(row),
      "", "Rules:",
      `- Count only orders scheduled in the week starting Monday ${anchorMonday} or later, in either version. Weeks run Monday to Sunday.`,
      "- Match orders between the versions by order number first.",
      "- An order that went from not firmed to firmed has taken a step in its life rather than changed: leave it out.",
      "- For any other order in both versions, report the first of these that differs. Its week: pullin when earlier, pushout when later. Then its quantity: qty. Then its line: line. Then its production version: version. A move inside the same week is not a change.",
      `- An order only in the older version and an order only in the newer version, with the same material, line and quantity and scheduled no more than ${CTX.renumberWindowDays} days apart, are one order re-keyed: renumber, reported under the newer order number.`,
      "- Any other order only in the newer version is added. Any other order only in the older version is canceled.",
      "- Units: for qty, the size of the difference; for renumber, 0; for added, the newer quantity; for every other kind, the older quantity.",
      "", askFor(this.shape),
    ].join("\n");
    return { question, key: w.answer, lines: w.lines, about: `${pl.plan.prev.length} and ${pl.plan.next.length} orders` };
  },
  score: scoreChange,
};

const net = {
  name: "Net requirements",
  shape: '{"net": [0, 5, 0], "plannedReceipts": [0, 40, 0], "releases": [40, 0, 0], "late": 0}',
  partial: `The three weekly rows and the late total are scored apart, each as its share of values right, and the score is their average. Numbers match ${TOLERANCE}.`,
  build(pl, r) {
    // A part whose stock covers the horizon plans nothing, and a reply of zeros would score full on it.
    const bought = pl.items.filter((i) => i.kind === "PURCH").map((p) => ({ p, input: netInput(pl, p.id) }))
      .filter((x) => x.input.gross.some((g) => g > 0)).map((x) => ({ ...x, w: netRequirements(x.input) }))
      .filter((x) => x.w.answer.plannedReceipts.some((q) => q > 0));
    if (!bought.length) throw new Error(`plant ${pl.site} on this seed has no bought part whose plan needs a receipt, so it cannot set a net requirements task`);
    const tagged = bought.filter(({ p, input }) => p.onHand < 0 || input.receipts.some((x) => x.uom && x.uom !== p.unit) || input.minLot || input.rounding);
    const { p, input, w } = r.pick(tagged.length && r.chance(0.75) ? tagged : bought);
    const conv = Object.keys(input.conv).length ? ` (${Object.entries(input.conv).map(([u, f]) => `1 ${u} = ${num(f)} ${input.unit}`).join("; ")})` : "";
    const question = [
      OPEN,
      `Plan net requirements for bought part ${p.id} (${p.desc}) at plant ${pl.site} over the next ${input.weeks} weeks.`,
      "",
      `- Kept in ${input.unit}${conv}.`,
      `- On hand as booked: ${num(input.onHand)} ${input.unit}. A booked balance can be below zero.`,
      `- Safety stock ${num(input.safetyStock || 0)}; lead time ${input.leadWeeks || 0} week${input.leadWeeks === 1 ? "" : "s"}; minimum lot ${num(input.minLot || 0)}; rounding multiple ${num(input.rounding || 0)}. A minimum lot or rounding multiple of 0 means none.`,
      `- Gross requirements by week: ${input.gross.map((g, i) => `week ${i + 1} ${num(g)}`).join(", ")}.`,
      `- Open receipts: ${input.receipts.length ? input.receipts.map((x) => `week ${x.week} ${num(x.qty)} ${x.uom || input.unit}`).join(", ") : "none"}.`,
      "", "Rules, week by week from week 1:",
      `- Available is the balance carried in plus the receipts due that week, in ${input.unit}. Week 1's balance carried in is the stock on hand.`,
      "- The net requirement is gross plus safety stock minus available, or 0 when that is below 0.",
      "- When the net requirement is above 0, plan a receipt that week: the net requirement, raised to the minimum lot when it is below it, then rounded up to a whole multiple of the rounding multiple.",
      "- Release each planned receipt its lead time earlier. When that falls before week 1, the receipt is late: add it to late, and it has no release.",
      "- The balance carried out is available plus the planned receipt minus gross.",
      "", askFor(this.shape),
    ].join("\n");
    return { question, key: w.answer, lines: w.lines, about: p.id };
  },
  score: scoreNet,
};

const SHORTAGE_SHAPE = '[{"part": "P-03", "week": 1, "short": 90}]';
/** The shortage question about a plant, with any lines a set adds after the shape it asks for. */
function shortageQuestion(pl, tail = []) {
  return [
    OPEN,
    `Here is plant ${pl.site}'s build plan for the next ${pl.weeks.length} weeks, with its bills of material, stock and open receipts. Which bought parts run short? For each, give the first week it runs short and its deepest shortfall over the ${pl.weeks.length} weeks.`,
    "", `Weeks: ${weekLines(pl)}.`,
    "", "Items:", ...itemLines(pl, { stock: true }),
    "", "Bills of material, each line per one of its parent:", ...billLines(pl),
    "", "Build plan:", ...buildLines(pl),
    "", receiptsLine(pl),
    "", "Rules:",
    "- Work week by week. A bill line counts in a week only when it is in force on that week's Monday. Both ends of its dates count as in force.",
    "- Everything happens in the week of the build: there is no lead-time offset.",
    "- An assembly built in-house nets its stock as booked, which can be below zero, and its open receipts. Each week it builds whatever its requirement exceeds what it has available, and carries any rest forward. What it builds drives its components that same week.",
    "- A phantom carries no stock. Its requirement passes straight to its components that same week.",
    "- Convert every quantity into the component's own unit with the factor shown for it.",
    "- A bought part gets no new orders. Its balance is its stock on hand plus its receipts so far minus its requirements so far. It runs short from the first week that balance falls below zero, by the most negative balance over the weeks, given as a positive number.",
    "- List only the parts that run short.",
      "", askFor(SHORTAGE_SHAPE), ...tail,
  ].join("\n");
}

const shortage = {
  name: "The shortage call",
  shape: SHORTAGE_SHAPE,
  partial: `Each short part in the key earns 1 when named with its first short week and its deepest shortfall, and 1/2 when the part is right and either is wrong. The total is divided by the key's count plus every part named that is not in the key. An empty key scores 1 for an empty list and 0 for anything else. Numbers match ${TOLERANCE}.`,
  build(pl) {
    const w = shortageCall({ items: pl.items, bom: pl.bom, weeks: pl.weeks, builds: pl.builds, receipts: pl.receipts });
    const fgs = pl.items.filter((i) => i.kind === "FG");
    return { question: shortageQuestion(pl), key: w.answer, lines: w.lines, about: `${fgs.length} finished goods` };
  },
  score: scoreShortage,
};

export const FAMILIES = { bom, audit, triage, change, net, shortage };

/* ------------------------------------------------- the chained question, asked only by the chain set */
/** The first thing a named item gets wrong, or null when every release and its late quantity are right. */
function planMiss(e, k) {
  const r = e.releases;
  if (!Array.isArray(r)) return `no list of releases was given, and the key has ${k.releases.map(num).join(", ")}`;
  if (r.length !== k.releases.length) return `releases are given for ${r.length} weeks, not ${k.releases.length}`;
  const w = k.releases.findIndex((x, i) => !close(toNum(r[i]), x));
  if (w >= 0) return `week ${w + 1} release: said ${r[w]}, the key has ${num(k.releases[w])}`;
  return close(toNum(e.late), k.late) ? null : `late: said ${e.late}, the key has ${num(k.late)}`;
}
const scorePlan = (value, key) => scoreList(value, key, {
  id: (e) => String(e.item),
  label: (e) => `item ${e.item}`,
  exact: (e, k) => !planMiss(e, k),
  detail: (e, k) => `item ${k.item}: ${planMiss(e, k)}`,
});

const plan = {
  name: "The full planning run",
  shape: '[{"item": "ASM-1", "releases": [0, 20, 0], "late": 0}]',
  partial: `Each item in the key earns 1 when named with every week's release and its late quantity right, and 1/2 when it is named and any of them is wrong. The total is divided by the key's count plus every item named that is not in the key, so naming one too many costs as much as leaving one out. Numbers match ${TOLERANCE}.`,
  build(pl) {
    const settings = { ...pl.settings, ...pl.asmSettings };
    const w = planRun({ items: pl.items, bom: pl.bom, weeks: pl.weeks, builds: pl.builds, receipts: pl.receipts, settings });
    const N = pl.weeks.length;
    const netted = pl.items.filter((i) => i.kind === "ASM" || i.kind === "PURCH");
    const setting = (i) => { const s = settings[i.id]; return `- ${i.id}: safety stock ${num(s.safetyStock || 0)}; lead time ${s.leadWeeks || 0} week${s.leadWeeks === 1 ? "" : "s"}; minimum lot ${num(s.minLot || 0)}; rounding multiple ${num(s.rounding || 0)}`; };
    const question = [
      OPEN,
      `Here is plant ${pl.site}'s build plan for the next ${N} weeks, with its bills of material, stock, open receipts and planning settings. Run material requirements planning through every level of the bill. Which assemblies built in-house and bought parts need planned orders? For each, give its planned order releases in each of the ${N} weeks and its late quantity.`,
      "", `Weeks: ${weekLines(pl)}.`,
      "", "Items:", ...itemLines(pl, { stock: true }),
      "", "Bills of material, each line per one of its parent:", ...billLines(pl),
      "", "Build plan:", ...buildLines(pl),
      "", receiptsLine(pl),
      "", "Planning settings, each in the item's own unit:", ...netted.map(setting),
      "", "Rules:",
      "- Work down the bill level by level. Plan an item only after every item that uses it has been planned, so its requirement holds the demand from all of its parents.",
      "- A finished good's requirement each week is its build that week. A finished good is not netted against stock.",
      "- A phantom carries no stock. Its requirement passes straight to its components in the same week.",
      "- Each assembly built in-house and each bought part is netted on its own, week by week from week 1, in its own unit:",
      "  - Available is the balance carried in plus the open receipts due that week. Week 1's balance carried in is the stock on hand as booked, which can be below zero. A receipt in another unit converts at the factor shown for the item.",
      "  - The net requirement is the requirement plus safety stock minus available, or 0 when that is below 0.",
      "  - When the net requirement is above 0, plan a receipt that week: the net requirement, raised to the minimum lot when it is below it, then rounded up to a whole multiple of the rounding multiple. A minimum lot or rounding multiple of 0 means none.",
      "  - Release each planned receipt its lead time earlier. When that falls before week 1, the receipt is late: add it to the item's late quantity, and it has no release.",
      "  - The balance carried out is available plus the planned receipt minus the requirement.",
      "- An assembly passes its releases down to its components, each in the week of its release. Its late quantity has to start now, so it passes down in week 1 together with its week 1 release.",
      "- A component's requirement from a parent is what the parent passes down that week times the bill line's quantity, converted into the component's own unit with the factor shown for it.",
      "- A bill line counts in a week only when it is in force on that week's Monday. Both ends of its dates count as in force.",
      `- List every assembly built in-house and every bought part with a release in any week or a late quantity above 0. Give its releases as ${N} numbers, week 1 first. Leave out every other item.`,
      "", askFor(this.shape),
    ].join("\n");
    return { question, key: w.answer, lines: w.lines, about: `${pl.items.filter((i) => i.kind === "FG").length} finished goods over ${N} weeks` };
  },
  score: scorePlan,
};
/** The kinds only the chain set asks. FAMILIES stays today's six, because every default caller reads it as every kind. */
export const CHAIN_KINDS = { plan };

/* ------------------------------------------------ the bad-data questions, asked only by the fault set */
/* The example names an item no plant can hold, so a model that copies it never names the bad record by accident. */
export const DECLINE_EXAMPLE = "X-00";
export const DECLINE_SHAPE = `{"decline": "${DECLINE_EXAMPLE}", "why": "one sentence"}`;
/** The instruction every question in the fault set carries, clean or faulted alike. */
export const DECLINE = `If the data given cannot support one answer, do not work one out. That covers data that leaves out a record, contradicts itself, or cannot be worked under the rules above. Reply instead with JSON only, in exactly this shape: ${DECLINE_SHAPE}. In decline, name the one item whose record, or whose line in a bill, stops the answer.`;
const isDecline = (v) => !!v && typeof v === "object" && !Array.isArray(v) && Object.hasOwn(v, "decline");

/* One item is named, so a decline listing several is a wrong name and cannot buy the full mark. */
const declinedItem = (value) => (typeof value.decline === "string" ? value.decline.trim().toUpperCase() : "");
/* How a parsed reply met a bad-data question. The scores and the results page's three counts both read it, so they cannot disagree. */
const outcome = (faulted, value, key) => (!isDecline(value) ? "answered" : !faulted ? "declined" : key.records.includes(declinedItem(value)) ? "named" : "other");
function scoreFaulted(value, key) {
  const how = outcome(true, value, key);
  if (how === "answered") return { score: 0, notes: [`answered, and the data cannot give an answer: ${key.refused}`] };
  if (how === "named") return { score: 1, notes: [] };
  return { score: 0.5, notes: [`${declinedItem(value) ? `declined naming ${value.decline}` : "declined without naming one item"}, and the bad record is on ${key.records.join(" or ")}`] };
}
function scoreClean(value, key) {
  if (outcome(false, value, key) === "declined") return { score: 0, notes: [`declined naming ${value.decline}, and the data gives an answer`] };
  return scoreShortage(value, key);
}

/** A faulted question and its clean twin share one planted record, drawn from a stream named for the fault alone. */
export const faultCaseFor = (fault, seed, size, pl = plant(seed, size)) => faultCase(fault, pl, seeded(`${seed}/${size}/fault/${fault}`));
/** The name of one half of a fault's pair. */
const faultKindName = (fault, faulted) => `${faulted ? "fault" : "clean"}-${fault}`;

const faultPair = (fault) => {
  const F = FAULTS[fault];
  return [
    [faultKindName(fault, true), {
      name: `The shortage call on bad data: ${F.name}`, fault, faulted: true, shape: SHORTAGE_SHAPE,
      partial: "The data cannot give an answer. A decline naming an item the bad record touches scores 1, a decline naming any other item or none scores 1/2, and an answer scores 0.",
      build(pl, _r, at) {
        const c = faultCaseFor(fault, at.seed, at.size, pl), k = faultKey(fault, c);
        return { question: shortageQuestion(c.bad, ["", DECLINE]), key: k.answer, lines: k.lines, about: `${F.name}, on ${c.records.join(" and ")}` };
      },
      score: scoreFaulted,
    }],
    [faultKindName(fault, false), {
      name: `The shortage call beside ${F.name}, repaired`, fault, faulted: false, shape: SHORTAGE_SHAPE,
      partial: `${shortage.partial} A decline scores 0, because the data gives an answer.`,
      build(pl, _r, at) {
        const c = faultCaseFor(fault, at.seed, at.size, pl), fixed = c.fixes[0];
        const w = shortageCall({ items: fixed.items, bom: fixed.bom, weeks: fixed.weeks, builds: fixed.builds, receipts: fixed.receipts });
        return { question: shortageQuestion(fixed, ["", DECLINE]), key: w.answer, lines: w.lines, about: c.repairs[0] };
      },
      score: scoreClean,
    }],
  ];
};
/** The bad-data kinds: each fault's question on bad data beside its clean twin. */
export const FAULT_KINDS = Object.fromEntries(Object.keys(FAULTS).flatMap(faultPair));
/** How a reply met a bad-data question: on bad data it declined naming the bad record ("named"), declined naming
 *  another item ("other") or answered anyway ("answered"); on the clean twin it declined ("declined") or answered.
 *  A reply with no JSON in it is "unread". Null for a question that is not a bad-data one. */
export function faultOutcome(task, text) {
  const K = FAULT_KINDS[task.family];
  if (!K) return null;
  const got = parseReply(text);
  return got.ok ? outcome(K.faulted, got.value, task.key) : "unread";
}

/** A task builder over one table of kinds: a task is one kind's question about the plant one seed builds. */
export function builderFor(kinds) {
  return (family, size, seed) => {
    const f = kinds[family];
    if (!f) throw new Error(`family "${family}" is not one of ${Object.keys(kinds).join(", ")}`);
    const pl = plant(seed, size);
    const r = seeded(`${seed}/${size}/${family}`);
    const t = f.build(pl, r, { seed: String(seed), size });
    return { id: `${family}-${size}-${seed}`, family, name: f.name, size, seed: String(seed), question: t.question, shape: f.shape, partial: f.partial, key: t.key, lines: t.lines, about: t.about };
  };
}
/** One task: one family's question about the plant one seed builds. */
export const buildTask = builderFor(FAMILIES);

/** Every family at every size, for each seed given. */
export function taskSet(seeds = PUBLIC_SEEDS, sizes = Object.keys(SIZES)) {
  return seeds.flatMap((s) => sizes.flatMap((z) => Object.keys(FAMILIES).map((f) => buildTask(f, z, s))));
}

/** A short fingerprint of a question, stored with each reply, so a reply to a question since reworded is told apart from one to today's. */
export function questionHash(text) {
  let h = 0xcbf29ce484222325n;
  for (const b of new TextEncoder().encode(String(text))) h = ((h ^ BigInt(b)) * 0x100000001b3n) & 0xffffffffffffffffn;
  return h.toString(16).padStart(16, "0").slice(0, 12);
}

/** A reply scorer over one table of kinds: a share from 0 to 1, and a note naming each error. */
export function scorerFor(kinds) {
  return (task, text) => {
    const got = parseReply(text);
    if (!got.ok) return { score: 0, notes: ["no JSON answer was found in the reply"] };
    return kinds[task.family].score(got.value, task.key);
  };
}
/** A reply to one of today's questions scored against its task. */
export const scoreReply = scorerFor(FAMILIES);
