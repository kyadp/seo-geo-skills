# Merge map

What came from where. The source libraries overlap, so the mapping is by job, not by file. A destination skill often took the workflow from one source and the judgment from another.

## Destinations

| Skill | Main sources |
|---|---|
| `seo-foundation` | claude-seo `seo`, `seo-plan`; marketingskills `product-marketing`, `customer-research` |
| `seo-audit` | claude-seo `seo-audit`, `seo`, `seo-flow`; marketingskills `seo-audit`; seo-skills `seo-roast` |
| `seo-technical` | claude-seo `seo-technical`, `seo-sitemap`, `seo-bing`; seo-skills `on-page` (technical half) |
| `seo-onpage` | claude-seo `seo-page`; seo-skills `on-page`, `seo-title-optimization`, `internal-linking` (page half) |
| `seo-content` | claude-seo `seo-content`, `seo-content-brief`; marketingskills `copywriting`, `copy-editing`, `content-strategy`; seo-skills `blog-refresher`, `unslop-seo` |
| `seo-schema` | claude-seo `seo-schema`; marketingskills `schema` |
| `seo-links` | claude-seo `seo-backlinks`; marketingskills `link-building`; seo-skills `honest-link-outreach`, `reddit-serp`, `parasite-and-pr` |
| `seo-local` | claude-seo `seo-local`, `seo-maps` |
| `seo-ecommerce` | claude-seo `seo-ecommerce`, `seo-shopify`, product parts of `seo-images` |
| `seo-international` | claude-seo `seo-hreflang`; international parts of seo-skills `domain-migration` |
| `seo-programmatic` | claude-seo `seo-programmatic`, `seo-cluster`; marketingskills `programmatic-seo`; seo-skills `content-coverage` |
| `seo-ai-search` | claude-seo `seo-geo`; marketingskills `ai-seo`; seo-skills `ai-seo-report`, `aiseotracker` |
| `seo-competitors` | claude-seo `seo-competitor-pages`, `seo-sxo`; marketingskills `competitors`, `competitor-profiling`; seo-skills `vs-and-alternatives` |
| `seo-measurement` | claude-seo `seo-google`, `seo-posthog`, `seo-drift`, `seo-dataforseo`; marketingskills `analytics`, `conversion-tracking` |
| `seo-migration` | seo-skills `domain-migration`; claude-seo migration and redirect material |

## Folded in, not dropped

These source skills had a real idea that now lives inside a broader skill:

- `seo-cluster`, `seo-flow`, `seo-plan` → audit, content, programmatic.
- `seo-sxo` → competitors.
- `seo-bing`, `seo-google`, `seo-drift`, `seo-posthog` → technical and measurement.
- `seo-images`, `seo-blog-images` → on-page.
- `block-ai-scrapers` → AI search access.
- `directory-submissions`, `awesome-tools` → links.
- `proof-kb`, `understand-customers`, `customer-journey` → content and foundation.

## Dropped on purpose

- **marketingskills outside SEO/GEO:** ads, pricing, churn, onboarding, paywalls, events, PR, social, video, email lifecycle, and the rest of the growth stack. The repo is named for search; a marketing grab bag would dilute routing.
- **Vendor-specific playbooks:** DataForSEO, Ahrefs, PostHog, and similar tool walkthroughs are folded into the job that uses them, not kept as separate skills. A skill per API ages badly.
- **Generation and transcription tools:** image generation, video transcription, YouTube SEO. Different medium, different job.
- **claude-seo agent files:** the 20 specialist agents became sections and handoffs inside the 15 skills. Agents duplicate routing and cost tokens at startup.

## Test

`evals/triggers.json` is the routing test set: five prompts that should load each skill, two that should not. If a destination and a source disagree, the eval is the tiebreaker.
