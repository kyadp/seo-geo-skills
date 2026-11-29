# Migration checklist

Copy this into the migration doc and tick items with a date and an owner.

## Four weeks before

- [ ] Baseline crawl saved (`scripts/crawl.mjs`)
- [ ] Top URLs by clicks and impressions exported
- [ ] Top URLs by conversions and revenue exported
- [ ] Backlink export for top URLs saved
- [ ] Rankings for money queries saved
- [ ] Core Web Vitals by template saved
- [ ] Indexed page count by section saved
- [ ] Internal link graph saved
- [ ] URL map drafted, one row per old URL
- [ ] Redirect rules reviewed by someone who knows the content
- [ ] Rollback plan agreed

## One week before

- [ ] Staging returns `noindex` in meta and headers
- [ ] Staging is password protected
- [ ] New URLs frozen
- [ ] Canonicals self-referencing
- [ ] hreflang clusters updated
- [ ] Sitemap regenerated with new URLs only
- [ ] `robots.txt` reviewed
- [ ] Analytics property ready
- [ ] Search Console and Bing verification ready
- [ ] DNS TTL lowered
- [ ] Top 20 redirects tested on staging
- [ ] 404 page ready

## Launch day

- [ ] Deploy
- [ ] Redirects live
- [ ] `curl -sIL` sample passes: one 301 hop, 200 at the end
- [ ] No `noindex` in production meta or headers
- [ ] `robots.txt` allows crawling
- [ ] Sitemap submitted in Search Console
- [ ] Sitemap submitted in Bing
- [ ] Top 20 URLs requested for indexing
- [ ] Server logs show no 5xx spike
- [ ] Analytics records page views on the new URLs

## Week one, daily

- [ ] 404s on previously popular URLs
- [ ] 5xx rate
- [ ] Redirect chains
- [ ] Indexed count
- [ ] Clicks and impressions for top 20 URLs
- [ ] Checkout and forms working

## Weeks two to eight

- [ ] Weekly clicks and impressions by section
- [ ] Rankings for the money query set
- [ ] hreflang validation after recrawl
- [ ] Internal links updated to final URLs
- [ ] Old backlinks checked for dead destinations
- [ ] Pages with zero traffic investigated
- [ ] Redirects kept in place

## Verification commands

```powershell
# One hop, correct destination
curl.exe -sIL https://old.example.com/page | findstr /I "HTTP/ location"

# No noindex in production
curl.exe -sI https://new.example.com/page | findstr /I "x-robots-tag"
curl.exe -s https://new.example.com/page | findstr /I "noindex"

# Sitemap status
curl.exe -sI https://new.example.com/sitemap.xml | findstr /B "HTTP/"

# robots.txt
curl.exe -s https://new.example.com/robots.txt
```

On macOS or Linux, replace `curl.exe` with `curl` and `findstr /I` with `grep -i`.

## Red flags

| Symptom | Likely cause |
|---|---|
| Old URL returns 200 with old content | Redirect not deployed |
| Old URL returns 302 | Wrong redirect type |
| Two or more redirects before 200 | Chain from an intermediate rule |
| New page returns 200 but has `noindex` | Staging header leaked to production |
| Indexed count collapses in week one | `robots.txt` or a canonical problem |
| Only the homepage ranks | Old URLs redirected to `/` |
| Traffic fine, conversions down | Checkout, forms, or analytics changed |
| One section lost everything | Template-level canonical or noindex bug |
