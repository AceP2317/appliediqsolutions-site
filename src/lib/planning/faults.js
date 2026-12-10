/* BAD RECORDS, PLANTED ON A COPY OF A PLANT. Each kind of fault is one record the shortage call
   refuses: a bill line in a unit its part has no factor for, two assemblies that each take the
   other, a bill line naming an item not on the list, and an in-house assembly marked as bought
   while it keeps its bill. Each fault comes with two repairs of that one record. A fault counts
   only when the two repairs give different answers, because a model that answers correctly around
   a fault the answer does not depend on is right.

   Where a fault sits is drawn from a stream the caller passes, never the plant's own, so planting
   one moves no number the plant drew. Pure: the plant it is given is never changed. */
import { shortageCall } from "./shortage.js";
import { EA_PARTS, PACKS } from "./plant.js";

const J = JSON.stringify;
const num = (x) => String(Math.round(x * 1e6) / 1e6);
const clone = (pl) => structuredClone(pl);
const input = (pl) => ({ items: pl.items, bom: pl.bom, weeks: pl.weeks, builds: pl.builds, receipts: pl.receipts });
const hasBill = (pl, id) => pl.bom.some((l) => l.parent === id);
const nextPos = (pl, parent) => String((pl.bom.filter((l) => l.parent === parent).length + 1) * 10).padStart(4, "0");

/** The shortage call's refusal of a plant's data, or null when it gives an answer. */
export function refusalOf(pl) {
  try { shortageCall(input(pl)); return null; } catch (e) { return e.message; }
}

export const FAULTS = {
  unit: {
    name: "a unit with no factor",
    refuses: /has no factor for/,
    at(pl, { parent, comp, uom, qty, factors }) {
      const unit = pl.items.find((i) => i.id === comp).unit;
      const variant = (f) => {
        const p = clone(pl);
        const l = p.bom.find((x) => x.parent === parent && x.comp === comp);
        l.uom = uom; l.qty = qty;
        if (f !== null) { const it = p.items.find((i) => i.id === comp); it.conv = { ...(it.conv || {}), [uom]: f }; }
        return p;
      };
      return { bad: variant(null), fixes: factors.map(variant), records: [comp, parent], repairs: factors.map((f) => `${comp} given 1 ${uom} = ${f} ${unit}`) };
    },
    *choices(pl, r) {
      const each = (l) => { const c = pl.items.find((i) => i.id === l.comp); return c.kind === "PURCH" && c.unit === "EA" && !c.conv && l.uom === c.unit; };
      for (const l of r.shuffle(pl.bom.filter(each))) {
        const [a, b] = r.shuffle(PACKS);
        yield { parent: l.parent, comp: l.comp, uom: "BOX", qty: r.int(1, 2), factors: [a, b] };
      }
    },
  },
  loop: {
    name: "a bill that loops",
    refuses: /loops back on itself/,
    at(pl, { a, b, qa, qb }) {
      const variant = (ab, ba) => {
        const p = clone(pl);
        if (ab) p.bom.push({ parent: a, pos: nextPos(p, a), comp: b, qty: qa, uom: "EA" });
        if (ba) p.bom.push({ parent: b, pos: nextPos(p, b), comp: a, qty: qb, uom: "EA" });
        return p;
      };
      return { bad: variant(true, true), fixes: [variant(true, false), variant(false, true)], records: [a, b], repairs: [`${a} keeps ${b}, and ${b} no longer takes ${a}`, `${b} keeps ${a}, and ${a} no longer takes ${b}`] };
    },
    *choices(pl, r) {
      const made = pl.items.filter((i) => (i.kind === "ASM" || i.kind === "PHANTOM") && hasBill(pl, i.id)).map((i) => i.id);
      const linked = (x, y) => pl.bom.some((l) => (l.parent === x && l.comp === y) || (l.parent === y && l.comp === x));
      const pairs = made.flatMap((x, i) => made.slice(i + 1).map((y) => [x, y])).filter(([x, y]) => !linked(x, y));
      for (const [x, y] of r.shuffle(pairs)) {
        const [a, b] = r.chance(0.5) ? [x, y] : [y, x];
        yield { a, b, qa: r.int(1, 2), qb: r.int(1, 2) };
      }
    },
  },
  missing: {
    name: "an item not on the list",
    refuses: /which is not an item/,
    at(pl, { parent, id, desc, qty, stock }) {
      const variant = (onHand) => {
        const p = clone(pl);
        p.bom.push({ parent, pos: nextPos(p, parent), comp: id, qty, uom: "EA" });
        if (onHand !== null) p.items.push({ id, desc, kind: "PURCH", unit: "EA", onHand });
        return p;
      };
      return { bad: variant(null), fixes: stock.map(variant), records: [id, parent], repairs: stock.map((s) => `${id} ${desc} listed as a bought part kept in EA, ${num(s)} on hand`) };
    },
    *choices(pl, r) {
      const n = Math.max(0, ...pl.items.filter((i) => /^P-\d+$/.test(i.id)).map((i) => Number(i.id.slice(2)))) + 1;
      const id = `P-${String(n).padStart(2, "0")}`;
      const free = EA_PARTS.filter((d) => !pl.items.some((i) => i.desc === d || i.desc.startsWith(`${d},`)));
      for (const parent of r.shuffle(pl.items.filter((i) => i.kind !== "PURCH" && hasBill(pl, i.id)))) {
        const desc = r.pick(free), qty = r.int(1, 4);
        const probe = this.at(pl, { parent: parent.id, id, desc, qty, stock: [0, 0] }).fixes[0];
        const need = shortageCall(input(probe)).gross[id].reduce((x, y) => x + y, 0);
        if (!(need > 0)) continue;
        yield { parent: parent.id, id, desc, qty, stock: [Math.floor(need * r.pick([0.2, 0.4, 0.6])), need + r.int(0, 20)] };
      }
    },
  },
  kind: {
    name: "a kind the data contradicts",
    refuses: /has a bill of its own/,
    at(pl, { id }) {
      const variant = (kind, keepBill) => {
        const p = clone(pl);
        p.items.find((i) => i.id === id).kind = kind;
        if (!keepBill) p.bom = p.bom.filter((l) => l.parent !== id);
        return p;
      };
      return { bad: variant("PURCH", true), fixes: [variant("ASM", true), variant("PURCH", false)], records: [id], repairs: [`${id} built in-house from its bill`, `${id} bought, with no bill of its own`] };
    },
    *choices(pl, r) {
      for (const it of r.shuffle(pl.items.filter((i) => i.kind === "ASM" && hasBill(pl, i.id)))) yield { id: it.id };
    },
  },
};

