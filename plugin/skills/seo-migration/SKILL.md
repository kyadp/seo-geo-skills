---
name: seo-migration
description: "Use before, during or after a domain, subdomain, URL or CMS migration, or when rankings dropped after a site move."
---

# Site migration

A migration is a controlled demolition. The work is the URL map and the verification, not the launch party.

## Step 1: baseline before anything changes

Save these, with dates:

- Full crawl: status, canonical, title, meta robots, hreflang, JSON-LD. `scripts/crawl.mjs` with `--max` high enough to cover the site.
- Top URLs by clicks and impressions, 16 months from Search Console.
- Top URLs by conversions and revenue from analytics.
- Backlinks to the top 1,000 URLs, exported.
- Current rankings for the money query set.
- Core Web Vitals by template.
- Indexed page count by section.
- Internal link graph. `scripts/internal-links.mjs`.

The scripts live in the `kyadp/seo-geo-skills` repo; clone it or copy `scripts/` into the project.

Without a baseline, nobody can tell whether the migration worked. "Traffic came back eventually" is not evidence.

## Step 2: build the URL map

One row per old URL:

| Old URL | New URL | Status | Reason | Priority |
|---|---|---|---|---|

Rules:

- Map to the closest equivalent, not the homepage.
- 301 for permanent moves. One hop, no chains.
- Keep the old URL returning 301 for at least a year. Longer for pages with links.
- Do not redirect everything to `/`. That tells search engines the old pages are gone and the new ones are unrelated.
- Old URL with no equivalent: 410 or a useful 404, not a redirect to an unrelated page.
- Query parameters and trailing slashes: normalize on the new site.
- Case: redirect uppercase variants if they were indexed.

## Step 3: pre-launch checklist

- Staging is `noindex` and password protected. Verify both, in headers as well as meta.
- New URLs are final before launch. Renaming after launch doubles the redirect work.
- Canonicals are self-referencing on the new site.
- hreflang clusters updated to the new URLs, reciprocal.
- Sitemap contains only new, 200, indexable URLs.
- `robots.txt` allows crawling. Check for a leftover `Disallow: /`.
- Analytics and Search Console verified on the new property.
- Redirect rules tested on a sample of at least 50 URLs, including the top 20 by traffic.
- 404 page works and helps.
- Structured data present on the key templates.
- Feeds and integrations updated.
- DNS TTL lowered 24 to 48 hours before the switch.

The full list is in `references/checklist.md`.

## Step 4: launch

1. Deploy the new site.
2. Enable redirects and verify the chain on the sample: one 301 to the final 200.
3. Confirm the new URLs return 200 and the old ones return one 301 to the final URL.
4. Submit the new sitemap in Search Console and Bing.
5. Request indexing for the top 20 URLs.
6. Check `robots.txt` and the `noindex` headers on production.
7. Watch server logs for 5xx and redirect loops.

Do not change content, URLs, and design all in one release if you can avoid it. If you must, document the date and the changes so a drop can be attributed.

## Step 5: post-launch, week one

Daily:

- 404s and 5xx on previously popular URLs.
- Redirect hits and chains.
- Indexed count in Search Console.
- Clicks and impressions for the top 20 URLs vs baseline.
- Server errors in logs.

Fix within 48 hours:

- A missed redirect.
- A redirect chain.
- A `noindex` left on.
- A canonical pointing to the old domain.
- A broken internal link to an old URL.

## Step 6: weeks two to eight

- Weekly clicks, impressions, and rankings by section.
- Compare like for like: same queries, same dates last year where possible.
- Watch for pages that lost all traffic: usually a missing redirect or a canonical.
- Re-check hreflang and sitemaps after the first recrawl.
- Update internal links to final URLs. Redirects are for external links; internal links should point direct.
- Rebuild links to the new URLs where old links point to dead pages.

A temporary dip is normal. A page-level loss that persists past four weeks is a bug, not an adjustment.

## Step 7: rollback plan

Decide before launch:

- What triggers a rollback: a critical 5xx rate, a broken checkout, or a large index loss.
- Who can call it.
- How to restore the old site and redirects quickly.
- How long the old infrastructure stays available.

A migration without a rollback plan is a bet, not a project.

## Output

- `seo/migrations/<name>.md`: baseline, URL map, checklist, launch log, post-launch monitoring.
- Keep the crawl files and redirect test output.

## Checks

- Baseline saved before the first change.
- Every important old URL has a mapped destination.
- Redirects are one hop, 301, to a relevant page.
- No `noindex` on production.
- Sitemap has only new URLs.
- Canonicals and hreflang point to the new domain.
- Top URLs are monitored daily for a week.
- Rollback plan written.

## Don't

- Launch on a Friday.
- Redirect all old URLs to the homepage.
- Use 302 for permanent moves.
- Change the URL structure twice in a year.
- Remove the old redirects after a month.
- Assume a drop is "the algorithm" during a migration. Check the redirects first.

## Files

- `references/checklist.md`: pre-launch, launch, post-launch checklist.
- `skills/seo-technical/SKILL.md`, for crawl and index mechanics.

Last reviewed: 2026-11.
