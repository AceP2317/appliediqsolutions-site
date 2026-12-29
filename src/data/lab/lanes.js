/* THE LAB'S LANES. A lane is one run folder with one cost rule. Naming a lane on the command line picks
   its folder, its verdicts file and its rule together, so no command can pair a paid run with the free
   rule.

   The free lane's runs must cost nothing, and the account's usage must not move while one runs. A paid
   lane's runs together must stay inside its ceiling, in dollars, and it calls only the models it names.
   Each lane's folder sits inside the lab's private folder, which git ignores. `dir` is the lane's folder
   under it, empty for the free lane's, which is the folder the lab has always used. The scripts join the
   two, so nothing here names the private folder.

   The ceilings add to five dollars, his limit of 2026-12-02 (D153), which raised D151's two. GPT-6.2 Sol
   joined both paid lanes that day. Particle-1's paid listing joined the harder lane only, because its
   free listing had no host for the harder questions; its everyday row stays the free one.

   `reply` is the longest reply a paid lane's call may run to, in tokens. The runner asks with it and refuses
   any other, and the results page prints the harder lane's, so the page cannot state a limit a run did not use.
   A free model on the harder questions is asked with its host's longest reply instead, from its own entry in
   models.js. */
const PAID = ['anthropic/claude-haiku-5.5', 'openai/gpt-6-luna', 'openai/gpt-6.2-sol'];

export const LANES = {
  free: { dir: '', ceiling: 0, models: null, reply: null, about: 'free models, whose runs must cost nothing' },
  'paid-base': { dir: 'paid-base', ceiling: 1.3, models: PAID, reply: 32000, about: "the paid models on today's questions" },
  'paid-hard': { dir: 'paid-hard', ceiling: 3.7, models: [...PAID, 'particle-ai/particle-1'], reply: 64000, about: "the paid models on the harder questions, with Particle-1's paid listing" },
};
export const DEFAULT_LANE = 'free';

/** A lane by name, carrying its name; an unknown name is refused rather than read as the free lane. */
export function lane(name = DEFAULT_LANE) {
  if (!Object.hasOwn(LANES, name)) throw new Error(`there is no lane "${name}"; the lanes are ${Object.keys(LANES).join(', ')}`);
  return { name, ...LANES[name] };
}

/** Whether a lane's runs may cost anything. */
export const paid = (l) => l.ceiling > 0;

/** Whether a model is one a paid lane calls, so its published row says it was paid for. */
export const paidModel = (id) => Object.values(LANES).some((l) => paid(l) && l.models.includes(id));
