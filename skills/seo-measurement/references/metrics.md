# Metrics reference

Definitions and traps. Use these when a report disagrees with someone else's report.

## Search Console

| Metric | Definition | Trap |
|---|---|---|
| Clicks | Clicks on your result in Google Search | Does not include AI Overview clicks separately; not sessions |
| Impressions | Result seen by a user | Seen, not clicked; includes results far down the page |
| CTR | Clicks ÷ impressions | Averages hide query mix; a new long-tail page can lower site CTR |
| Average position | Impression-weighted average of the positions seen | Not your rank for one query; not comparable across sites |
| Indexed pages | Pages Google has indexed | Bulk report lags; URL Inspection is live |
| Discovered, not indexed | Google knows the URL but has not crawled it | Often crawl budget or low importance |
| Crawled, not indexed | Crawled but not added to the index | Usually quality, duplication, or thin content |
| Duplicate, Google chose different canonical | Google picked another URL | Check the canonical and the content overlap |
| Soft 404 | 200 page that looks empty or missing | Fix the template, not the status code |

Other traps:

- Data is delayed 2 to 3 days.
- Low-volume queries are grouped as "(other)".
- Low-volume data is thresholded or grouped; totals may not add up across filters.
- The 16-month window is a rolling maximum.
- Domain property and URL-prefix property can report different totals.
- Brand and non-brand are not labeled. Build a regex and document it.
- Search Console does not include AI Overview click data as a separate dimension.

## Bing Webmaster Tools

- Similar click and impression model, smaller volume.
- Backlink data is useful and free.
- Index coverage differs from Google. A page indexed in Google can be missing in Bing.
- Copilot retrieval leans on the Bing index, so Bing coverage matters for AI visibility.

## GA4

| Metric | Definition | Trap |
|---|---|---|
| Sessions | Visits, restarted after 30 minutes of inactivity | One user can create many |
| Users | Distinct devices or identities | Not people |
| Engaged session | 10s+, a conversion, or 2+ page views | Default definition; change it if it misleads |
| Conversions | Events marked as conversions | Consent and ad blockers suppress data |
| Organic search | Session source = google, bing, etc. | Direct traffic can include stripped referrers, including AI chats |
| Landing page | First page of the session | Not the page that converted |

Other traps:

- Consent mode models missing data; the model is not raw truth.
- Thresholding hides rows with small counts.
- Internal traffic filters must be configured; office visits inflate numbers.
- Cross-domain tracking needs linker setup.
- A SPA that never sends page_view looks like one long session.

## Rank tracking

- Position depends on location, device, language, personalization, and date.
- A tracked rank is not the average position in Search Console.
- Local ranks need a location or a grid. One city is one sample.
- AI answers are non-deterministic. Record the prompt, engine, and date.

## Derived metrics

| Metric | Formula | Use |
|---|---|---|
| Non-brand click share | non-brand clicks ÷ total organic clicks | Demand capture, not brand strength |
| CTR gap | expected CTR at position − actual CTR | Title and snippet opportunity |
| Conversion rate | conversions ÷ sessions | Page quality after the click |
| Revenue per session | revenue ÷ sessions | Which pages deserve links and content |
| Index ratio | indexed ÷ submitted | Crawl and quality health |
| Citation share | prompts citing you ÷ prompts run | AI visibility, with a dated sample |
| Query coverage | money queries with a dedicated page ÷ money queries | Architecture health |

## Common misreadings

- "Traffic is down 20%" when only branded clicks fell.
- "Rankings dropped" when the rank tool changed location.
- "Conversions fell" when a tag stopped firing.
- "AI traffic is zero" when referrers are stripped and sessions show as direct.
- "We rank #1" from a single personalized check.
- "Impressions are up, so we are winning" while average position fell and CTR collapsed.

When two sources disagree, write down the definition each one uses. The disagreement is usually the definition, not the data.
