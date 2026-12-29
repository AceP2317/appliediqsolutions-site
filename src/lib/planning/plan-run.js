/* A full planning run, level by level through the bill. The build plan sets
   each finished good's production in its week. Every item below is taken in
   low-level-code order, so an item is planned only once every parent that uses
   it has passed its demand down. A phantom carries no stock and passes its
   demand straight to its parts in the same week. An in-house assembly and a
   bought part are each netted by the single-part engine, with their own safety
   stock, lead time, minimum lot and rounding multiple. An assembly's planned
   order releases become demand on its parts in the week of release. A release
   that would fall before week 1 is late, and the parts it needs are needed in
   week 1. A bill line counts in a week only when it is in force on that week's
   Monday. Pure, and it returns the arithmetic line by line beside the answer. */
import { r6, qty, validOn, lineFactor } from "./shared.js";
import { lowLevelCodes, refuseUnplannable } from "./shortage.js";
import { netRequirements } from "./net-requirements.js";

/**
 * @param {object} p
 * @param {{id: string, kind: string, unit: string, conv?: object, onHand?: number}[]} p.items
 * @param {{parent: string, comp: string, qty: number, uom?: string, from?: string, to?: string}[]} p.bom
 * @param {string[]} p.weeks    each week's Monday, "YYYY-MM-DD", week 1 first
 * @param {{item: string, week: number, qty: number}[]} p.builds   finished goods to build
 * @param {{item: string, week: number, qty: number, uom?: string}[]} [p.receipts]
 * @param {Object<string, {safetyStock?: number, leadWeeks?: number, minLot?: number, rounding?: number}>} p.settings  one entry for every assembly and bought part
 * @returns {{answer: {item: string, releases: number[], late: number}[], gross: Object<string, number[]>, lines: string[]}}
 *   one answer entry for each assembly or bought part with any planned order, sorted by item
 */
export function planRun(p) {
  const N = p.weeks.length;
  const byId = refuseUnplannable(p.items, p.bom, "a planning run");
  const llc = lowLevelCodes(p.items, p.bom);
  const zeros = () => Array(N).fill(0);
  const gross = Object.fromEntries(p.items.map((i) => [i.id, zeros()]));
  const receipts = Object.fromEntries(p.items.map((i) => [i.id, []]));
  for (const r of p.receipts || []) {
    const it = byId.get(r.item);
    if (!it) throw new Error(`a receipt names ${r.item}, which is not an item`);
    if (it.kind !== "ASM" && it.kind !== "PURCH") throw new Error(`a receipt names ${r.item}, a ${it.kind === "FG" ? "finished good" : "phantom"}, and the run nets receipts only for assemblies and bought parts`);
    receipts[r.item].push({ week: r.week, qty: r.qty, ...(r.uom ? { uom: r.uom } : {}) });
  }
  for (const it of p.items) {
    if ((it.kind === "ASM" || it.kind === "PURCH") && !p.settings[it.id]) throw new Error(`${it.id} has no planning settings, so the run cannot net it`);
  }

  const lines = [], answer = [];
  const wk = (w) => `week ${w + 1}`;
  const byWeek = (xs) => xs.map((x, w) => `${wk(w)} ${qty(x)}`).join(", ");
  const order = [...p.items].sort((a, b) => llc.get(a.id) - llc.get(b.id) || a.id.localeCompare(b.id));
  for (const it of order) {
    let drive;
    if (it.kind === "FG") {
      drive = zeros();
      for (const b of p.builds) if (b.item === it.id) {
        if (b.week < 1 || b.week > N) throw new Error(`a build in week ${b.week} falls outside weeks 1 to ${N}`);
        drive[b.week - 1] = r6(drive[b.week - 1] + b.qty);
      }
      if (drive.some((x) => x)) lines.push(`${it.id} builds ${byWeek(drive)}.`);
    } else if (it.kind === "PHANTOM") {
      drive = gross[it.id].slice();
      if (drive.some((x) => x)) lines.push(`${it.id} is a phantom: it carries no stock, so its requirement ${byWeek(drive)} passes straight to its parts.`);
    } else {
      const s = p.settings[it.id];
      const g = gross[it.id];
      const w = netRequirements({
        weeks: N, unit: it.unit, conv: it.conv || {}, onHand: it.onHand || 0,
        safetyStock: s.safetyStock, leadWeeks: s.leadWeeks, minLot: s.minLot, rounding: s.rounding,
        gross: g, receipts: receipts[it.id],
      });
      const { releases, late } = w.answer;
      const ordered = releases.some((x) => x) || late > 0;
      if (ordered) answer.push({ item: it.id, releases, late });
      if (ordered || g.some((x) => x) || receipts[it.id].length) {
        lines.push(`${it.id}, ${it.kind === "ASM" ? "an in-house assembly" : "a bought part"} kept in ${it.unit}, gross ${byWeek(g)}:`, ...w.lines.map((l) => `  ${l}`));
      }
      if (it.kind === "PURCH") continue;
      drive = releases.slice();
      if (late > 0) {
        drive[0] = r6(drive[0] + late);
        lines.push(`${it.id}'s late ${qty(late)} has to start now, so its parts are needed in week 1 with its week 1 release: ${qty(drive[0])} started in week 1.`);
      }
    }
    for (const l of p.bom) {
      if (l.parent !== it.id) continue;
      const comp = byId.get(l.comp);
      const f = lineFactor(l, comp);
      const per = r6(l.qty * f);
      const used = [], skipped = [];
      for (let w = 0; w < N; w++) {
        if (!drive[w]) continue;
        if (!validOn(l, p.weeks[w])) { skipped.push(`${wk(w)} (${p.weeks[w]})`); continue; }
        const add = r6(drive[w] * per);
        gross[l.comp][w] = r6(gross[l.comp][w] + add);
        used.push(`${wk(w)} ${qty(drive[w])} × ${qty(per)} = ${qty(add)}`);
      }
      if (!used.length && !skipped.length) continue;
      const unitNote = f !== 1 ? ` (${qty(l.qty)} ${l.uom} = ${qty(per)} ${comp.unit})` : "";
      const window = l.from || l.to ? ` The line is in force ${l.from ? `from ${l.from}` : ""}${l.from && l.to ? " " : ""}${l.to ? `through ${l.to}` : ""}${skipped.length ? `, so it does not count in ${skipped.join(", ")}` : ""}.` : "";
      lines.push(`${it.id} → ${l.comp}, ${qty(per)} ${comp.unit} each${unitNote}: ${used.length ? used.join(", ") : "nothing in force"}.${window}`);
    }
  }
  answer.sort((a, b) => a.item.localeCompare(b.item));
  lines.push(answer.length ? `Planned orders: ${answer.map((a) => `${a.item} releases ${byWeek(a.releases)}, late ${qty(a.late)}`).join("; ")}.` : "Nothing needs a planned order.");
  return { answer, gross, lines };
}
