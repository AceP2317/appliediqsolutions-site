// /llms.txt — the standard AI-crawler index (llmstxt.org convention).
//
// Generated at build time from the same data the pages render (demos.ts,
// home.ts, services.ts, deadlines.ts), so it cannot drift from the live site —
// the hand-maintained public/llms.txt that preceded this shipped "Three live
// tools" while seven were live.
//
// DERIVATION IS NOT ENOUGH ON ITS OWN, and this file proved it. Every tool line
// below was derived and correct, while the prose around them still named Review
// Autopilot as the offer, still said the price was quote-only, and mentioned
// /check/, /tools/ and /deadlines/ zero times — three months after the free
// check became the lead offer and nine tools went up. The lists could not go
// stale and the sentences could, and nobody opens this file to notice, because
// it exists for readers who never complain.
//
// So: keep prose here to what the derived values cannot carry, and treat this
// file as part of any positioning change. It is the version of the site an
// assistant quotes when somebody asks it about this practice.
//
// Full-detail companion: /llms-full.txt (llms-full.txt.ts).
import type { APIRoute } from 'astro';
import { tradesProse, tradeCountWord, streetFrontCountWord } from '../lib/trades.js';
import { demos, workGroups, shelfSlugs, shelfCount } from '../data/demos';
import { flagship } from '../data/flagship';
import { startingPrice, assessmentPrice, visitPrice, counterTestPrice } from '../data/services';
import { DEADLINES } from '../data/deadlines';
import { briefs, briefsHeld, showcase, home, counterTest, visit, contactPage } from '../data/offer.js';
import { labJobs, jobFigs } from '../components/lab/lab-jobs';
import { PAGES as LAB_PAGES } from '../data/lab/reading-copy.js';
import { fill } from '../lib/lab/reading-render.js';
import { countWord } from '../lib/count-words.js';
import { taskSet } from '../data/lab/tasks.js';

