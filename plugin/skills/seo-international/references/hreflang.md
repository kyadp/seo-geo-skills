# hreflang reference

## Implementation

Three valid places:

1. `<head>` link elements on every page.
2. `xhtml:link` elements in the sitemap.
3. HTTP `Link` headers. Rare, hard to debug.

Pick one per cluster. Do not mix conflicting sets.

## Worked cluster

Three pages: US English, UK English, and a language selector.

`https://example.com/` (US English):

```html
<link rel="alternate" hreflang="en-US" href="https://example.com/" />
<link rel="alternate" hreflang="en-GB" href="https://example.com/uk/" />
<link rel="alternate" hreflang="x-default" href="https://example.com/" />
```

`https://example.com/uk/`:

```html
<link rel="alternate" hreflang="en-US" href="https://example.com/" />
<link rel="alternate" hreflang="en-GB" href="https://example.com/uk/" />
<link rel="alternate" hreflang="x-default" href="https://example.com/" />
```

Rules in this example:

- Each page lists itself.
- Each page lists the other.
- `x-default` points to the selector or the global page, here the US page.
- URLs are absolute.

## Common mistakes

| Mistake | Result |
|---|---|
| Missing self-reference | Cluster may be ignored |
| One-way annotation | Reciprocity fails, cluster may be ignored |
| Relative URLs | Invalid |
| Wrong region code (`en-UK`) | Invalid; the code is `en-GB` |
| `hreflang="uk"` for the UK | `uk` is Ukrainian |
| Canonical to another language | Conflicting signals |
| hreflang on a noindex page | The page is not indexed; annotation is wasted |
| Auto-redirect by IP | Googlebot sees one version, users lose choice |
| hreflang for pages that are not equivalents | Wrong cluster |

## Validation

1. Fetch each page in the cluster and extract the `alternate` links.
2. Build a map: source URL to declared targets.
3. For every declared target, confirm the target page declares the source back.
4. Confirm each page declares itself.
5. Confirm every URL returns 200, not a redirect.
6. Confirm each page's canonical points to itself.
7. Confirm `x-default` exists once per cluster.
8. Spot-check the rendered page on mobile; some tag managers inject the links late.

Manual check with curl:

```bash
node -e "fetch('https://example.com/').then(r=>r.text()).then(t=>console.log((t.match(/<link[^>]*hreflang[^>]*>/g)||[]).join('\n')))"
```

Repeat for each URL in the cluster and compare by hand. For more than a handful of locales, script it.

## Language and region codes

- Language: ISO 639-1, two letters (`en`, `de`, `pt`).
- Region: ISO 3166-1 Alpha 2, two letters (`US`, `GB`, `BR`).
- Script variants: `zh-Hans`, `zh-Hant`.
- Do not invent codes. `en-EU` is not a valid region.

## When not to use hreflang

- One language, one region: no need.
- Machine-translated pages with no local value: fix the content first.
- Pages that are not equivalent: do not cluster them.
- A single global English page: `x-default` alone adds nothing.
