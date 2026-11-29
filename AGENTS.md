# Repo rules

This repository is a skill library. It is not an app and has no build step.

## Before editing

- Read `README.md` and the target `skills/<name>/SKILL.md`.
- One skill owns one job. If two skills answer the same prompt, fix the routing, not the prose.
- A description starts with "Use when", "Use for", "Use before", "Use after" or "Use during", and is double-quoted so YAML parsers accept colons.

## Checks

- `node scripts/validate-skills.mjs` must pass.
- `node --test` must pass.
- Every referenced file must exist.
- A new skill needs five should-trigger and two should-not-trigger prompts in `evals/triggers.json`.
- A volatile claim gets a review date and a source in `docs/sources.md`.

## Style

- Plain English, US spelling.
- No invented numbers. Label observed, reported and inferred.
- No CI. Run the validator before pushing.
