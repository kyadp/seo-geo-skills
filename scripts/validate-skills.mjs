#!/usr/bin/env node
// Repo checks. Runs locally before a push. No network, no dependencies.
// A skill that fails here does not load, or loads and never triggers.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = path.join(root, 'skills');
const failures = [];
const warnings = [];

const fail = (skill, message) => failures.push(`${skill}: ${message}`);
const warn = (skill, message) => warnings.push(`${skill}: ${message}`);

function parseFrontmatter(text) {
  const m = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const lines = m[1].split(/\r?\n/);
  const data = {};
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let [, key, value] = kv;
    if (value === '>' || value === '|') {
      const buf = [];
      while (i + 1 < lines.length && /^\s+/.test(lines[i + 1])) buf.push(lines[++i].trim());
      value = buf.join(' ');
    }
    data[key] = value
      .replace(/^["']|["']$/g, '')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');
  }
  return { data, body: text.slice(m[0].length) };
}

if (!fs.existsSync(skillsDir)) {
  console.error('No skills/ directory.');
  process.exit(1);
}

let evals = {};
if (fs.existsSync(path.join(root, 'evals', 'triggers.json'))) {
  try {
    evals = JSON.parse(fs.readFileSync(path.join(root, 'evals', 'triggers.json'), 'utf8'));
  } catch (err) {
    fail('evals/triggers.json', `invalid JSON: ${err.message}`);
  }
} else {
  fail('evals/triggers.json', 'missing');
}

const dirs = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const descriptions = new Map();
let checked = 0;

for (const name of dirs) {
  const dir = path.join(skillsDir, name);
  const file = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(file)) {
    fail(name, 'missing SKILL.md');
    continue;
  }

  const text = fs.readFileSync(file, 'utf8');
  const fm = parseFrontmatter(text);
  if (!fm) {
    fail(name, 'missing YAML frontmatter');
    continue;
  }

  // Unquoted values with ": " break real YAML parsers, including the skills CLI.
  const rawDescription = text.match(/^description:[ \t]*(.*)$/m)?.[1]?.trim() || '';
  if (rawDescription && !/^".*"$/.test(rawDescription)) {
    fail(name, 'description must be double-quoted to keep YAML valid');
  }

  const { data, body } = fm;
  checked++;

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name || '')) fail(name, `invalid name "${data.name || ''}"`);
  if (data.name !== name) fail(name, `frontmatter name "${data.name}" does not match folder`);

  const desc = data.description || '';
  if (desc.length < 40) fail(name, `description too short (${desc.length})`);
  if (desc.length > 1024) fail(name, `description too long (${desc.length})`);
  if (!/^Use (when|for|before|after|during)\b/.test(desc)) fail(name, 'description must start with "Use when", "Use for", "Use before", "Use after" or "Use during"');
  if (descriptions.has(desc)) fail(name, `description duplicates ${descriptions.get(desc)}`);
  descriptions.set(desc, name);

  const lines = body.split(/\r?\n/).length;
  if (lines < 40) warn(name, `short body (${lines} lines)`);
  if (lines > 450) warn(name, `long body (${lines} lines), move detail to references/`);

  if (/\b(TODO|TBD|FIXME)\b|lorem ipsum/i.test(text)) fail(name, 'placeholder text left in the file');

  const refs = new Set();
  for (const m of text.matchAll(/\]\((?:\.\/)?(references\/[^)#\s]+)/g)) refs.add(path.join(dir, m[1]));
  for (const m of text.matchAll(/`(references\/[^`]+)`/g)) refs.add(path.join(dir, m[1]));
  for (const m of text.matchAll(/\]\((?:\.\/)?(scripts\/[^)#\s]+)/g)) refs.add(path.join(root, m[1]));
  for (const m of text.matchAll(/`(scripts\/[^`]+)`/g)) refs.add(path.join(root, m[1]));
  for (const m of text.matchAll(/\]\((?:\.\/)?(skills\/[^)#\s]+)/g)) refs.add(path.join(root, m[1]));
  for (const m of text.matchAll(/`(skills\/[^`]+)`/g)) refs.add(path.join(root, m[1]));
  for (const ref of refs) {
    if (!fs.existsSync(ref)) fail(name, `referenced file does not exist: ${path.relative(root, ref)}`);
  }
  // Skills point at each other by name, so the link also works in an installed plugin.
  for (const m of text.matchAll(/`(seo-[a-z0-9-]+)`/g)) {
    if (!dirs.includes(m[1])) fail(name, `referenced skill does not exist: ${m[1]}`);
  }

  const entry = evals[name];
  if (!entry) {
    fail(name, 'no entry in evals/triggers.json');
  } else {
    const should = Array.isArray(entry.should_trigger) ? entry.should_trigger : [];
    const shouldNot = Array.isArray(entry.should_not_trigger) ? entry.should_not_trigger : [];
    if (should.length < 5) fail(name, `needs at least 5 should_trigger prompts (has ${should.length})`);
    if (shouldNot.length < 2) fail(name, `needs at least 2 should_not_trigger prompts (has ${shouldNot.length})`);
    if ([...should, ...shouldNot].some((s) => typeof s !== 'string' || s.trim().length < 10)) {
      fail(name, 'eval prompts must be descriptive strings');
    }
  }
}

for (const extra of Object.keys(evals)) {
  if (!dirs.includes(extra)) warn(extra, 'eval entry has no skill folder');
}

try {
  execFileSync(process.execPath, [path.join(root, 'scripts', 'sync-plugin.mjs'), '--check'], {
    stdio: 'pipe',
  });
} catch {
  fail('plugin/skills', 'out of sync with skills/; run node scripts/sync-plugin.mjs');
}

for (const manifest of ['plugin/.claude-plugin/plugin.json', '.claude-plugin/marketplace.json']) {
  const file = path.join(root, manifest);
  if (!fs.existsSync(file)) {
    fail(manifest, 'missing');
    continue;
  }
  try {
    JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    fail(manifest, `invalid JSON: ${err.message}`);
  }
}

for (const message of warnings) console.log(`WARN ${message}`);
for (const message of failures) console.log(`FAIL ${message}`);
console.log(`\n${checked} skills checked, ${failures.length} failures, ${warnings.length} warnings`);
process.exit(failures.length ? 1 : 0);
