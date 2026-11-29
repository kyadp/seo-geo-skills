#!/usr/bin/env node
// Single-page checks. Feed it a URL or a saved HTML file.
// These are mechanical checks. Ranking, intent and content quality need a person.

import fs from 'node:fs';
import path from 'node:path';
import { fetchPage, parseHtml } from './lib/parse.mjs';

const args = process.argv.slice(2);
const target = args[0];
if (!target || /^(-h|--help)$/.test(target)) {
  console.log('Usage: node scripts/audit-page.mjs <url|file.html> [--min-words 300] [--json] [--strict]');
  process.exit(target ? 0 : 2);
}

const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const minWords = Number(opt('min-words', 300)) || 0;

let html;
let finalUrl;
let status = 200;
let meta = {};
let responseHeaders = {};
let hops = [];
const isUrl = /^https?:\/\//i.test(target);

if (isUrl) {
  const res = await fetchPage(target);
  html = res.body;
  finalUrl = res.finalUrl;
  status = res.status;
  responseHeaders = res.headers || {};
  hops = res.hops || [];
  meta = { ms: res.ms, bytes: res.bytes, error: res.error };
  if (!html && res.error) {
    console.error(`Fetch failed: ${res.error}`);
    process.exit(1);
  }
} else {
  html = fs.readFileSync(target, 'utf8');
  finalUrl = `file://${path.resolve(target)}`;
}

const documentUrl = (value) => {
  try {
    return new URL(value).href;
  } catch {
    return value;
  }
};

const p = parseHtml(html, finalUrl);
const findings = [];
const add = (level, id, message, fix) => findings.push({ level, id, message, fix });

if (status !== 200) add('error', 'status', `HTTP ${status}`, 'Serve a 200 for a page meant to rank. Fix the status before anything else.');

const xRobots = responseHeaders['x-robots-tag'] || '';
const isNoindex = (value) =>
  (value || '').toLowerCase().split(/[,\s]+/).some((token) => token === 'noindex' || token === 'none');

if (isNoindex(p.metaRobots) || isNoindex(xRobots)) {
  add('error', 'noindex', `Noindex found (${p.metaRobots || xRobots})`, 'Remove noindex from a page that should rank. Check both the meta tag and the header.');
}
if (!p.title) add('error', 'title-missing', 'No title tag', 'Add a unique title that names the page and the thing people search for.');
else {
  if (p.titleLength < 15) add('warn', 'title-short', `Title is ${p.titleLength} chars`, 'Say more than the brand or one word. Aim for 15 to 60 characters.');
  if (p.titleLength > 60) add('warn', 'title-long', `Title is ${p.titleLength} chars and may truncate in SERPs`, 'Front-load the useful words and cut the tail.');
}
if (!p.metaDescription) add('warn', 'description-missing', 'No meta description', 'Write 70 to 155 characters that give a reason to click.');
else if (p.metaDescription.length > 160) add('warn', 'description-long', `Description is ${p.metaDescription.length} chars`, 'Trim to 155 or less so it is not cut off.');
else if (p.metaDescription.length < 70) add('info', 'description-short', `Description is ${p.metaDescription.length} chars`, 'There is room to say something specific.');

const h1 = p.headings.h1;
if (h1.length === 0) add('error', 'h1-missing', 'No H1', 'Add one H1 that matches the page promise.');
else if (h1.length > 1) add('warn', 'h1-multiple', `${h1.length} H1s`, 'Keep one H1. Demote the rest to H2.');
if (p.headings.h2.length === 0) add('warn', 'h2-missing', 'No H2s', 'Break the page into the sub-questions people actually ask.');
if (p.wordCount < minWords) add('warn', 'thin', `${p.wordCount} words (min ${minWords})`, 'Add substance or merge the page. Do not pad.');

if (!p.canonical) add('info', 'canonical-missing', 'No canonical link', 'Add a self-referencing canonical if the site has duplicate URL variants.');
else if (isUrl && documentUrl(p.canonical) !== documentUrl(finalUrl)) {
  add('warn', 'canonical-other', `Canonical points to ${p.canonical}`, 'Confirm that is intentional. A page that canonicalizes elsewhere will not rank.');
}

if (p.images.missingAlt > 0) add('warn', 'alt-missing', `${p.images.missingAlt} of ${p.images.total} images have no alt attribute`, 'Describe informative images. Use alt="" only for decoration.');
if (p.linksInternal < 3) add('warn', 'internal-links-thin', `${p.linksInternal} internal links`, 'Link to the pages a reader needs next, with descriptive anchors.');
if (!p.hasViewport) add('warn', 'viewport', 'No viewport meta', 'Add width=device-width, initial-scale=1.');
if (!p.lang) add('warn', 'lang', 'No lang attribute on <html>', 'Set the page language. Screen readers and search engines use it.');
if (!p.og.title || !p.og.description || !p.og.image) add('info', 'og-incomplete', 'Open Graph tags incomplete', 'Set og:title, og:description and og:image so shares do not look broken.');
if (!p.jsonLdTypes.length) add('info', 'jsonld-missing', 'No JSON-LD', 'Add structured data only for things visible on the page. See the schema skill.');

const counts = findings.reduce((acc, f) => ({ ...acc, [f.level]: (acc[f.level] || 0) + 1 }), {});
const result = {
  url: finalUrl,
  status,
  ...meta,
  redirects: hops.length,
  hops,
  title: p.title,
  titleLength: p.titleLength,
  wordCount: p.wordCount,
  h1,
  findings,
  counts,
};

if (args.includes('--json')) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`# Page audit\n`);
  console.log(`URL: ${finalUrl}`);
  console.log(`Status: ${status}${meta.ms ? ` (${meta.ms} ms, ${Math.round((meta.bytes || 0) / 1024)} KB)` : ''}`);
  if (hops.length) console.log(`Redirects: ${hops.length} hop(s), final URL ${finalUrl}`);
  console.log(`Title (${p.titleLength}): ${p.title}`);
  console.log(`Description (${p.metaDescription.length}): ${p.metaDescription || '(none)'}`);
  console.log(`H1: ${h1.join(' | ') || '(none)'}`);
  console.log(`Words: ${p.wordCount} | Internal links: ${p.linksInternal} | Images: ${p.images.total} (${p.images.missingAlt} missing alt)`);
  console.log(`JSON-LD: ${p.jsonLdTypes.join(', ') || '(none)'}`);
  console.log(`\n## Findings (${counts.error || 0} errors, ${counts.warn || 0} warnings, ${counts.info || 0} notes)\n`);
  if (!findings.length) console.log('Nothing mechanical to fix.');
  for (const f of findings) {
    console.log(`- ${f.level.toUpperCase()} ${f.id}: ${f.message}`);
    console.log(`  Fix: ${f.fix}`);
  }
}

if (args.includes('--strict') && (counts.error || 0) > 0) process.exit(1);
