# SEO + GEO skills

Fifteen skills for search work, written for Claude Code, OpenCode and Codex. Each one owns a job, reads the same business context, and ends with something you can ship.

This is a rebuild, not a bundle. Three good MIT libraries were merged, the overlapping skills were collapsed, and the workflows were rewritten around what a person is trying to finish.

## The problem it fixes

Three failure modes show up again and again in SEO skill collections:

1. **Three skills claim the same job.** You get three audits with different scoring, two schema skills, four AI-search opinions. The agent picks one at random.
2. **Every skill re-asks the business.** Who is the customer, what is a lead worth, which page makes money. Without those facts, the agent optimizes the loudest page.
3. **Nothing is checked.** The advice sounds right and is never verified against the crawl, the SERP, or the data.

This repo is built to avoid them: one skill per job, a shared `seo/context.md`, and scripts that produce evidence instead of adjectives.

## The skills

| Skill | Use it when |
|---|---|
| `seo-foundation` | Starting on a site, or `seo/context.md` is missing or stale |
| `seo-audit` | A site-wide audit, a traffic drop, or "where do we start" |
| `seo-technical` | Not indexed, rendering, canonicals, robots, sitemaps, Core Web Vitals |
| `seo-onpage` | One page or template: title, meta, headings, internal links, CTR |
| `seo-content` | Briefs, drafts, refreshes, merges, pruning, first-hand proof |
| `seo-schema` | JSON-LD, rich results, entity graphs |
| `seo-links` | Backlink profile, toxic links, disavow, acquisition, outreach |
| `seo-local` | Google Business Profile, NAP, reviews, local pages |
| `seo-ecommerce` | Category and product pages, facets, variants, Shopify |
| `seo-international` | hreflang, URL structure, localization |
| `seo-programmatic` | Pages at scale, thin-content gates, index control |
| `seo-ai-search` | AI Overviews, ChatGPT, Perplexity, Copilot citations |
| `seo-competitors` | SERP gaps, comparison pages, why a rival outranks you |
| `seo-measurement` | Search Console, GA4, KPI definitions, drift alerts |
| `seo-migration` | Domain, URL or CMS moves, and post-move drops |

Start with `seo-foundation` once per site. After that, load the skill that matches the job. `seo-audit` deliberately does not fix anything; it diagnoses and points at the specialist.

## Install

### Claude Code

```bash
claude plugin marketplace add kyadp/seo-geo-skills
claude plugin install seo-geo-skills@seo-geo-skills
```

Inside Claude Code, the same two commands work as `/plugin marketplace add kyadp/seo-geo-skills` and `/plugin install seo-geo-skills@seo-geo-skills`.

The plugin itself lives in `plugin/`. The marketplace manifest at the repo root points there, so the commands above work unchanged. Submit `plugin/` to the Claude plugin directory.

### OpenCode

```bash
npx skills add kyadp/seo-geo-skills -g
```

Or copy the folders yourself:

```bash
git clone https://github.com/kyadp/seo-geo-skills
cp -r seo-geo-skills/skills/* ~/.config/opencode/skills/
```

On Windows, the target is `%USERPROFILE%\.config\opencode\skills`.

### Codex and other agents

`npx skills add kyadp/seo-geo-skills -g` installs into the agent skill directories it finds. The skills follow the Agent Skills layout, so a folder with `SKILL.md` is enough for any agent that reads that format.

### Manual

Copy any folder from `skills/` into your agent's skill directory. `plugin/skills/` is the byte-identical directory-safe copy used for Claude plugin submission. Keep the folder name and the `name` field in `SKILL.md` identical.

## How a run works

The skills write to a `seo/` folder in the project they are working on:

```
seo/
  context.md              business facts, read by every skill
  audit-2026-11-29.md     audit report
  crawl/example.json      crawl evidence
  briefs/post-slug.md     content brief
  schema/page.json        JSON-LD validation output
  migrations/rebrand.md   migration log
```

That shared folder is why the second skill is faster than the first. It reads what the first one learned instead of asking again.

## Scripts

Zero dependencies, Node 20 or newer. The scripts ship with the repo, not inside each installed skill folder. Clone the repo or copy `scripts/` into the project; the paths below assume the repo root.

| Script | What it does |
|---|---|
| `node scripts/crawl.mjs <url> --max 100` | BFS crawl of one origin, honors `User-agent: *` Disallow rules, writes JSON evidence |
| `node scripts/audit-page.mjs <url\|file>` | Mechanical page checks: title, meta, H1, canonicals, alt text, internal links |
| `node scripts/internal-links.mjs <crawl.json>` | Orphans, depth, most linked pages, wasted anchors, links to error pages |
| `node scripts/validate-jsonld.mjs <url\|file>` | JSON-LD syntax, required properties, policy traps |
| `node scripts/validate-skills.mjs` | Repo check: frontmatter, references, eval coverage |

Examples:

```bash
node scripts/crawl.mjs https://example.com --max 100 --out seo/crawl/example.json
node scripts/audit-page.mjs https://example.com/pricing
node scripts/internal-links.mjs seo/crawl/example.json
node scripts/validate-jsonld.mjs https://example.com/product
```

The crawl is a sample, not a site-wide crawler. It parses HTML with regex, so it does not see JavaScript-injected content. When that matters, the skill tells the agent to compare the rendered DOM.

## What "better" means here

- **One job per skill.** If two skills answer the same prompt, one of them is wrong.
- **Descriptions start with "Use when".** They describe the trigger, not the workflow, so the agent reads the skill instead of skimming a summary.
- **Evidence rules.** Observed, reported, and inferred are kept separate. A finding without a URL or a number is not a finding.
- **Dated claims.** Anything that changes (AI crawlers, rich results, metrics) carries a review date at the end of its skill, with primary sources in `docs/sources.md`.
- **Evals.** `evals/triggers.json` holds prompts that should and should not load each skill. It is a test set, not a badge.
- **No fake numbers.** No invented statistics, no health score with decimal places.

## Repo layout

```
.claude-plugin/     marketplace manifest
plugin/             directory-safe plugin: manifest, skills copy, README, LICENSE
assets/icon.png     listing icon, kept outside plugin/ (the directory rejects unused images)
skills/             15 self-contained skills, one SKILL.md each
scripts/            crawl, page audit, link graph, JSON-LD and repo checks
evals/triggers.json routing test cases
tests/              script tests (node --test)
docs/sources.md     primary documentation and volatile topics
docs/merge-map.md   which source skill became which destination
```

## Contributing

A new skill needs:

1. A folder in `skills/` with a `SKILL.md`.
2. A description that starts with "Use when", "Use for", "Use before", "Use after" or "Use during", wrapped in double quotes so YAML accepts colons.
3. Five prompts that should load it and two that should not, in `evals/triggers.json`.
4. Every referenced file present.
5. `node scripts/sync-plugin.mjs` to refresh `plugin/skills/`.
6. `node scripts/validate-skills.mjs` and `node --test` passing.

There is no CI. Run all three before you push; that is the contract.

## License

MIT. Derived portions keep their original notices, listed in `CREDITS.md`. Sources are in `docs/sources.md`.
