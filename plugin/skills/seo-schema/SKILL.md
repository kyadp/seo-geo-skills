---
name: seo-schema
description: "Use when adding or fixing structured data, choosing schema types, or debugging rich results and JSON-LD errors."
---

# Structured data

Markup describes what is already on the page. It does not create facts, and it will not fix a page that does not deserve the result.

## Step 1: inventory

```bash
node scripts/validate-jsonld.mjs https://example.com/page
node scripts/validate-jsonld.mjs https://example.com/page --out seo/schema/page.json
```

Run these from a checkout of `kyadp/seo-geo-skills`, or copy `scripts/` into the project.

Record what exists per template: types, required properties, invalid JSON, duplicate entities. Then check Search Console, Enhancements, for the types Google already reports.

## Step 2: choose types that match the page

| Page | Types |
|---|---|
| Article, blog post, guide | `Article` or `BlogPosting`, `BreadcrumbList` |
| Product page | `Product`, `Offer`, `BreadcrumbList` |
| Category page | `CollectionPage`, `BreadcrumbList`, `ItemList` |
| Homepage | `Organization`, `WebSite` |
| Local business page | `LocalBusiness` subtype, `BreadcrumbList` |
| Event | `Event`, `BreadcrumbList` |
| Recipe | `Recipe`, `BreadcrumbList` |
| Video page | `VideoObject`, `BreadcrumbList` |
| FAQ section | `FAQPage`, only if the questions are visible |
| Course, job, software | `Course`, `JobPosting`, `SoftwareApplication` |

Do not mark up a type the page does not show. A `Product` on a landing page with no price, review, or purchasable item is noise.

Product has two levels. A product snippet needs `name` plus one of `offers`, `review` or `aggregateRating`. A merchant listing additionally needs `image` and `priceCurrency`.

## Step 3: one entity graph per page

Use a single JSON-LD block with `@graph` and stable `@id` values. It prevents five disconnected blobs that describe the same company five ways.

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#org",
      "name": "Example",
      "url": "https://example.com/",
      "logo": "https://example.com/logo.png"
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#site",
      "name": "Example",
      "url": "https://example.com/",
      "publisher": { "@id": "https://example.com/#org" }
    },
    {
      "@type": "WebPage",
      "@id": "https://example.com/pricing#page",
      "url": "https://example.com/pricing",
      "name": "Pricing",
      "isPartOf": { "@id": "https://example.com/#site" }
    }
  ]
}
```

`Organization` and `WebSite` belong on the homepage. `WebPage` and the page-specific type belong on every page.

## Step 4: fill the required properties

The full table is in `references/types.md`. The rule for every type: if the property is not visible on the page, do not invent it.

Common failures:

- `Product` with no `offers`, `review`, or `aggregateRating`.
- `Offer` with a price but no `priceCurrency`.
- `Article` with a headline that differs from the H1.
- `BreadcrumbList` where the visible breadcrumb and the markup disagree.
- `LocalBusiness` with a virtual address or a fake service area.
- `Review` with no `itemReviewed`.

## Step 5: policy traps

- **Self-serving reviews.** Reviews about your own business, placed on your own site, are not shown as review snippets. Do not add `aggregateRating` to `Organization` or `LocalBusiness`.
- **FAQ rich results.** Since August 2023, FAQ rich results are limited to authoritative government and health sites. `FAQPage` markup is still valid; do not promise a rich result.
- **HowTo rich results.** Retired in September 2023. The markup is valid schema, but it will not produce a how-to result.
- **Sitelinks search box.** The `SearchAction` sitelinks search box was retired in late 2024. Do not add it for that purpose.
- **Hidden content.** Markup for content not visible to users violates Google's structured data policies.
- **Fake ratings.** Invented `ratingValue` or `reviewCount` is a manual-action risk.

## Step 6: validate

1. `node scripts/validate-jsonld.mjs <url>` for syntax and required properties.
2. Schema Markup Validator for pure schema correctness.
3. Rich Results Test for eligibility. It supports a subset of types.
4. Search Console Enhancements after deployment.

Passing a validator means the markup parses. It does not mean Google will show a result. The page still has to qualify.

## Step 7: monitor

- Search Console, Enhancements: errors and valid items by type.
- Re-check after template changes. A shared component can break every page at once.
- Keep one test URL per template in the validator run.

## Output

- `seo/schema-<template>.json`: validator output before and after.
- The patch or file for the JSON-LD, one block per page.
- A short note listing each type, why it is there, and what is still missing.

## Checks

- Every marked-up property is visible on the page.
- No entity is declared twice with different values.
- `@id` values resolve.
- Dates are ISO 8601 and include a timezone where relevant.
- URLs are absolute.
- Breadcrumb markup matches the visible breadcrumb.
- No self-serving review markup.
- No promise of FAQ or HowTo rich results.

## Don't

- Add every type you can think of to every page.
- Use `aggregateRating` without real, visible reviews.
- Mark up products that cannot be bought.
- Copy a competitor's JSON-LD. Their facts are not yours.
- Treat schema as a ranking factor. It is a display and entity tool.

## Files

- `references/types.md`: required and recommended properties, with examples.
- `scripts/validate-jsonld.mjs`.

Last reviewed: 2026-11.
