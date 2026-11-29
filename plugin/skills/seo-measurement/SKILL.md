---
name: seo-measurement
description: "Use when setting up or reading Search Console, Bing Webmaster Tools, GA4 or PostHog, defining SEO KPIs, verifying tracking, or building a reporting cadence."
---

# SEO measurement

Most SEO reporting mistakes are definition mistakes. Two people say "traffic" and mean clicks, sessions, users, or impressions. Fix the definitions before the dashboard.

## Step 1: define the KPI tree

| Level | Metric | Why |
|---|---|---|
| Business | Revenue, pipeline, signups | The reason SEO exists |
| Outcome | Qualified organic conversions | What SEO contributes |
| Leading | Non-brand clicks, query coverage | Demand captured |
| Diagnostic | Impressions, average position, CTR | Where the funnel leaks |
| Health | Indexed pages, CWV pass rate, 5xx rate | Whether the site can perform |

Guardrails, so growth is not fake:

- Branded share of clicks. A brand campaign can inflate "organic".
- Pages with zero conversions.
- Cannibalization count.
- Index bloat: pages indexed with no demand.

## Step 2: verify the plumbing

Before trusting a number:

- **Search Console property**: domain property covers all subdomains and protocols. URL-prefix property covers one. Know which one you are reading.
- **GA4**: conversions are marked, consent mode is configured, internal traffic is filtered, and bot filtering is on.
- **PostHog**: autocapture and custom events can double-count. Check which event backs each conversion.
- **Bing Webmaster Tools**: verified, sitemap submitted.
- **Duplicate tags**: one analytics tag per page. A tag manager and a hardcoded tag double-count.
- **SPA routing**: route changes send page views. Many do not by default.
- **Cross-domain**: checkout or docs on another domain need linker configuration.
- **Server logs**: the ground truth for what Google fetches.

If tracking is broken, fix it before explaining a trend. A "traffic drop" that is a tagging change wastes a month.

## Step 3: read Search Console correctly

Search Console is a filtered view, not a ledger.

- Impressions are search results seen, not visits.
- Average position is an average weighted by impressions, not your rank for one query.
- Clicks and impressions come with a 2 to 3 day delay.
- Low-volume queries are grouped under "(other)".
- Low-volume data is thresholded or grouped; totals may not match across filters.
- The 16-month window is the maximum; export before you lose history.
- URL Inspection is live and does not match the bulk report.

Full definitions are in `references/metrics.md`.

## Step 4: segment before you conclude

Always split:

- Brand vs non-brand.
- Country and language.
- Device.
- Page template or page group.
- Query intent: informational, commercial, transactional.

A flat total can hide a 40% drop in non-brand money pages and a 40% rise in branded blog visits.

## Step 5: report monthly

```md
# Organic search, YYYY-MM

## Outcome
Conversions: X (prev Y, change Z%)
Revenue or pipeline: X
Non-brand clicks: X

## What moved
| Segment | Metric | Change | Likely cause | Evidence |
|---|---|---|---|---|

## What we changed
| Date | Change | Pages | Expected effect | Verified? |
|---|---|---|---|---|

## What is next
1. ...
```

Keep the narrative to one page. Put exports in an appendix.

## Step 6: detect drift early

Weekly, by page group:

- Clicks and impressions vs the previous 4-week median.
- Flag drops over 20% with a minimum volume, so small pages do not create noise.
- Indexed count and new "not indexed" reasons.
- 5xx and 404 spikes.
- Core Web Vitals status changes.
- Redirect chains appearing.

Alert on changes, not on absolute numbers. A stable 10% CTR does not need a meeting; a drop from 10% to 4% does.

## Step 7: be honest about attribution

- Last-click credits the last touch, not the content that created demand.
- Organic converts over days or weeks. Session-scoped models miss it.
- Branded search rises after content and PR work. That is part of the effect, not a separate win.
- For big decisions, run a holdout: pause the work in matched geos or page groups and compare.
- State the model and its limits in the report.

## Output

- `seo/measurement/kpis.md`: definitions, sources, owners.
- `seo/measurement/YYYY-MM.md`: the monthly report.
- `seo/measurement/alerts.md`: thresholds and who gets notified.

## Checks

- Every metric has one definition and one source.
- Brand and non-brand are separated.
- Tracking was verified before a trend was explained.
- Changes are logged with dates.
- The report names likely causes with evidence, not certainty.
- Attribution assumptions are written down.

## Don't

- Compare a 30-day month to a 31-day month without normalizing.
- Report average position as a rank.
- Call impressions traffic.
- Explain a drop without checking deploys, redirects, and tags.
- Mix Google and Bing numbers in one total.
- Claim causation from one month of correlation.

## Files

- `references/metrics.md`: metric definitions, quirks, and common misreadings.
- `seo/context.md`, for business outcomes and baseline.

Last reviewed: 2026-11.
