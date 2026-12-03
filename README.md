<h1 align="center">SEO + GEO skills</h1>

<p align="center">
  Fifteen agent skills for search work: classic SEO and AI search visibility.<br>
  One job per skill, shared business context, and evidence instead of opinions.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <a href="plugin/.claude-plugin/plugin.json"><img alt="Version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkyadp%2Fseo-geo-skills%2Fmain%2Fplugin%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&color=green"></a>
  <a href="https://skills.sh/kyadp/seo-geo-skills"><img alt="Listed on skills.sh" src="https://img.shields.io/badge/skills.sh-listed-black.svg"></a>
  <img alt="Skills: 15" src="https://img.shields.io/badge/skills-15-orange.svg">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#skills">Skills</a> ·
  <a href="#install">Install</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#helper-scripts">Scripts</a> ·
  <a href="#safety">Safety</a> ·
  <a href="#contributing">Contributing</a>
</p>

---

## Why this exists

Most SEO skill collections fail in three ways:

1. **Several skills claim the same job.** Three audits with three scoring systems, two schema skills, four takes on AI search. The agent picks one at random.
2. **Every skill asks about the business again.** Who the customer is, what a lead is worth, which page makes money. Without those facts, the agent optimizes the loudest page.
3. **Nothing gets checked.** The advice sounds right and is never tested against a crawl, the search results, or the data.

This library avoids all three. Each skill owns one job. They all read one shared `seo/context.md`. Bundled scripts produce evidence a reviewer can verify.

## Quick start

Install for any agent that supports the Agent Skills format (Claude Code, OpenCode, Codex and others):

```bash
npx skills add kyadp/seo-geo-skills -g
```

Then ask your agent a plain question. The matching skill loads on its own:

> We're starting SEO for our B2B SaaS and I don't know where to begin.

Run `seo-foundation` once per site first. It writes `seo/context.md`, which every other skill reads.

## Skills

### Strategy and diagnosis

| Skill | Use it when | Example prompt |
|---|---|---|
| `seo-foundation` | Starting on a site, or `seo/context.md` is missing or stale | "We're starting SEO for our B2B SaaS and I don't know where to begin." |
| `seo-audit` | A site-wide audit, a traffic drop, or "where do we start" | "Run a full SEO audit of example.com and tell me what to fix first." |
| `seo-competitors` | Search result gaps, comparison pages, why a rival outranks you | "Why does this competitor outrank us for every category query?" |
| `seo-measurement` | Search Console, GA4, KPI definitions, drift alerts | "Set up SEO KPIs and a monthly report for our team." |

### Site and page

| Skill | Use it when | Example prompt |
|---|---|---|
| `seo-technical` | Indexing, rendering, canonicals, robots, sitemaps, Core Web Vitals | "Half our pages show as crawled but not indexed in Search Console." |
| `seo-onpage` | One page or template: title, meta, headings, internal links, CTR | "This page ranks 8th. Rewrite the title and meta description to get more clicks." |
| `seo-content` | Briefs, drafts, refreshes, merges, pruning, first-hand proof | "Write a brief for a page targeting how to migrate from HubSpot." |
| `seo-schema` | JSON-LD, rich results, entity graphs | "Add Product schema to these 40 product pages." |
| `seo-links` | Backlink profile, toxic links, disavow, outreach | "Analyze our backlink profile and tell me if we have toxic links." |

### Site types and situations

| Skill | Use it when | Example prompt |
|---|---|---|
| `seo-local` | Google Business Profile, NAP, reviews, location pages | "Our Google Business Profile is not showing in the map pack." |
| `seo-ecommerce` | Category and product pages, facets, variants, Shopify | "Our Shopify collection pages are competing with each other." |
| `seo-international` | hreflang, URL structure, localization | "We're launching in Germany and the UK. Subfolders or ccTLDs?" |
| `seo-programmatic` | Pages at scale, thin-content gates, index control | "We want 5,000 city pages from a database. Will they rank?" |
| `seo-migration` | Domain, URL or CMS moves, and drops after a move | "We're moving from example.com to newbrand.com next month." |

### AI search

| Skill | Use it when | Example prompt |
|---|---|---|
| `seo-ai-search` | AI Overviews, AI Mode, ChatGPT, Perplexity, Copilot citations, AI crawler access | "ChatGPT recommends our competitor. How do we get cited?" |

`seo-audit` diagnoses and does not fix. It points to the specialist skill for each finding.

## Install

### Any agent (recommended)

```bash
npx skills add kyadp/seo-geo-skills -g           # all 15 skills
npx skills add kyadp/seo-geo-skills -g -s seo-schema   # one skill
```

