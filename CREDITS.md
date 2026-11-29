# Credits

These skills are a rewrite, not a copy. Several of them started from the
thinking in three MIT-licensed projects, then were restructured around the
job a person is trying to finish, with new workflows, checks, scripts and
output formats. Portions remain derived from the originals.

## Sources

**claude-seo** by Agrici Daniel
https://github.com/AgriciDaniel/claude-seo
MIT License, Copyright (c) 2026 agricidaniel

Contributed the technical SEO and GEO material: crawl and index diagnostics,
schema guidance, AI search criteria, local and ecommerce checks, the plugin
shape this repo borrows from.

**marketingskills** by Corey Haines
https://github.com/coreyhaines31/marketingskills
MIT License, Copyright (c) 2025 Corey Haines

Contributed the marketing judgment: positioning, offers, CRO, copy editing,
programmatic SEO guardrails, buyer psychology, and the trigger-eval idea.

**seo-skills** by Ilias Ism
https://github.com/Illyism/seo-skills
MIT License, Copyright (c) 2026 Ilias Ism

Contributed the ship-it workflows: on-page fixes, internal linking,
migration checklists, comparison pages, blog refresh, de-slopping.

The file-by-file mapping is in [`docs/merge-map.md`](docs/merge-map.md).

## What changed

- One skill per job instead of several overlapping ones. Three audits became
  one audit, two schema skills became one, four AI-search skills became one.
- A shared `seo/context.md` so every skill reads the same business facts
  instead of re-asking the user.
- Numbered workflows with named outputs, checks and stop conditions.
- Working Node scripts for the deterministic parts: crawling, page checks,
  internal link graphs, JSON-LD validation.
- Trigger evals and a validator, so a broken skill fails the check instead of
  quietly rotting.
- Full rewrite of the prose in plain English. Claims that go stale carry a
  review date.

The original MIT notices above stay in force for derived portions. The rest
is MIT, Copyright (c) 2026 kyadp.