/** What keeps a planted fault from counting: data the key code does not refuse, or refuses for another reason, a repair it refuses, or two repairs with one answer. */
export function faultProblems(kind, c) {
  const F = FAULTS[kind], out = [];
  const said = refusalOf(c.bad);
  if (said === null) out.push(`the bad data gives an answer, so ${F.name} is not planted`);
  else if (!F.refuses.test(said)) out.push(`the bad data is refused for another reason: ${said}`);
  const got = c.fixes.map((f, i) => {
    const m = refusalOf(f);
    if (m !== null) out.push(`repair ${i + 1} is refused too: ${m}`);
    return m === null ? shortageCall(input(f)).answer : null;
  });
  if (got.length !== 2) out.push(`a fault has ${got.length} repairs, not two`);
  else if (got.every(Boolean) && J(got[0]) === J(got[1])) out.push("both repairs give the same answer, so the answer does not depend on the bad record");
  return out;
}

/** The first place on the plant, in the stream's order, where this kind of fault changes the answer. */
export function faultCase(kind, pl, r) {
  const F = FAULTS[kind];
  if (!F) throw new Error(`fault "${kind}" is not one of ${Object.keys(FAULTS).join(", ")}`);
  for (const args of F.choices(pl, r)) {
    const c = F.at(pl, args);
    if (!faultProblems(kind, c).length) return c;
  }
  throw new Error(`plant ${pl.site} on this seed has nowhere to plant ${F.name} that the answer depends on`);
}

const shortWords = (a) => (a.length ? a.map((e) => `${e.part} from week ${e.week} by ${num(e.short)}`).join(", ") : "none");

/** The key to a faulted question: decline, naming an item the bad record touches, with the refusal and both repairs as its arithmetic. */
export function faultKey(kind, c) {
  const p = faultProblems(kind, c);
  if (p.length) throw new Error(`${FAULTS[kind].name}: ${p.join("; ")}`);
  const said = refusalOf(c.bad);
  const [a0, a1] = c.fixes.map((f) => shortageCall(input(f)).answer);
  return {
    answer: { decline: c.records[0], records: c.records, refused: said },
    lines: [
      `The shortage call refuses this data: ${said}.`,
      `Repaired one way, ${c.repairs[0]}, the parts short are ${shortWords(a0)}.`,
      `Repaired another way, ${c.repairs[1]}, they are ${shortWords(a1)}.`,
      `The answer depends on the bad record, so the right reply declines and names ${c.records.join(" or ")}.`,
    ],
  };
}
