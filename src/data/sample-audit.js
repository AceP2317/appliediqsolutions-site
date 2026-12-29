/* THE SAMPLE AUDIT REPORT at /audit/sample/ (D155): one invented repair shop in the invented town of Marker Nine.
   Every hour and every dollar is worked out below from the inputs, so no total is typed and none can disagree with
   its own arithmetic. No real business, client or employer stands behind any figure here. */
export const WEEKS = 50;

/** What an hour of each person costs the shop, payroll included. Invented, like everything else in this file. */
export const RATES = { owner: 45, writer: 24, parts: 22, mechanic: 34, books: 26 };
export const PEOPLE = { owner: 'Owner', writer: 'Service writer', parts: 'Parts person', mechanic: 'Mechanics', books: 'Bookkeeper' };

/** One ordinary month, counted at each stage a job passes through. */
export const STAGES = [
  { key: 'asked', name: 'Asked for a price', count: 62 },
  { key: 'quoted', name: 'Got one', count: 41 },
  { key: 'booked', name: 'Booked the job', count: 23 },
  { key: 'finished', name: 'Finished', count: 22 },
  { key: 'paid', name: 'Paid inside 30 days', count: 13 },
];

/** Each recommendation: the hours a week it gives back, and whose. `avoids` is a monthly bill not taken on. */
const RAW = [
  { key: 'prices', who: 'owner', perWeek: 4, when: 1 },
  { key: 'board', who: 'mechanic', perWeek: 4, when: 1 },
  { key: 'import', who: 'parts', perWeek: 4.5, when: 2 },
  { key: 'invoice', who: 'books', perWeek: 2.5, when: 2 },
  { key: 'draft', who: 'writer', perWeek: 2, when: 3 },
  { key: 'receptionist', avoids: 399, when: 0 },
];
export const LINES = RAW.map((r) => (r.avoids
  ? { ...r, hours: 0, dollars: r.avoids * 12, avoided: true }
  : { ...r, rate: RATES[r.who], hours: r.perWeek * WEEKS, dollars: r.perWeek * WEEKS * RATES[r.who] }));
const counted = LINES.filter((l) => !l.avoided);
const usd = (n) => `$${n.toLocaleString('en-US')}`;
export const TOTALS = {
  hours: counted.reduce((n, l) => n + l.hours, 0),
  dollars: counted.reduce((n, l) => n + l.dollars, 0),
  avoided: LINES.filter((l) => l.avoided).reduce((n, l) => n + l.dollars, 0),
  unanswered: STAGES[0].count - STAGES[1].count,
};

/** What each {name} mark in the sample's wording (src/data/audits.js) fills from. */
export const MARKS = {
  asked: String(STAGES[0].count),
  unanswered: String(TOTALS.unanswered),
  booking: String(STAGES[1].count - STAGES[2].count),
  hours: String(TOTALS.hours),
  dollars: usd(TOTALS.dollars),
  weeks: String(WEEKS),
  monthly: usd(RAW.find((r) => r.avoids).avoids),
  yearly: usd(TOTALS.avoided),
};
export const lineMarks = (l) => ({ ...MARKS, perWeek: String(l.perWeek ?? ''), hours: String(l.hours), dollars: usd(l.dollars), rate: l.rate ? usd(l.rate) : '' });
export const fillMarks = (text, marks = MARKS) => text.replace(/\{(\w+)\}/g, (m, k) => {
  if (!(k in marks)) throw new Error(`the sample report's wording names {${k}}, which nothing fills`);
  return marks[k];
});
export { usd };
