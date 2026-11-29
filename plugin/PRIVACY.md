# Privacy policy

Last updated: 2026-11-29

`seo-geo-skills` is a set of Markdown instruction files for Claude Code. It has no servers, no telemetry, no analytics, no accounts, and no MCP servers.

## What the plugin handles

- The plugin does not collect, transmit, or store personal data.
- It does not read or request credentials.
- It does not send data to the author or to any third party.

## What happens when you use a skill

- Skills run inside your own Claude Code session, on your machine.
- If you connect Search Console, analytics, a CMS, or another tool, the agent reads it under your account and permissions. That data stays in your session and in files you choose to write, such as the `seo/` folder.
- Optional audit scripts live in the repository, not in the plugin. They run locally only when you ask, and they send HTTP requests only to the URLs you give them.
- AI answer checks are prompts you run in your own accounts. The plugin does not call those services.

## Retention

The plugin author receives and retains no data. You control any local files the agent writes, and you can delete them at any time.

## Security

The plugin contains no executable code, hooks, commands, agents, or MCP servers. The optional scripts in the repository are plain Node.js files that you can read before running.

## Contact

Open an issue at https://github.com/kyadp/seo-geo-skills/issues.
