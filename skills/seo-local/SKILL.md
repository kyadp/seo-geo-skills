---
name: seo-local
description: "Use for local SEO: Google Business Profile, service areas, NAP consistency, citations, reviews, or local landing pages."
---

# Local SEO

Local rankings come from three things: relevance, distance, and prominence. You control relevance and prominence. Distance you do not, so stop optimizing for it.

## Step 1: the profile

Google Business Profile is the storefront. Check every field in `references/gbp.md`.

- Business name: the real name. No keywords, no city, no "best".
- Primary category: the closest match to the main service. Secondary categories only for services you actually offer.
- Address or service area: a real address, or real service areas. Not both if you serve customers at their location.
- Hours: correct, including holidays.
- Phone: a local or tracked number that answers.
- Website: the location page, not always the homepage.
- Attributes: only true ones. Accessibility, payment, amenities.
- Photos: real exterior, interior, team, and work. Geotagging does nothing; the photo content does.
- Products and services: with prices where possible.
- Q&A: seed the questions customers actually ask, answer them.
- Posts: update for offers, events, and news. They can drop out of the profile; a monthly cadence beats a burst.

Suspension risks: keyword-stuffed names, virtual offices, fake addresses, and multiple profiles for one location. Fix those before anything else.

## Step 2: NAP consistency

Name, address, and phone must match across:

- The website's contact page and footer.
- Google Business Profile.
- Bing Places, Apple Business Connect.
- The main aggregators and industry directories.
- Social profiles.

Differences that matter: suite numbers, abbreviations, old phone numbers. Differences that do not: "St." vs "Street" in a directory you cannot edit.

Do not chase 200 citations. Fix the ten that customers and maps actually use.

## Step 3: reviews

- Ask at the moment of service, in person or by a short link.
- Ask everyone. Gating for positive reviews violates Google's policy.
- Reply to every review. Short, specific, no arguing.
- Never buy reviews, trade discounts for reviews, or review your own business.
- Reviews about a specific service belong on the location page too. Do not mark them up as review snippets; Google treats self-hosted reviews of your own business as self-serving.

Review velocity matters more than a perfect score. A steady flow of recent reviews beats a 5.0 average from 2019.

## Step 4: local landing pages

One page per real location or service area, with unique substance:

- The address, map, and directions.
- Staff names and photos, where the business allows it.
- Projects, case studies, or jobs completed in that area.
- Local pricing or price ranges.
- Local regulations, permits, or logistics.
- Reviews from customers in that area.
- Embedded map and local schema.

A page that swaps the city name in a template is a doorway page. If you cannot write 300 words of genuinely local content, you do not need the page.

Service-area businesses: one page per service area is fine when each area has distinct content. Ten thin pages for ten suburbs are not.

## Step 5: local links and signals

- Chamber of commerce, trade associations, licensing boards.
- Local press, podcasts, and community sponsorships.
- Suppliers, partners, and customer "where to buy" pages.
- Local events and workshops.
- Consistent business information on the sites that rank in the local pack.

Local links are usually easier to earn than national ones. A sponsorship with a real local organization beats a guest post on a generic blog.

## Step 6: schema

Use the most specific `LocalBusiness` subtype:

- `name`, `address`, `telephone`, `url`, `geo`, `openingHoursSpecification`.
- `areaServed` only for real areas.
- `sameAs` for the GBP and official profiles.
- `priceRange` if true.

Do not add `aggregateRating` for your own reviews. See `seo-schema`.

## Step 7: measure

- GBP: calls, direction requests, website clicks, discovery vs direct searches.
- Local pack rank for the target city and service, checked from that location or with a rank tool.
- "Near me" queries in Search Console, by page.
- Reviews: count, average, response rate.
- Store visits where available.

Rank tracking from your office tells you about your office, not the customer's city.

## Output

- `seo/local-YYYY-MM-DD.md`: profile gaps, NAP issues, page list, review plan.
- A location page outline for each page that needs one.

## Checks

- The primary category matches the main service.
- Name and address are real and consistent with the website.
- Every location page has content that could not be copied to another city.
- Reviews are requested from everyone, not filtered.
- Local schema matches the visible page.
- Service areas are real, not a list of every nearby town.

## Don't

- Put keywords or the city in the business name.
- Use a virtual office or a mailbox as a location.
- Create ten city pages from one template.
- Buy reviews or offer incentives for them.
- Add `aggregateRating` for reviews shown on your own site.
- Track local rank from one location and report it as universal.

## Files

- `references/gbp.md`: field-by-field profile checklist and suspension triggers.
- `skills/seo-schema/references/types.md`, for the LocalBusiness properties.

Last reviewed: 2026-11.
