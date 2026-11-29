# Schema types reference

Required means Google documents it as needed for the feature. Recommended means it improves display or understanding. If a value is not visible on the page, leave it out.

## Article, NewsArticle, BlogPosting

| Property | Status | Notes |
|---|---|---|
| `headline` | Required | Under 110 characters. Match the H1 |
| `image` | Required | Absolute URL, at least 1200px wide for large cards |
| `datePublished` | Required | ISO 8601 |
| `author` | Required | `Person` or `Organization` with a name |
| `dateModified` | Recommended | Only when the content changed |
| `publisher` | Recommended | `Organization` with name and logo |
| `mainEntityOfPage` | Recommended | The canonical page URL |

```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "How to migrate a site without losing rankings",
  "image": ["https://example.com/img/migration.jpg"],
  "datePublished": "2026-03-12T09:00:00+07:00",
  "dateModified": "2026-11-20T10:30:00+07:00",
  "author": { "@type": "Person", "name": "Example Author", "url": "https://example.com/author" },
  "publisher": { "@type": "Organization", "name": "Example", "logo": { "@type": "ImageObject", "url": "https://example.com/logo.png" } },
  "mainEntityOfPage": "https://example.com/migrate"
}
```

## Product and Offer

| Property | Status | Notes |
|---|---|---|
| `name` | Required | Product name |
| `image` | Required for merchant listings, recommended for snippets | Absolute URL |
| `offers` | One of offers, review, aggregateRating | `Offer` or `AggregateOffer` |
| `offers.price` | Required in `Offer`, or `priceSpecification.price` | Number, not a range string |
| `offers.priceCurrency` | Recommended for snippets, required for merchant listings | ISO 4217, e.g. `USD` |
| `offers.lowPrice` | Required in `AggregateOffer` | Lowest price |
| `offers.availability` | Recommended | `https://schema.org/InStock` |
| `brand` | Recommended | `Brand` with name |
| `sku`, `gtin13`, `mpn` | Recommended | Match the merchant feed |
| `aggregateRating` | Conditional | Only with real, visible reviews |
| `review` | Conditional | Real reviews with `author` and `reviewRating` |

Product snippets need `name` plus one of `offers`, `review` or `aggregateRating`. Merchant listings additionally require `image` and `priceCurrency`.

Do not add `aggregateRating` to `Organization` or `LocalBusiness`. Google does not show self-serving reviews.

## BreadcrumbList

| Property | Status | Notes |
|---|---|---|
| `itemListElement` | Required | Array of `ListItem` |
| `position` | Required | Starts at 1 |
| `name` | Required | Visible label |
| `item` | Required except the last item | Absolute URL |

The markup must match the breadcrumb a user sees.

## Organization and WebSite

| Property | Status | Notes |
|---|---|---|
| `name` | Required | Legal or public name |
| `url` | Required | Homepage |
| `logo` | Recommended | 112x112px minimum, absolute URL |
| `sameAs` | Recommended | Official profiles only |
| `contactPoint` | Recommended | Real support contact |

`WebSite` needs `name` and `url`. Do not add `potentialAction` for a sitelinks search box; that feature was retired.

## LocalBusiness

| Property | Status | Notes |
|---|---|---|
| `name` | Required | Match the Google Business Profile |
| `address` | Required | `PostalAddress` with street, city, region, postal code, country |
| `telephone` | Recommended | Match the profile |
| `url` | Recommended | Location page |
| `geo` | Recommended | Latitude and longitude |
| `openingHoursSpecification` | Recommended | Real hours |
| `priceRange` | Recommended | `$$` style |
| `areaServed` | Recommended | Only real service areas |
| `sameAs` | Recommended | GBP, social profiles |

Use the most specific subtype: `Dentist`, `Restaurant`, `Store`, `LegalService`, and so on.

## Event

| Property | Status | Notes |
|---|---|---|
| `name` | Required | Event name |
| `startDate` | Required | ISO 8601 with timezone |
| `location` | Required | `Place` with name and address, or virtual location |
| `endDate` | Recommended | |
| `description` | Recommended | |
| `image` | Recommended | |
| `offers` | Recommended | Ticket price and availability |
| `performer`, `organizer` | Recommended | |

## Recipe

| Property | Status | Notes |
|---|---|---|
| `name` | Required | |
| `image` | Required | |
| `recipeIngredient` | Required | Array of strings |
| `recipeInstructions` | Required | `HowToStep` or `HowToSection` |
| `author` | Recommended | |
| `datePublished` | Recommended | |
| `prepTime`, `cookTime`, `totalTime` | Recommended | ISO 8601 duration |
| `nutrition` | Recommended | `NutritionInformation` |
| `recipeYield` | Recommended | |

## VideoObject

| Property | Status | Notes |
|---|---|---|
| `name` | Required | |
| `thumbnailUrl` | Required | Absolute URL |
| `uploadDate` | Required | ISO 8601 |
| `description` | Recommended | |
| `duration` | Recommended | ISO 8601, e.g. `PT4M13S` |
| `contentUrl` | Recommended | Direct file |
| `embedUrl` | Recommended | Player URL |

## FAQPage

| Property | Status | Notes |
|---|---|---|
| `mainEntity` | Required | Array of `Question` |
| `mainEntity.name` | Required | The question text |
| `mainEntity.acceptedAnswer.text` | Required | The answer text |

Only mark up questions visible on the page. Rich results have been limited to government and health sites since August 2023.

## Types with retired or limited results

| Type | Status |
|---|---|
| `HowTo` | Rich result retired September 2023. Markup still valid |
| `FAQPage` | Rich result limited since August 2023 |
| `SearchAction` sitelinks search box | Retired late 2024 |

Keep the markup only if another consumer (an AI agent, a data partner) uses it. Do not promise a search result.
