/* THE LAB'S RESULTS, worked from its run files. Pure: nothing here reads a file or draws a screen,
   so the check runs the same arithmetic the report does.

   A run file keeps every reply word for word with a fingerprint of the question it answered. Each
   reply is scored again here with today's scorer, so a scorer fix reaches every stored reply at no
   cost. A reply whose question has since been reworded is refused rather than scored, because it
   answered a different question. Means are taken over answered replies only: a call that failed or
   was cut off is unanswered, never a zero. A zero is split by whether any answer could be read.

   One merge reads one question set (sets.js), named by the kind of each reply. Every run in the
   lane's folder still counts toward the lane's cost, whichever set it asked. */
import { questionHash, parseReply } from './tasks.js';
import { lane as laneNamed, paid, DEFAULT_LANE } from './lanes.js';
import { set as setNamed, setOf, settles, cutOff, DEFAULT_SET } from './sets.js';

/** One verdict per reply read. The last is only for a full-marks reply read because it holds more than one JSON value. */
export const VERDICTS = {
  'model-wrong': 'the model was wrong',
  'scorer-misread': 'the scorer misread the reply',
  'question-unclear': 'the question was unclear',
  'key-wrong': 'the key is wrong',
  'scored-right': 'scored right, though the reply holds more than one answer',
};
export const ARMS = ['run', 'spend', 'ceiling', 'reviewed', 'full'];
const STAND_IN = 'stand-in/';
const LIVE_PROVIDER = 'openrouter';

/** The name a reply goes by in the reviews file: the run's start, the model, the task and the run number. */
export const replyRef = (record, c) => `${record.startedAt}|${c.model}|${c.task}|${c.run}`;

