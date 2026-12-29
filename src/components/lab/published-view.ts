/* The published results as every page reads them: each record under src/data/lab/published/, put through the one
   reader that /lab/results/ was built on. A page that shows a score reads it here, so the home page's preview and the
   results page cannot disagree, and neither builds on a record the reader faulted. */
import { resultsView } from '../../lib/lab/published.js';

const files = import.meta.glob('../../data/lab/published/*.json', { eager: true, import: 'default' });
const chainFiles = import.meta.glob('../../data/lab/published/chain/*.json', { eager: true, import: 'default' });
const faultFiles = import.meta.glob('../../data/lab/published/fault/*.json', { eager: true, import: 'default' });
const named = (found: Record<string, unknown>) => Object.entries(found).map(([path, record]) => ({ name: path.split('/').pop(), record }));
const refuse = (what: string, faults: string[]) => {
  if (faults.length) throw new Error(`the published ${what} will not build on what the reader found:\n- ${faults.join('\n- ')}`);
};

/* What the paid runs cost, which promote.mjs writes beside the records. A glob, so its absence reaches the reader
   as a fault it names rather than as a failed import. */
const spend = Object.values(import.meta.glob('../../data/lab/spend.json', { eager: true, import: 'default' }))[0] ?? null;
export const publishedView = resultsView(named(files), { spend });
refuse('results', publishedView.faults);

/** The harder questions' band, one view per harder set; a set with no record draws nothing. */
export const harderViews = { chain: resultsView(named(chainFiles), { set: 'chain' }), fault: resultsView(named(faultFiles), { set: 'fault' }) };
refuse('chained results', harderViews.chain.faults);
refuse('bad-data results', harderViews.fault.faults);