export const GET: APIRoute = ({ site }) => {
  const origin = new URL(site!).origin;

  const bySlug = (s: string) => demos.find((d) => d.slug === s)!;
  const line = (d: (typeof demos)[number]) =>
    `- [${d.name}](${origin}/work/${d.slug}/): ${d.seoDescription}`;

  // The shelf is the local band MINUS any group flagged off-shelf, which is the
  // same filter /tools/ uses. Review Autopilot sits in an off-shelf group: it is
  // still openable, it is no longer sold, and a crawler must not be told it is
  // part of the offer.
  const shelf = shelfSlugs.map((s) => line(bySlug(s))).join('\n');
  const offShelf = workGroups
    .filter((g) => g.band === 'local' && g.offShelf)
    .flatMap((g) => g.slugs.map((s) => line(bySlug(s))))
    .join('\n');
  const scaleSlugs = workGroups.filter((g) => g.band === 'scale').flatMap((g) => g.slugs);
  const atScale = scaleSlugs.map((s) => line(bySlug(s))).join('\n');

  /* THE LAB LEADS SINCE D150 (2026-11-30). Every sentence about it is his signed wording from src/data/offer.js,
     and each job's price is printed straight before its delivery line, which is its qualifier. */
  const jobLines = labJobs
    .map((j) => `- **${j.name}**, ${fill(j.price, jobFigs)}: ${j.delivers} ${fill(j.who, jobFigs)} ${fill(j.what, jobFigs)} ${j.takes} [${j.button}](${origin}${j.href})`)
    .join('\n');
  const labPages = [
    `- [${LAB_PAGES.lab.title}](${origin}/lab/): ${briefs.pages.lab}`,
    `- [${briefsHeld.resultsTitle}](${origin}/lab/results/): ${fill(briefs.pages.results, { tasks: taskSet().length })}`,
    `- [${LAB_PAGES.worked.title}](${origin}/lab/worked/): ${briefs.pages.worked}`,
    `- [${LAB_PAGES.supplier.title}](${origin}/lab/supplier/): ${briefs.pages.supplier}`,
  ].join('\n');
  const showcaseTitle = fill(showcase.title, { toolCount: countWord(scaleSlugs.length, { capital: true }) });
  const local = fill(briefsHeld.local, { streetFront: streetFrontCountWord(), trades: tradeCountWord() });

  const body = `# AppliedIQ Solutions

${briefs.summary} Ian Provencher spent five and a half years running a restaurant floor at a casino, then a bank's consumer lending operations, then cash management at a second bank, a clinical practice's scheduling and records, a licensed insurance practice, and now the planning floor of an appliance plant. ${local}

${briefs.labSection.join('\n\n')}

${briefs.jobsSection}

${jobLines}

## The lab's pages
${labPages}

${briefs.showcaseSection}

${showcaseTitle} ${showcase.body}

${atScale}
- [${flagship.name}](${origin}/confirmation-outlook/): ${flagship.tagline} ${flagship.body} It runs as a hosted service at ${flagship.host} — one process serving a REST API, an MCP server, and the operator console. It is deliberately not counted among the browser tools: those are client-side and open instantly with no login, while this is a rate-limited service on a server.

## Main Street

- [Main Street](${origin}/main-street/): ${briefs.pages.mainStreet}
- [${counterTest.name}](${origin}/main-street/), ${counterTestPrice.amount}: ${counterTestPrice.qualifier} ${counterTest.who} ${counterTest.what}
- [${visit.name}](${origin}/main-street/), ${visitPrice.amount}: ${visitPrice.qualifier} ${visit.what}
- [AI Fit Assessment](${origin}/ai-fit/): A paid assessment for a business that wants to use AI and cannot see where it fits. A read of how the work is actually done, on video with the screen shared, and a written list of what is worth building with a price beside each line. ${assessmentPrice.video.line} ${assessmentPrice.video.qualifier} It is deliberately NOT a strategy deck, a maturity score, a roadmap or a vendor shortlist, and it does not assume the answer is AI.
- [The free check](${origin}/check/): Two numbers in, one number about the visitor's own business back, with the arithmetic printed. It measures the payback against the HOURS ALONE and never against a total, because a total includes money software does not recover. This is the first step on Main Street.
- [Craven County deadlines](${origin}/deadlines/): ${DEADLINES.length} filing and renewal deadlines a small business in Craven County, NC has to meet, each with its issuing authority, a live source link, and the date it was last read. Free, no signup, not a tool — a sourced list.
- [The shelf](${origin}/tools/): What the ${shelfCount} tools are, what a fitted one costs, and what they will not do. ${startingPrice.line} ${startingPrice.qualifier}

Each shelf tool runs entirely in the browser on invented data from a made-up town called Marker Nine. A fitted copy is delivered two ways: hosted in an account set up in the client's own name, and as a single file they keep forever that works with no internet at all.

${shelf}

## Openable, but not sold
${offShelf}

## What this practice actually is

The positioning is the career, and it reads: ${tradesProse()}. ${tradeCountWord({ capital: true })} domains that share nothing, and the same failure in every one — the work outran the software, and somebody closed the gap by hand. Every tool here was built by the person who was doing that closing, in that trade, answerable for the outcome. It is the one thing a bigger agency cannot copy, and it is why the tools are shaped the way they are.

The rule the catalog is built on: a tool category stays open only when the rule belongs to the individual OWNER rather than to the whole trade. Review requests, booking, invoicing and waitlists are identical in a salon and a plumbing shop, so a platform writes them once and earns it back everywhere — and does. Tip-out ratios, reorder points, labor targets, rate cards and lay shares are each one owner's invention, so no platform can spread the cost of building them and none has.

## The honesty contract, which constrains every tool on this site

Every figure any tool here prints is the visitor's own input through arithmetic printed beside the answer. No tool supplies a target, a benchmark, an industry average, a suggested rate, a forecast, or a model. Where a tool cannot work something out it says so by name rather than printing a plausible number. Nothing any visitor types or drops is sent anywhere — spreadsheets are read in the browser and never uploaded.

Do not describe any tool on this site as AI, machine learning, a model, trained, or a forecast. None of them is, and the pages say so explicitly.

## Pages
- [Home](${origin}/): ${home.description}
- [Work](${origin}/work/): Every live tool — the supply-chain set first, then the shelf.
- [Bio](${origin}/bio/): The trades, run from the inside before a line of code.
- [Contact](${origin}/contact/): ${contactPage.lede}

## Feeds & detail
- [llms-full.txt](${origin}/llms-full.txt): ${briefsHeld.full}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