/** How many separate JSON values a reply holds, read left to right; a value inside another is not counted again. */
export function jsonValues(text) {
  const s = String(text ?? '');
  let n = 0, i = 0, tries = 0;
  while (i < s.length && tries++ < 20000) {
    if (s[i] !== '{' && s[i] !== '[') { i++; continue; }
    let depth = 0, inStr = false, end = -1;
    for (let j = i; j < s.length; j++) {
      const ch = s[j];
      if (inStr) { if (ch === '\\') j++; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true;
      else if (ch === '{' || ch === '[') depth++;
      else if (ch === '}' || ch === ']') { if (--depth === 0) { end = j; break; } }
    }
    if (end < 0) { i++; continue; }
    try { JSON.parse(s.slice(i, end + 1)); n++; i = end + 1; } catch { i++; }
  }
  return n;
}

const mean = (xs) => (xs.length ? xs.reduce((a, x) => a + x.score, 0) / xs.length : null);
const byKey = (xs, keys, field) => Object.fromEntries(keys.map((k) => [k, mean(xs.filter((x) => x[field] === k))]));

/** One run file's summary: its settings, its readings of the account and what it spent. A run file from before
 *  lanes existed carries no lane, and every such run was a free one. */
export function runSummary(name, r) {
  const account = r.account || [];
  return {
    name, day: r.date, startedAt: r.startedAt, lane: r.lane ?? DEFAULT_LANE, provider: r.provider, settings: r.settings || {}, tasks: r.tasks || {},
    keyVariable: r.key?.variable ?? null, before: account.find((a) => a.when === 'before') || null,
    after: [...account].reverse().find((a) => a.when === 'after') || null, cap: r.cap, spent: r.spent ?? null,
    calls: r.calls, planned: r.planned, free: r.free || [], dropped: r.dropped || [], stopped: r.stopped ?? null,
    served: Object.fromEntries((r.models || []).map((m) => [m.requested, m.served || []])),
  };
}

const usageOf = (a) => (a && Number.isFinite(a.usage) ? a.usage : null);

/** What one run cost: the spend it recorded call by call, or the move in the account's usage across it when that
 *  is larger, because the account is what was billed. Null when the run recorded no spend. */
export function runCost(run) {
  if (!Number.isFinite(run.spent)) return null;
  const b = usageOf(run.before), a = usageOf(run.after);
  return b === null || a === null ? run.spent : Math.max(run.spent, a - b);
}

/** What a lane's runs cost together, and the runs whose cost cannot be told. */
export function laneTotal(runs) {
  const unknown = runs.filter((r) => runCost(r) === null).map((r) => r.name);
  return { total: runs.reduce((a, r) => a + (runCost(r) ?? 0), 0), unknown };
}

/** Every run file merged into one set of replies, each scored again with today's scorer. files: [{ name, record }].
 *  lane names the lane the files were read from, and a file recording another lane is a problem. set names the
 *  question set whose replies are kept; a reply to another set's question is left for that set's reading. */
export function mergeRuns(files, { lane = DEFAULT_LANE, set = DEFAULT_SET } = {}) {
  const S = setNamed(set);
  const problems = [], runs = [], replies = [], seen = new Set(), tasks = new Map(), elsewhere = new Set();
  const taskFor = (c) => {
    const k = `${c.family}|${c.size}|${c.seed}`;
    if (!tasks.has(k)) { try { tasks.set(k, S.build(c.family, c.size, c.seed)); } catch { tasks.set(k, null); } }
    return tasks.get(k);
  };
  for (const { name, record: r } of files) {
    if (!r || r.kind !== 'planning-lab run') { problems.push(`${name} is not a lab run file`); continue; }
    if (seen.has(r.startedAt)) { problems.push(`${name} repeats the run started ${r.startedAt}, so it was read once`); continue; }
    seen.add(r.startedAt);
    const run = runSummary(name, r);
    if (run.lane !== lane) problems.push(`${name} was run in the ${run.lane} lane and sits in the ${lane} lane's folder`);
    const results = r.results || [];
    const unknown = [...new Set(results.map((c) => c.family).filter((k) => !setOf(k)))];
    if (unknown.length) problems.push(`${name} holds replies to the kind${unknown.length > 1 ? 's' : ''} ${unknown.map((k) => `"${k}"`).join(', ')}, which no question set asks`);
    const sets = [...new Set(results.map((c) => setOf(c.family)?.name).filter(Boolean))];
    if (sets.length > 1) problems.push(`${name} holds replies from the ${sets.join(' and ')} sets, and one run asks one set`);
    run.set = sets.length === 1 ? sets[0] : null;
    runs.push(run);
    for (const c of results) {
      if (setOf(c.family) !== S) { elsewhere.add(replyRef(r, c)); continue; }
      const task = taskFor(c);
      const current = !!task && questionHash(task.question) === c.qhash;
      const s = c.answered && current ? S.score(task, c.reply) : null;
      replies.push({
        ref: replyRef(r, c), file: name, day: r.date, model: c.model, served: c.served ?? null, run: c.run,
        task: c.task, family: c.family, size: c.size, seed: c.seed, current,
        answered: !!c.answered, stale: !!c.answered && !current, error: c.error ?? null, finish: c.finish ?? null, reply: c.reply ?? null,
        storedScore: c.score ?? null, score: s ? s.score : null, notes: s ? s.notes : [],
        zero: s && s.score === 0 ? (parseReply(c.reply).ok ? 'read-wrong' : 'no-answer') : null,
        values: c.answered ? jsonValues(c.reply) : 0, tokens: c.tokens ?? null, seconds: c.seconds ?? null, cut: cutOff(c, S),
        cost: c.cost ?? null, counted: c.counted ?? null, ceiling: c.ceiling ?? null,
      });
    }
  }
  /* A reply's ref opens with its run's start, so with its run number this is the order each model was asked each question. */
  const asked = (x) => `${x.ref.split('|')[0]}|${String(x.run).padStart(4, '0')}`;
  const hostStopped = new Set();
  for (const x of [...replies].sort((a, b) => asked(a).localeCompare(asked(b)))) {
    if (x.cut !== 'host' || !x.current) continue;
    x.again = hostStopped.has(`${x.model}|${x.task}`);
    hostStopped.add(`${x.model}|${x.task}`);
  }
  const families = Object.keys(S.kinds), sizes = S.sizes;
  const models = [...new Set(replies.map((x) => x.model))].map((model) => {
    const mine = replies.filter((x) => x.model === model), scored = mine.filter((x) => x.score !== null);
    return {
      model, served: [...new Set(mine.map((x) => x.served).filter(Boolean))],
      asked: mine.length, answered: mine.filter((x) => x.answered).length, unanswered: mine.filter((x) => !x.answered).length,
      stale: mine.filter((x) => x.stale).length, scored: scored.length, mean: mean(scored),
      byFamily: byKey(scored, families, 'family'), bySize: byKey(scored, sizes, 'size'),
      dropped: runs.some((r) => r.dropped.includes(model)),
    };
  });
  const taskList = new Map(S.tasks().map((t) => [t.id, t]));
  for (const t of tasks.values()) if (t && !taskList.has(t.id)) taskList.set(t.id, t);
  return { lane, set: S.name, runs, replies, elsewhere, models, tasks: [...taskList.values()], families, sizes, problems, rescored: replies.filter((x) => x.score !== null && x.score !== x.storedScore).length };
}

/** A reply that must be read: scored below full marks, or holding more than one JSON value. */
export const needsReading = (x) => x.score !== null && (x.score < 1 || x.values > 1);

/** What the reviews file says about the replies: what is unread, the faults found and fixed, and what is wrong with the file. */
export function reviewState(merged, reviews = {}) {
  const byRef = new Map(merged.replies.map((x) => [x.ref, x]));
  const problems = [];
  for (const [ref, v] of Object.entries(reviews)) {
    const x = byRef.get(ref);
    if (!x) { if (!merged.elsewhere?.has(ref)) problems.push(`the reviews file names ${ref}, which no run file holds`); }
    else if (!VERDICTS[v?.verdict]) problems.push(`the reviews file gives ${ref} the verdict "${v?.verdict}", which is not one of ${Object.keys(VERDICTS).join(', ')}`);
    else if (v.verdict === 'scored-right' && x.score !== 1) problems.push(`the reviews file says ${ref} was scored right, but it scores ${x.score} and "scored-right" is only for full marks`);
  }
  const given = (v) => merged.replies.filter((x) => reviews[x.ref]?.verdict === v);
  const faults = given('scorer-misread');
  return {
    need: merged.replies.filter(needsReading),
    unread: merged.replies.filter((x) => needsReading(x) && !VERDICTS[reviews[x.ref]?.verdict]),
    read: merged.replies.filter((x) => VERDICTS[reviews[x.ref]?.verdict]),
    faults, fixed: faults.filter((x) => x.score !== null && x.score !== reviews[x.ref].score),
    unclear: given('question-unclear'), keyWrong: given('key-wrong'), problems,
  };
}

/** What a run still owes: tasks asked and not yet answered on today's question, stale replies, dropped models. */
export function owed(merged, against = null) {
  const out = [];
  for (const m of merged.models) {
    const mine = merged.replies.filter((x) => x.model === m.model);
    const done = new Set(mine.filter((x) => settles(x)).map((x) => x.task));
    const wanted = against || [...new Set(mine.map((x) => x.task))];
    const missing = wanted.filter((t) => !done.has(t));
    if (missing.length) out.push(`${m.model}: ${missing.length} task(s) not yet answered on today's question (${missing.slice(0, 4).join(', ')}${missing.length > 4 ? ', and more' : ''})`);
    const staleOpen = mine.filter((x) => x.stale && !done.has(x.task)).length;
    if (staleOpen) out.push(`${m.model}: ${staleOpen} reply(ies) answered a question since reworded and must be asked again`);
    if (m.dropped) out.push(`${m.model} was dropped mid-run after failing three calls in a row`);
  }
  return out;
}

const money = (x) => `$${Number(x).toFixed(6)}`;

/** What each check arm refuses, and what is still owed. arm: run, spend, ceiling, reviewed or full. The lane
 *  the runs were read from sets the cost rule: spend is that rule, and ceiling reads only the lane's total. */
export function armProblems(arm, merged, reviews = {}, L = laneNamed(merged.lane ?? DEFAULT_LANE)) {
  if (!ARMS.includes(arm)) return { problems: [`"${arm}" is not one of ${ARMS.join(', ')}`], owed: [] };
  const S = setNamed(merged.set ?? DEFAULT_SET);
  const problems = [...merged.problems];
  if (!merged.runs.length) problems.push('no run file was read');
  if (L.models) for (const m of merged.models) if (!L.models.includes(m.model)) problems.push(`${m.model} was run in the ${L.name} lane, which calls only ${L.models.join(' and ')}`);
  const standIn = merged.runs.filter((r) => r.provider !== LIVE_PROVIDER || merged.replies.some((x) => x.file === r.name && x.model.startsWith(STAND_IN)));
  const live = () => {
    for (const r of standIn) problems.push(`${r.name} names a stand-in model or provider, and a stand-in's scores are not a measurement`);
    for (const r of merged.runs) if (usageOf(r.before) === null) problems.push(`${r.name} carries no reading of the account before its first call, so it was not a live run`);
  };
  const spend = () => {
    for (const r of merged.runs) {
      if (r.spent !== 0) problems.push(Number.isFinite(r.spent) ? `${r.name} spent ${money(r.spent)}, and a free run spends nothing` : `${r.name} records no spend figure, so it cannot be shown to have cost nothing`);
      const b = usageOf(r.before), a = usageOf(r.after);
      if (b === null || a === null) problems.push(`${r.name} lacks the account's usage ${b === null ? 'before' : 'after'} the run, so no change in it can be ruled out`);
      else if (Math.abs(a - b) > 1e-12) problems.push(`${r.name}: the account's usage moved from ${money(b)} to ${money(a)} during the run`);
    }
    for (const x of merged.replies) if ((x.cost ?? 0) > 0 || (x.counted ?? 0) > 0) problems.push(`${x.ref} was billed ${money(Math.max(x.cost ?? 0, x.counted ?? 0))}`);
  };
  const ceiling = () => {
    const { total, unknown } = laneTotal(merged.runs);
    for (const n of unknown) problems.push(`${n} records no spend figure, so the ${L.name} lane's total cannot be added up`);
    if (total > L.ceiling + 1e-9) problems.push(`the ${L.name} lane's runs cost ${money(total)} together, past its ceiling of ${money(L.ceiling)}`);
  };
  const cost = () => (paid(L) ? ceiling() : spend());
  const enough = () => {
    const scored = merged.replies.filter((x) => x.score !== null);
    if (scored.length < S.need) problems.push(`${scored.length} of the ${S.need} answered replies the run needs were scored on today's questions`);
    for (const f of merged.families) if (!scored.some((x) => x.family === f)) problems.push(`no answered reply covers the family "${S.kinds[f].name}"`);
  };
  const reviewed = () => {
    const s = reviewState(merged, reviews);
    problems.push(...s.problems);
    if (s.unread.length) problems.push(`${s.unread.length} of ${s.need.length} replies that must be read have no verdict yet (${s.unread.slice(0, 3).map((x) => x.ref).join('; ')})`);
    if (s.keyWrong.length) problems.push(`${s.keyWrong.length} reply(ies) were found to have a wrong key (${s.keyWrong.map((x) => x.task).join(', ')}); a wrong key stops the build and goes to the operator`);
    const unfixed = s.faults.filter((x) => !s.fixed.includes(x));
    if (unfixed.length) problems.push(`${unfixed.length} scorer fault(s) are recorded and not yet fixed: those replies score what they scored when read (${unfixed.slice(0, 3).map((x) => x.ref).join('; ')})`);
    const open = s.unclear.filter((x) => !x.stale);
    if (open.length) problems.push(`${open.length} reply(ies) were judged to answer an unclear question that has not been reworded (${[...new Set(open.map((x) => x.task))].join(', ')})`);
  };
  if (arm === 'run') { live(); cost(); enough(); }
  if (arm === 'spend') cost();
  if (arm === 'ceiling') ceiling();
  if (arm === 'reviewed') reviewed();
  let against = null;
  if (arm === 'full') {
    live(); cost(); enough(); reviewed();
    const publicIds = S.tasks().map((t) => t.id);
    against = publicIds;
    const answeredAll = (model) => publicIds.every((t) => merged.replies.some((x) => x.model === model && x.task === t && settles(x, S)));
    const did = S.cutOffAsked ? 'answered, or run out of reply room on,' : 'answered';
    if (L.models) {
      for (const m of L.models) if (!answeredAll(m)) problems.push(`${m}, which the ${L.name} lane calls, has not ${did} every one of the ${publicIds.length} public tasks`);
    } else if (S.fullModels) {
      const complete = merged.models.filter((m) => answeredAll(m.model));
      if (complete.length < S.fullModels) problems.push(`${complete.length} of the ${S.fullModels} models a full run needs ${did} every one of the ${publicIds.length} public tasks`);
    } else {
      for (const m of merged.models) if (!answeredAll(m.model)) problems.push(`${m.model} was asked the ${S.name} set and has not ${did} every one of its ${publicIds.length} public tasks`);
    }
  }
  return { problems: [...new Set(problems)], owed: owed(merged, against) };
}
