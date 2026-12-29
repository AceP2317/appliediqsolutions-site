// /llms-full.txt — the expanded AI-assistant brief (llmstxt.org convention).
// Everything an AI assistant needs to answer questions about this practice
// accurately: the audits, the lab, and every working demo's full prose. Built
// from the same data files the pages render.
//
// The derived lists cannot go stale and the sentences around them can, so treat
// this file as part of any positioning change.
//
// All content here is already public on the site.
import type { APIRoute } from 'astro';
import { demos } from '../data/demos';
import { flagship } from '../data/flagship';
import { capabilities } from '../data/home';
import { briefs, showcase } from '../data/offer.js';
import { briefWords, businessPage, aiPage, how, showcaseWords, contactWords, chrome, offers, hrefOf } from '../data/audits.js';
import { labJobs, jobFigs } from '../components/lab/lab-jobs';
import { PAGES as LAB_PAGES } from '../data/lab/reading-copy.js';
import { fill } from '../lib/lab/reading-render.js';
import { countWord } from '../lib/count-words.js';
import { taskSet } from '../data/lab/tasks.js';
import { shelfSlugs, shelfCount, workGroups } from '../data/demos';
import { DEADLINES } from '../data/deadlines';
import { REPLY_LINE } from '../lib/reply-window.js';

