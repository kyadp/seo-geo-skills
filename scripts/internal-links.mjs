#!/usr/bin/env node
// Internal link graph from a crawl.mjs report.
// Answers: which pages have no inbound links, how deep they sit, which pages
// get the most links, and which anchors are wasted on "click here".
// Orphans and depth are relative to this crawl sample, not the whole site.

import fs from 'node:fs';
import { normalizeUrl } from './lib/parse.mjs';

const file = process.argv[2];
if (!file || /^(-h|--help)$/.test(file)) {
  console.error('Usage: node scripts/internal-links.mjs <seo/crawl/report.json> [--json]');
  process.exit(file ? 0 : 2);
}

const report = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const pages = report.pages.filter((p) => p.status === 200 && p.links);
const byUrl = new Map(pages.map((p) => [normalizeUrl(p.url), p]));
const statusByUrl = new Map(
  report.pages.filter((p) => !p.skipped).map((p) => [normalizeUrl(p.url), p.status]),
);
const start = normalizeUrl(report.startUrl);

const inbound = new Map();
const anchors = new Map();
const generic = new Map();
const GENERIC = new Set(['click here', 'read more', 'learn more', 'here', 'this', 'more', 'link', 'website', 'go']);

for (const page of pages) {
  for (const link of page.links || []) {
    if (!link.internal) continue;
    const target = normalizeUrl(link.href);
    if (!target || !byUrl.has(target) || target === normalizeUrl(page.url)) continue;
    inbound.set(target, (inbound.get(target) || 0) + 1);

    const text = (link.text || '').trim().toLowerCase();
    if (!text) continue;
    if (GENERIC.has(text)) generic.set(text, (generic.get(text) || 0) + 1);
    else anchors.set(text, (anchors.get(text) || 0) + 1);
  }
}

const depth = new Map();
if (start && byUrl.has(start)) {
  depth.set(start, 0);
  const queue = [start];
  while (queue.length) {
    const current = queue.shift();
    for (const link of byUrl.get(current)?.links || []) {
      if (!link.internal) continue;
      const target = normalizeUrl(link.href);
      if (!target || !byUrl.has(target) || depth.has(target)) continue;
      depth.set(target, depth.get(current) + 1);
      queue.push(target);
    }
  }
}

const orphans = pages
  .filter((p) => normalizeUrl(p.url) !== start)
  .filter((p) => !inbound.get(normalizeUrl(p.url)))
  .filter((p) => !/noindex/i.test(p.metaRobots || ''))
  .map((p) => p.url);

const unreachable = pages
  .filter((p) => !depth.has(normalizeUrl(p.url)))
  .map((p) => p.url);

const broken = [];
for (const page of pages) {
  for (const link of page.links || []) {
    if (!link.internal) continue;
    const target = normalizeUrl(link.href);
    const status = statusByUrl.get(target);
    if (status === undefined) continue;
    if (status >= 400 || status === 0) broken.push({ from: page.url, to: target, status });
  }
}

const topLinked = [...inbound.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 15)
  .map(([url, count]) => ({ url, inbound: count, depth: depth.get(url) ?? null }));

const topAnchors = [...anchors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([text, count]) => ({ text, count }));
const genericAnchors = [...generic.entries()].sort((a, b) => b[1] - a[1]);
const depthBuckets = {};
for (const value of depth.values()) depthBuckets[value] = (depthBuckets[value] || 0) + 1;

const result = {
  pages: pages.length,
  orphans,
  unreachable,
  broken: broken.slice(0, 50),
  topLinked,
  topAnchors,
  genericAnchors,
  depthBuckets,
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}

console.log('# Internal link graph\n');
console.log(`Pages with HTML: ${pages.length}`);
console.log(`Orphans (no internal inbound in this sample): ${orphans.length}`);
console.log(`Unreachable from start in this sample: ${unreachable.length}`);
console.log(`Depth: ${Object.entries(depthBuckets).sort((a, b) => a[0] - b[0]).map(([d, n]) => `${d}:${n}`).join(' ') || 'n/a'}`);
console.log(`Broken internal links: ${broken.length}`);
console.log('Orphans and depth are relative to this crawl sample. A page may be linked from a URL outside it.\n');

if (orphans.length) {
  console.log('## Orphans');
  orphans.slice(0, 25).forEach((u) => console.log(`- ${u}`));
  console.log('');
}
if (unreachable.length) {
  console.log('## Unreachable from start');
  unreachable.slice(0, 25).forEach((u) => console.log(`- ${u}`));
  console.log('');
}
if (broken.length) {
  console.log('## Links to error pages');
  broken.slice(0, 25).forEach((b) => console.log(`- ${b.from} -> ${b.to} (HTTP ${b.status})`));
  console.log('');
}
console.log('## Most linked pages');
topLinked.forEach((p) => console.log(`- ${p.inbound} inbound, depth ${p.depth ?? '?'}: ${p.url}`));
console.log('\n## Reused anchors');
topAnchors.forEach((a) => console.log(`- "${a.text}" x${a.count}`));
if (genericAnchors.length) {
  console.log('\n## Wasted anchors');
  genericAnchors.forEach((a) => console.log(`- "${a.text}" x${a.count}`));
}
