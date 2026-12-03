# Sources

The skills are written from practice, then checked against primary documentation for the parts that change. Reviewed 2026-12. Bot policies and rich-result rules move; verify before you make an access or markup decision.

## Search engines

- Google Search documentation: https://developers.google.com/search/docs
- Google crawlers and user agents (moved to the crawling docs): https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers
- Google user-triggered fetchers (`Google-Agent`, `Google-GeminiNotebook`; generally ignore robots.txt): https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers
- Google AI optimization guide (llms.txt not used by Google Search). The old AI features page redirects here since 2026-12-02: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- Search generative AI setting and snippet controls for AI Overviews and AI Mode: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- Search Central documentation changelog (FAQ rich results retired for all sites on 2026-05-07): https://developers.google.com/search/updates
- Product variants (`ProductGroup`): https://developers.google.com/search/docs/appearance/structured-data/product-variants
- Merchant return policy: https://developers.google.com/search/docs/appearance/structured-data/return-policy
- Merchant shipping policy: https://developers.google.com/search/docs/appearance/structured-data/shipping-policy
- Site moves: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
- Change of Address tool: https://support.google.com/webmasters/answer/9370220
- Search Console branded queries filter (2025-11-20): https://developers.google.com/search/blog/2025/11/search-console-branded-filter
- Search Console 24-hour view (2024-12): https://developers.google.com/search/blog/2024/12/recent-data-search-console
- Structured data gallery: https://developers.google.com/search/docs/appearance/structured-data/search-gallery
- Duplicate URLs and canonicals: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Core Web Vitals: https://developers.google.com/search/docs/appearance/core-web-vitals
- Localized versions and hreflang: https://developers.google.com/search/docs/specialty/international/localized-versions
- Sitemaps: https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview
- Bing Webmaster guidelines: https://www.bing.com/webmasters/help/webmasters-guidelines-30fba23a
- Bing website migration and Site Move tool (2020 post): https://blogs.bing.com/webmaster/2020/12/Website-Migration-with-Bing/

## Analytics and local

- GA4 conversions vs key events: https://support.google.com/analytics/answer/13965727
- Google Business Profile Q&A retired for an AI Ask feature; Q&A API off since 2025-11-03. Reported, no Google help page confirmed: https://www.seroundtable.com/google-maps-qa-feature-ask-40594.html

## AI crawlers and assistants

- OpenAI bots: https://developers.openai.com/api/docs/bots
- Anthropic crawler controls: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- Perplexity bots: https://docs.perplexity.ai/guides/bots
- llms.txt proposal: https://llmstxt.org
- Schema.org vocabulary: https://schema.org

## What is volatile

| Topic | Review cadence |
|---|---|
| AI crawler names and policies | Quarterly |
| Rich result availability | Quarterly |
| Core Web Vitals thresholds | Yearly, or on announcement |
| Search Console report names | Yearly |
| Bot list per engine | Quarterly |

When a source changes, update the skill and the review date in the same commit. A skill that cites a retired feature is worse than no skill.

## Source repositories

The three projects this repo was rebuilt from are credited in `CREDITS.md`. Their MIT notices apply to derived portions.