export const GET: APIRoute = ({ site }) => {
  const origin = new URL(site!).origin;

  const tools = demos
    .map(
      (d) => `### ${d.name}
URL: ${origin}/work/${d.slug}/
The problem: ${d.problem}
${d.about}`
    )
    .join('\n\n');

  // Replaced the old "two ways in" (small vs. established) block: the catalog's
  // spine is now problem SHAPE, not company size (D29). Each shape carries what
  // it looks like at a small business and, where one exists, the tool proving
  // the same shape at industrial scale.
  const shapes = capabilities
    .map((c) => {
      const proof = c.proofSlug ? demos.find((d) => d.slug === c.proofSlug) : undefined;
      const parts = [`- **${c.title}** — ${c.body}`];
      if (c.atShop) parts.push(`At a small business: ${c.atShop}`);
      if (proof) parts.push(`Proven live: ${proof.name} (${origin}/work/${proof.slug}/).`);
      if (c.atScale) parts.push(`Same shape at industrial scale: ${c.atScale.label} (${origin}${c.atScale.href}).`);
      return parts.join(' ');
    })
    .join('\n');
  /* THE SHELF, and the group flagged off-shelf, built here rather than inline.
     Inline they needed a nested template literal inside the body's own template
     literal, and the inner backtick closed the outer one — the build did NOT
     error, it printed the source of the expression into the published file as
     plain text. Every other list in this file is a named const for that reason,
     and this is why /llms-full.txt is read after every build rather than
     assumed. */
  const shelfLine = (slug: string) => {
    const d = demos.find((x) => x.slug === slug)!;
    return `- **${d.name}** (${origin}/work/${d.slug}/) — ${d.tagline}`;
  };
  const shelfList = shelfSlugs.map(shelfLine).join('\n');
  const offShelfList = workGroups
    .filter((g) => g.band === 'local' && g.offShelf)
    .flatMap((g) => g.slugs)
    .map(shelfLine)
    .join('\n');

  /* THE AUDITS LEAD SINCE D155 (2026-12-25), each price printed straight before its qualifier. */
  const auditBlocks = offers
    .map((o) => `### ${o.name}, ${o.price}
${o.qualifier}

${[o.who, o.what, o.delivers, o.takes].filter(Boolean).join(' ')}${o.provides ? ` What the client provides: ${o.provides}` : ''}
${o.button}: ${origin}${hrefOf(o)}`)
    .join('\n\n');

  /* The lab's three jobs follow (D150). Every sentence about it is his signed wording from src/data/offer.js,
     and each job's price is printed straight before its delivery line, which is its qualifier. */
  const jobBlocks = labJobs
    .map((j) => `### ${j.name}, ${fill(j.price, jobFigs)}
${j.delivers}

${fill(j.who, jobFigs)} ${fill(j.what, jobFigs)} ${j.takes} What the client provides: ${j.provides}
${j.button}: ${origin}${j.href}`)
    .join('\n\n');
  const labPages = [
    `- **${LAB_PAGES.lab.title}** (${origin}/lab/): ${briefs.pages.lab}`,
    `- **${briefs.pages.resultsTitle}** (${origin}/lab/results/): ${fill(briefs.pages.results, { tasks: taskSet().length })}`,
    `- **${LAB_PAGES.worked.title}** (${origin}/lab/worked/): ${briefs.pages.worked}`,
    `- **${LAB_PAGES.supplier.title}** (${origin}/lab/supplier/): ${briefs.pages.supplier}`,
  ].join('\n');
  const scaleCount = workGroups.filter((g) => g.band === 'scale').reduce((n, g) => n + g.slugs.length, 0);
  const showcaseTitle = fill(showcase.title, { toolCount: countWord(scaleCount, { capital: true }) });

  const body = `# AppliedIQ Solutions — full brief

${briefWords.summary}

AppliedIQ Solutions is the solo practice of Ian Provencher. ${chrome.homeDescription}

THE POSITIONING IS THE CAREER. Before a line of code the trades were run from the inside: five and a half years on a restaurant floor at a casino, a bank's consumer lending operations, cash management at a second bank, a clinical practice's scheduling and records, and a licensed insurance practice — four of them on one street in New Bern, NC — and now the planning floor of an appliance plant. That is the differentiator, because it is the one thing a competitor cannot publish about themselves. Every audit is done by someone who has been the person fighting that spreadsheet at midnight, in that trade, answerable for the outcome.

${briefWords.auditsHeading}

${auditBlocks}

### What a business audit report holds
${businessPage.holds.items.map((s) => `- ${s}`).join('\n')}
${businessPage.holds.small}

### ${how.title}
${how.steps.map((s, i) => `${i + 1}. ${s.t}. ${s.b}`).join('\n')}

### ${businessPage.not.title}
${businessPage.not.body}

- **Business audits** (${origin}/audit/): ${businessPage.description}
- **AI audits** (${origin}/audit/ai/): ${aiPage.description}
- **Sample report** (${origin}/audit/sample/): ${briefWords.sample}

${briefs.labSection.join('\n\n')}

${briefWords.aiHeading}

${jobBlocks}

## The lab's pages
${labPages}

${briefs.showcaseSection}

${showcaseTitle} ${showcaseWords.body}

The operator is current, not retired from the work — he works supply-chain problems at real industrial scale, inside a major manufacturer. That depth (material shortages and expediting, inventory policy, production planning and capacity, order fulfillment, engineering change, inbound logistics, and the SAP planning data under all of it) is what the factory tools are built from, and what the full AI audits are scored on.

## The problem shapes — the spine of the catalog
Organized by problem SHAPE, not company size. A one-person shop and a global manufacturer hit the same handful of problems; only the nouns change. This is why a tool built for a manufacturing floor transfers down, and why one built for a small business scales up with it.
${shapes}

## The live tools
${tools}

## Proof at scale — ${flagship.name} (a deployed service, NOT one of the ${demos.length} browser tools)
${origin}/confirmation-outlook/ — live at ${flagship.host}. ${flagship.tagline} ${flagship.body}

Why it is listed apart from the ${demos.length} tools above: those are client-side and open instantly in the browser with no login. This is a hosted Python service on a server — rate-limited, reached at its own host. ${flagship.arch.map((a) => `${a.title} ${a.body}`).join(' ')} Source: ${flagship.source.href}

Stated precisely, because the restraint is the selling point: the engine is a conditional probability table of measured frequencies over observed week-to-week transitions. No machine-learning model is fitted, none is claimed, and nothing is forecast — it reports what it measured, scored against a week it was never shown. ${flagship.honesty}.

## Main Street — the local surface (New Bern, NC)
${origin}/main-street/ — ${briefWords.mainStreet} The market is a small local business ANYWHERE; New Bern and Craven County are home base and first market, not a limit. What that page adds is what only holds locally: he can stand in your shop and watch how the work actually runs, he already knows the town, and the person you talk to is the person who watches the work and writes the report.

THE HONESTY CONTRACT, which constrains every tool here. Every figure any tool prints is the visitor's own input through arithmetic printed beside the answer. No tool supplies a target, a benchmark, an industry average, a suggested rate, a forecast, or a model. Where a tool cannot work something out it says so by name rather than printing a plausible number. Nothing typed or dropped is sent anywhere: spreadsheets are read in the browser and never uploaded. Do not describe any tool on this site as AI, machine learning, a model, trained, or a forecast — none of them is, and the pages say so out loud.

## Start here — free, ungated, nothing asked for
- **The free check** (${origin}/check/) — the first step on Main Street. Two numbers in, one number about the visitor's own business back, with the arithmetic printed on the page. Its honesty contract is the product: own inputs through stated arithmetic, no model and no benchmark.
- **Craven County deadlines** (${origin}/deadlines/) — ${DEADLINES.length} filing and renewal deadlines a small business in Craven County, NC has to meet. Each row carries its issuing authority, a live source link, and the date it was last read against that source. Not a tool and not computed: a sourced list, free, no signup.

## The local demos — ${shelfCount} narrow tools
${origin}/tools/ — ${briefWords.shelf}

Each is one page with a handful of inputs, doing one job. The public copy runs on invented data from a made-up town called Marker Nine, so nothing on this site is any real business's numbers.

${shelfList}

Also open, on sample text:
${offShelfList}

## Contact
${origin}/contact/ — ${contactWords.lede} Email: contact@appliediqsolutions.com. ${REPLY_LINE}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