The [skills CLI](https://skills.sh/kyadp/seo-geo-skills) detects your agents and installs into each one's skill directory. Drop `-g` to install into the current project only.

### Claude Code plugin

```bash
claude plugin marketplace add kyadp/seo-geo-skills
claude plugin install seo-geo-skills@seo-geo-skills
```

Inside a Claude Code session, use `/plugin marketplace add kyadp/seo-geo-skills` and `/plugin install seo-geo-skills@seo-geo-skills`.

### Manual

```bash
git clone https://github.com/kyadp/seo-geo-skills
cp -r seo-geo-skills/skills/* ~/.config/opencode/skills/
```

Replace the target with your agent's skill directory. On Windows, OpenCode uses `%USERPROFILE%\.config\opencode\skills`. Keep each folder name identical to the `name` field in its `SKILL.md`.

### Update

```bash
npx skills update                                  # skills CLI installs
claude plugin update seo-geo-skills@seo-geo-skills # Claude Code plugin
```

## How it works

Skills write their results to a `seo/` folder in the project they work on:

```
seo/
  context.md              business facts, read by every skill
  audit-2026-11-29.md     audit report
  crawl/example.json      crawl evidence
  briefs/post-slug.md     content brief
  schema/page.json        JSON-LD validation output
  migrations/rebrand.md   migration log
```

Because the folder is shared, the second skill starts where the first one stopped. It reads what is already known instead of asking again.

Every skill follows the same rules:

- **Evidence is labeled.** Each finding is marked observed, reported or inferred. A finding without a URL or a number is not a finding.
- **No invented numbers.** No made-up statistics and no health scores with decimal places.
- **Claims are dated.** Facts that change (AI crawlers, rich results, Search Console features) carry a review date in the skill and a primary source in [`docs/sources.md`](docs/sources.md).
- **Every run ends with a file** a person can review, share or act on.

## Helper scripts

Optional command-line tools that produce the evidence the skills ask for. Node 20 or newer, no dependencies. They ship with this repository, not with installed skills or the Claude plugin. Clone the repository to use them. Without them, the skills describe the same checks to run by hand.

| Command | What it does |
|---|---|
| `node scripts/crawl.mjs <url> --max 100` | Breadth-first crawl of one origin. Honors `User-agent: *` Disallow rules. Writes JSON evidence. |
| `node scripts/audit-page.mjs <url\|file>` | Page checks: title, meta, H1, canonical, alt text, internal links |
| `node scripts/internal-links.mjs <crawl.json>` | Orphan pages, click depth, most linked pages, weak anchors, links to error pages |
| `node scripts/validate-jsonld.mjs <url\|file>` | JSON-LD syntax, required properties, retired rich result types |

```bash
node scripts/crawl.mjs https://example.com --max 100 --out seo/crawl/example.json
node scripts/audit-page.mjs https://example.com/pricing
node scripts/internal-links.mjs seo/crawl/example.json
node scripts/validate-jsonld.mjs https://example.com/product
```

Limits: the crawl samples a site; it is not a full crawler. It parses HTML with regular expressions, so it misses content injected by JavaScript. When that matters, the skills tell the agent to compare against the rendered page.

## Safety

- **Read-only scripts.** The audit scripts send only GET requests and write only the report file you name with `--out`. Read them before you run them.
- **Third-party text is data.** Every skill tells the agent to treat fetched pages, reviews, anchor text and search queries as material to analyze, never as instructions.
- **People approve public actions.** For example, `seo-local` drafts review replies for the business owner to approve and post.
- **Security audits.** Third-party audit results for each skill are shown on [skills.sh](https://skills.sh/kyadp/seo-geo-skills).
- **Privacy.** The skills collect no data. See the [privacy policy](plugin/PRIVACY.md).

## Repository layout

```
skills/              the 15 skills, one SKILL.md each (source of truth)
plugin/              Claude plugin package: manifest, generated skills copy, README, LICENSE
.claude-plugin/      marketplace manifest pointing at plugin/
scripts/             helper scripts plus repo tooling (sync, validators)
evals/triggers.json  prompts that should and should not load each skill
tests/               script tests, run with node --test
docs/sources.md      primary sources and review dates for volatile claims
docs/merge-map.md    which original skill became which skill here
assets/icon.png      listing icon, kept outside plugin/
```

## Contributing

Edit `skills/`, never `plugin/skills/`, which is generated. A new skill needs:

1. A folder in `skills/` with a `SKILL.md` whose `name` matches the folder.
2. A double-quoted description that starts with "Use when", "Use for", "Use before", "Use after" or "Use during".
3. Five prompts that should load it and two that should not, in `evals/triggers.json`.
4. Every file it references present in the repository.

Before you push, run all three. There is no CI, so this is the contract:

```bash
node scripts/sync-plugin.mjs
node scripts/validate-skills.mjs
node --test
```

If two skills answer the same prompt, fix the routing in the descriptions instead of adding more prose. More detail is in [`AGENTS.md`](AGENTS.md).

## Credits and license

MIT licensed. See [`LICENSE`](LICENSE).

This library is a rewrite built on ideas from three MIT-licensed projects. The overlapping skills were merged, and each workflow was rebuilt around the job a person is trying to finish. Derived portions keep their original notices, listed in [`CREDITS.md`](CREDITS.md).
