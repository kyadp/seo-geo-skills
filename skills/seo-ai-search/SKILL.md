---
name: seo-ai-search
description: "Use when the goal is visibility in AI answers and citations (AI Overviews, ChatGPT, Perplexity, Copilot, Gemini), or when auditing AI crawler access, llms.txt or citation share."
---

# AI search visibility (GEO)

Generative engine optimization is ordinary SEO with a different scoreboard: does the answer cite you, and does the citation send someone who acts?

There is no guaranteed trick. The engines retrieve pages, extract passages, and cite sources. Work on being retrievable, extractable, and worth citing.

## Step 1: define the question set

Pick 20 to 50 prompts a real buyer would type. Group them:

- Category questions: "what is the best X for Y".
- Comparison: "X vs Y", "X alternatives".
- Brand: "is X legit", "X pricing", "X reviews".
- Problem: "how do I fix Z".
- Local: "X in [city]".

Record the language, country, and date. AI answers change by location and model version.

## Step 2: measure citations before optimizing

Run the set manually or with a tool. For each prompt, record:

| Field | Example |
|---|---|
| Engine and model | ChatGPT, date, logged out |
| Prompt | exact wording |
| Cited URLs | ordered list |
| Brand mentioned | yes/no, and how |
| Answer accurate | yes/no/partly |
| Sentiment | neutral, positive, negative |
| Notes | competitor cited, wrong fact, no sources |

Example rows:

| Date | Engine | Prompt | Cited URLs | Brand | Accurate |
|---|---|---|---|---|---|
| 2026-11-01 | ChatGPT | best crm for design agencies | competitor.com, g2.com | no | yes |
| 2026-11-01 | Perplexity | what does example crm cost | example.com/pricing | yes | partly |
| 2026-11-01 | Copilot | example crm vs competitor | competitor.com | no | yes |

Metrics:

- Citation share: prompts where your domain is cited ÷ prompts run.
- Mention share: prompts where the brand appears, cited or not.
- Accuracy: how often the answer states your facts correctly.
- Referral traffic: sessions from AI assistants in analytics, where identifiable.

Do not compare across model versions without noting the version and date. A change in the answer may be a model change, not your work.

## Step 3: crawler access

Check `robots.txt` for the bots that matter. Blocking one does not block the others. The full table is in `references/engines.md`.

| Bot | What it feeds |
|---|---|
| `Googlebot` | Google Search and AI Overviews |
| `Google-Extended` | Gemini training and grounding, not Search |
| `OAI-SearchBot` | ChatGPT search index |
| `GPTBot` | OpenAI model training |
| `ChatGPT-User` | User-triggered fetch |
| `ClaudeBot` | Anthropic training |
| `Claude-SearchBot` | Anthropic search |
| `PerplexityBot` | Perplexity index |
| `Bingbot` | Bing and Copilot |

Bing freshness matters twice here: Copilot reads the Bing index, and Bing Webmaster Tools supports IndexNow for near-instant updates. A page that is stale in Bing is stale in Copilot.

Read `robots.txt` directly and check the named groups. `crawl.mjs` only honors `User-agent: *` for its own crawl; it does not evaluate per-bot rules.

If the business wants AI citations, do not block the search bots. Blocking a training bot is a licensing decision, not an SEO one. Say which is which.

## Step 4: make pages extractable

Engines quote passages. Give them passages worth quoting.

- Answer the H1 in the first two sentences.
- Use question-shaped H2s.
- One idea per paragraph. Three to five sentences.
- Use lists and tables for steps, specs, and comparisons.
- Put definitions in a single sentence near the top.
- State numbers with units and dates.
- Name the entity: company, product, place. Pronouns get lost in extraction.
- Keep the main content in server-rendered HTML.
- Avoid content that only appears after a click or a scroll.

## Step 5: build citable assets

The pages that get cited usually have something no one else has:

- Original data: a survey, a benchmark, a crawl, a price index.
- A clear comparison with a verdict.
- A definition or glossary entry that is the best on the topic.
- A calculator or template.
- A case study with numbers.
- A maintenance page: prices, hours, compatibility, specs.

Update the facts. An outdated page gets cited less, and when it is cited, it is wrong.

## Step 6: entity and brand signals

- Consistent name, description, and URLs across the site and profiles.
- `Organization` and `sameAs` schema on the homepage.
- Real author pages with credentials.
- Presence where the engine looks: Wikipedia and Wikidata if notable, industry directories, review sites, Reddit and forums, YouTube, news.
- Third-party mentions that describe what you do. Engines use corroboration, not only your own page.

Do not buy mentions or fabricate reviews. Engines and people both notice.

## Step 7: llms.txt, honestly

`llms.txt` is a proposed file that lists key pages for language models. No major search engine has committed to using it for citations.

- Add it if you want a clean machine-readable index. It costs little.
- Do not expect it to improve rankings or citations by itself.
- Do not remove valuable content from the HTML and put it only in `llms.txt`.
- Keep `robots.txt` as the access control. `llms.txt` is not one.

## Step 8: fix the page, then re-measure

For each prompt where a competitor is cited and you are not:

1. Open the cited page. What does it have that yours does not: data, structure, freshness, clarity?
2. Check whether your page is indexed and crawlable by that engine.
3. Improve the passage, not just the page.
4. Re-run the prompt set after 4 to 6 weeks.

Some prompts will never cite you because the engine prefers forums or a dominant brand. Note it and move on.

## Output

- `seo/ai-search-YYYY-MM-DD.md`: prompt set, citation table, crawler audit, page fixes, re-measure date.
- Keep the raw answers or screenshots. They are the evidence.

## Checks

- The prompt set is fixed and dated.
- Every engine result records the model and location.
- Search crawlers are not blocked by accident.
- Key pages answer in the first two sentences.
- Cited pages have a visible date and a named author or organization.
- `llms.txt` is described as optional, not as a ranking lever.
- Re-measurement has a date.

## Don't

- Cloak content for AI crawlers.
- Hide text in the page for retrieval.
- Block Googlebot to "force" a licensing deal and expect AI Overviews to keep working.
- Claim citation share from five prompts.
- Treat one viral answer as a strategy.
- Copy a competitor's page and expect the same citation.

## Files

- `references/engines.md`: crawler tokens, what each controls, citation surfaces, measurement caveats.
- `skills/seo-content/SKILL.md`, for the writing standard.
- `skills/seo-technical/SKILL.md`, when access or rendering is the blocker.

Last reviewed: 2026-11.
