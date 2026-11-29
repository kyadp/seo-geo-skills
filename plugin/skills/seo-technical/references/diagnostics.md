# Diagnostics reference

Lookup material for `seo-technical`. Use the decision tree first, then the tables.

## Not indexed: decision tree

Work top to bottom. Stop at the first failure.

1. **Known to Google?** Search Console URL Inspection. If the URL is unknown, it was never discovered. Check internal links, sitemap, and `robots.txt`.
2. **Crawled?** If discovered but not crawled, check server response, crawl delay, and whether the URL is linked from anything important.
3. **Fetched successfully?** Status must be 200. A 301 is fine if it resolves in one hop. A 5xx or a timeout is a server problem.
4. **Allowed?** `robots.txt` must not block the URL or its resources. Check the exact user agent.
5. **Indexable?** No `noindex` in the meta tag or `X-Robots-Tag`. No `none` value.
6. **Canonical?** If the page canonicalizes elsewhere, Google indexes the target, not this URL.
7. **Duplicate?** Near-duplicate content may be folded into another URL. Check the "Duplicate, Google chose different canonical" reason.
8. **Rendered?** The main content must survive rendering. Compare raw and rendered HTML.
9. **Quality?** Crawled and indexable pages can still be left out. Thin, spammy, or low-value pages are the usual reason.

## Status codes

| Code | Meaning | SEO use |
|---|---|---|
| 200 | OK | Indexable page |
| 301 | Permanent redirect | Moved URLs. One hop, to the closest equivalent |
| 302, 307 | Temporary redirect | Short campaigns only. Do not use for a permanent move |
| 304 | Not modified | Fine. Caching, not an error |
| 400 | Bad request | Fix the request or the link |
| 401, 403 | Auth or forbidden | Google cannot index what it cannot fetch |
| 404 | Not found | Removed page with no replacement |
| 410 | Gone | Removed for good. Slightly faster removal than 404 |
| 429 | Too many requests | Rate limiting. Google slows down |
| 5xx | Server error | Blocks crawling. Highest priority |

Soft 404: a page returns 200 but shows "not found" or empty content. Google treats it as 404. Fix the template.

## robots.txt, meta robots, X-Robots-Tag

| Control | Where | Effect |
|---|---|---|
| `Disallow` | robots.txt | Stops crawling. Does not remove an indexed URL |
| `noindex` | meta robots | Stops indexing, after the page is crawled |
| `X-Robots-Tag` | HTTP header | Same as meta, works for PDFs, images, and non-HTML |
| `nofollow` | link `rel` | Hint. Google may still follow |
| `canonical` | link tag or header | Hint for the preferred URL |
| `unavailable_after` | meta or header | Removes after a date. Rarely needed |

Never combine `Disallow` with `noindex`. The bot cannot see the noindex.

## Canonical decision table

| Situation | Canonical target |
|---|---|
| Same content, tracking parameters | Clean URL |
| Same content, `www` and apex | Chosen host |
| Paginated series | Each page to itself |
| Faceted filter with no search demand | Clean category URL |
| Faceted filter with demand | Self-canonical, indexable |
| Product variants (size, colour) | Parent product, unless each variant has demand |
| Syndicated article | Original publisher |
| Staging or preview | `noindex`, not canonical |
| AMP or print version | Canonical version |

A canonical that points to a redirect, a 404, or a noindex page is a bug.

## Common traps

- **Trailing slash**: `/page` and `/page/` are different URLs unless one redirects.
- **Case**: `/Page` and `/page` differ. Redirect or lowercase at the edge.
- **Parameters**: `?utm_`, `?ref`, `?sort=`, session IDs. Canonicalize or block, and never link to them internally.
- **Pagination**: keep links crawlable. Infinite scroll without links hides page 2 and beyond.
- **Sitemap `lastmod`**: bumping every URL every deploy teaches Google to ignore it.
- **Hreflang**: must be reciprocal, self-referencing, and use absolute URLs. See `seo-international`.
- **JS redirects**: server-side 301s are more reliable.
- **Blocked resources**: blocking CSS or JS in `robots.txt` changes how Google renders the page.
- **CDN cache**: a cached `noindex` header can outlive the fix.
- **Mixed content**: HTTP assets on an HTTPS page can break rendering.

## Core Web Vitals thresholds

At the 75th percentile of real users:

| Metric | Good | Needs work | Poor |
|---|---|---|---|
| LCP | ≤ 2.5s | 2.5-4.0s | > 4.0s |
| INP | ≤ 200ms | 200-500ms | > 500ms |
| CLS | ≤ 0.1 | 0.1-0.25 | > 0.25 |

INP replaced FID in March 2024. Do not report FID as current.

## Verification commands

```powershell
# Status and redirect chain
curl.exe -sIL https://example.com/old-url

# Robots and headers
curl.exe -sI https://example.com/page | findstr /I "x-robots-tag canonical link"

# Raw HTML vs rendered
curl.exe -s https://example.com/page | findstr /I "<title> canonical noindex"
```

On macOS or Linux, replace `curl.exe` with `curl` and `findstr /I` with `grep -i`.

For rendered comparison, open the page in a browser with JavaScript enabled and inspect the DOM. Do not assume the raw HTML is what Google indexes; do not assume the rendered DOM is what it gets either. Check both.
