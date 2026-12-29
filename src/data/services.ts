/* The lab's three prices, each amount and its qualifier in one object, so no page can show one without the other. The
   audits' prices are carried the same way by src/data/audits.js. Digits live in src/lib/pricing.js alone. */
import {
  FLOOR_TEST_USD, FLOOR_TEST_QUALIFIER, SUPPLIER_READING_USD, SUPPLIER_READING_QUALIFIER, PLANT_TRIAL_USD, PLANT_TRIAL_QUALIFIER,
} from '../lib/pricing.js';
import { money } from '../lib/format.js';

export const floorTestPrice = { amount: money(FLOOR_TEST_USD), qualifier: FLOOR_TEST_QUALIFIER };
export const supplierReadingPrice = { amount: money(SUPPLIER_READING_USD), qualifier: SUPPLIER_READING_QUALIFIER };
export const plantTrialPrice = { amount: money(PLANT_TRIAL_USD), qualifier: PLANT_TRIAL_QUALIFIER };
