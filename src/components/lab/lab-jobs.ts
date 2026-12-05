/* The lab's three jobs as a page shows them: the signed wording in src/data/offer.js, each job's price object, and
   the contact form's row its button opens. It sits under src/components because check-dist.mjs counts a price as
   rendered only where a page or component names its object, and src/data only declares them. */
import { jobs, contactJobs } from '../../data/offer.js';
import { floorTestPrice, supplierReadingPrice, plantTrialPrice } from '../../data/services';
import { FLOOR_TEST_USD, SUPPLIER_READING_USD, PLANT_TRIAL_USD } from '../../lib/pricing.js';
import { PUBLIC_SEEDS } from '../../data/lab/tasks.js';
import { seedTasks } from '../../data/lab/sets.js';

type Price = { amount: string; qualifier: string; usd: number };
const PRICES: Record<string, Price> = {
  floorTest: { ...floorTestPrice, usd: FLOOR_TEST_USD },
  supplierReading: { ...supplierReadingPrice, usd: SUPPLIER_READING_USD },
  plantTrial: { ...plantTrialPrice, usd: PLANT_TRIAL_USD },
};

/** Every figure the jobs' wording names. One Floor test is built from one seed, so it asks that seed's questions in every set. */
export const jobFigs = {
  floorTest: floorTestPrice.amount,
  supplierReading: supplierReadingPrice.amount,
  plantTrial: plantTrialPrice.amount,
  floorAsks: seedTasks(PUBLIC_SEEDS[0]).length,
};

export const labJobs = Object.entries(jobs).map(([key, job]) => {
  const price = PRICES[key];
  if (!price) throw new Error(`the lab job "${key}" has no price object`);
  if (job.delivers !== price.qualifier) throw new Error(`the ${job.name} panel's delivery line is not its price's qualifier`);
  const row = contactJobs.find((c) => c.label === job.button);
  if (!row) throw new Error(`the ${job.name} button "${job.button}" names no job on the contact form`);
  return { key, ...job, usd: price.usd, href: `/contact/?intent=${row.key}` };
});
