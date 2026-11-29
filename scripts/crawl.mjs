#!/usr/bin/env node
// BFS crawl of one origin. Enough for an audit sample, not a site-wide crawler.
// Politeness: a delay between fetches, robots.txt Disallow honoured for
// User-agent: * (Allow rules and wildcards are ignored).
// Redirect chains are recorded, and links are queued against the final host.

import fs from 'node:fs';
import path from 'node:path';
import { fetchPage, normalizeUrl, parseHtml, sameOrigin, sleep } from './lib/parse.mjs';

const args = process.argv.slice(2);

if (!args[0] || /^(-h|--help)$/.test(args[0])) {
  console.log('Usage: node scripts/crawl.mjs <url> [--max 50] [--concurrency 3] [--delay 150] [--out file] [--ignore-robots]');
  process.exit(args[0] ? 0 : 2);
}

const start = args[0];
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const flag = (name) => args.includes(`--${name}`);

const startUrl = normalizeUrl(/^https?:\/\//i.test(start) ? start : `https://${start}`);
if (!startUrl) {
  console.error(`Not a usable URL: ${start}`);
  process.exit(2);
}

const max = Math.min(Number(opt('max', 50)) || 50, 500);
const concurrency = Math.min(Math.max(Number(opt('concurrency', 3)) || 3, 1), 8);
const delay = Math.max(Number(opt('delay', 150)) || 0, 0);
const host = new URL(startUrl).hostname.replace(/[^a-z0-9.-]/gi, '_');
const origin = new URL(startUrl).origin;
const outPath = opt('out', path.join('seo', 'crawl', `${host}-${new Date().toISOString().slice(0, 10)}.json`));

const ASSET = /\.(pdf|jpe?g|png|gif|webp|svg|ico|zip|gz|rar|7z|mp4|mov|avi|mp3|wav|ogg|css|js|json|xml|txt|woff2?|ttf|eot)$/i;
const TRACKING = /^(utm_|fbclid$|gclid$|msclkid$|mc_|_hs)/i;

async function loadRobots(forOrigin) {
  if (flag('ignore-robots')) return [];
  const res = await fetchPage(`${forOrigin}/robots.txt`, { timeout: 8000 });
  if (!res.ok || !res.body) return [];
  const rules = [];
  let applies = false;
  for (const raw of res.body.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    if (!line) continue;
    const [key, ...rest] = line.split(':');
    const value = rest.join(':').trim();
    if (/^user-agent$/i.test(key)) applies = value === '*';
    else if (applies && /^disallow$/i.test(key) && value) rules.push(value);
  }
  return rules;
}

const robotsCache = new Map();
const seedRobots = await loadRobots(origin);
robotsCache.set(origin, seedRobots);

async function blocked(url) {
  const forOrigin = new URL(url).origin;
  if (!robotsCache.has(forOrigin)) robotsCache.set(forOrigin, await loadRobots(forOrigin));
  const rules = robotsCache.get(forOrigin);
  if (!rules.length) return false;
  const p = new URL(url).pathname;
  return rules.some((rule) => (rule === '/' ? true : p.startsWith(rule)));
}

function queueUrl(href) {
  try {
    const url = new URL(href);
    for (const key of [...url.searchParams.keys()]) {
      if (TRACKING.test(key)) url.searchParams.delete(key);
    }
    return normalizeUrl(url.toString());
  } catch {
    return null;
  }
}

const seen = new Set([startUrl]);
const queue = [startUrl];
const finalSeen = new Set();
let cursor = 0;
let fetched = 0;
const pages = [];

async function worker() {
  while (cursor < queue.length) {
    const url = queue[cursor++];

    if (ASSET.test(new URL(url).pathname)) {
      pages.push({ url, status: 0, skipped: 'asset' });
      continue;
    }
    if (fetched >= max) return;
    fetched++;

    if (await blocked(url)) {
      pages.push({ url, status: 0, skipped: 'robots.txt' });
      continue;
    }

    const res = await fetchPage(url);
    const page = {
      url,
      status: res.status,
      finalUrl: res.finalUrl,
      contentType: res.contentType,
      bytes: res.bytes,
      ms: res.ms,
      redirected: res.redirected,
    };
    if (res.error) page.error = res.error;
    if (res.hops?.length) page.hops = res.hops;

    if (finalSeen.has(res.finalUrl)) {
      page.duplicateOf = res.finalUrl;
      pages.push(page);
      continue;
    }
    finalSeen.add(res.finalUrl);

    if (res.ok && /text\/html/i.test(res.contentType)) {
      const parsed = parseHtml(res.body, res.finalUrl);
      page.title = parsed.title;
      page.titleLength = parsed.titleLength;
      page.metaDescription = parsed.metaDescription;
      page.metaRobots = parsed.metaRobots;
      page.canonical = parsed.canonical;
      page.lang = parsed.lang;
      page.h1 = parsed.headings.h1;
      page.h2Count = parsed.headings.h2.length;
      page.wordCount = parsed.wordCount;
      page.images = parsed.images;
      page.linksInternal = parsed.linksInternal;
      page.linksExternal = parsed.linksExternal;
      page.jsonLdTypes = parsed.jsonLdTypes;
      page.alternates = parsed.alternates;
      page.links = parsed.links.map((l) => ({
        href: queueUrl(l.href) || l.href,
        text: l.text,
        internal: l.internal,
      }));

      for (const link of parsed.links) {
        if (!link.internal) continue;
        const next = queueUrl(link.href);
        if (!next || seen.has(next) || seen.size >= max * 4) continue;
        if (sameOrigin(next, res.finalUrl)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }

    pages.push(page);
    if (delay) await sleep(delay);
  }
}

await Promise.all(Array.from({ length: concurrency }, worker));

const fetchedPages = pages.filter((p) => !p.skipped && !p.duplicateOf);
const skipped = pages.filter((p) => p.skipped).length;
const html = fetchedPages.filter((p) => /text\/html/i.test(p.contentType || ''));
const byStatus = {};
for (const p of fetchedPages) byStatus[p.status] = (byStatus[p.status] || 0) + 1;

const titleMap = new Map();
for (const p of html) {
  if (!p.title) continue;
  const key = p.title.toLowerCase();
  if (!titleMap.has(key)) titleMap.set(key, []);
  titleMap.get(key).push(p.url);
}
const duplicateTitles = [...titleMap.entries()]
  .filter(([, urls]) => urls.length > 1)
  .map(([title, urls]) => ({ title, count: urls.length, urls: urls.slice(0, 5) }));

const report = {
  startUrl,
  fetchedAt: new Date().toISOString(),
  robotsRules: seedRobots,
  summary: {
    crawled: fetchedPages.length,
    htmlPages: html.length,
    skipped,
    byStatus,
    redirected: fetchedPages.filter((p) => p.redirected).length,
    duplicates: pages.filter((p) => p.duplicateOf).length,
    missingTitle: html.filter((p) => !p.title).length,
    missingDescription: html.filter((p) => !p.metaDescription).length,
    noindex: html.filter((p) => /noindex/i.test(p.metaRobots || '')).length,
    noH1: html.filter((p) => !p.h1?.length).length,
    multipleH1: html.filter((p) => (p.h1?.length || 0) > 1).length,
    averageWords: html.length
      ? Math.round(html.reduce((sum, p) => sum + (p.wordCount || 0), 0) / html.length)
      : 0,
    duplicateTitles,
  },
  pages,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`);

const s = report.summary;
console.log(`Crawled ${s.crawled} URLs (${s.htmlPages} HTML), skipped ${s.skipped}, from ${startUrl}`);
console.log(`Status: ${Object.entries(s.byStatus).map(([k, v]) => `${k}:${v}`).join(' ')}`);
console.log(`Redirected: ${s.redirected} | Duplicates by final URL: ${s.duplicates}`);
console.log(`Missing title: ${s.missingTitle} | Missing description: ${s.missingDescription} | Noindex: ${s.noindex}`);
console.log(`No H1: ${s.noH1} | Multiple H1: ${s.multipleH1} | Duplicate titles: ${s.duplicateTitles.length}`);
if (seedRobots.length) console.log(`robots.txt Disallow rules applied to the seed host: ${seedRobots.length}`);
console.log(`Wrote ${outPath}`);
