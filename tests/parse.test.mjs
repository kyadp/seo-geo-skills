import test from 'node:test';
import assert from 'node:assert/strict';
import { attr, normalizeUrl, parseHtml } from '../scripts/lib/parse.mjs';

const html = `<!doctype html>
<html lang="en">
<head>
<title>Test page</title>
<meta name="description" content="A description.">
<meta name="robots" content="index,follow">
<link rel="canonical" href="/clean">
<link rel="alternate" hreflang="de" href="https://example.com/de/">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"x"}</script>
</head>
<body>
<h1>Main</h1><h2>Sub</h2>
<a href="/internal">Internal</a>
<a href="https://other.com/x">External</a>
<a href="mailto:x@y.com">Mail</a>
<img src="a.jpg" alt="ok"><img src="b.jpg">
</body>
</html>`;

const page = parseHtml(html, 'https://example.com/page');

test('extracts head fields', () => {
  assert.equal(page.title, 'Test page');
  assert.equal(page.metaDescription, 'A description.');
  assert.equal(page.canonical, 'https://example.com/clean');
  assert.equal(page.lang, 'en');
  assert.equal(page.alternates[0].hreflang, 'de');
});

test('extracts headings without head text', () => {
  assert.deepEqual(page.headings.h1, ['Main']);
  assert.deepEqual(page.headings.h2, ['Sub']);
  assert.ok(page.wordCount >= 5, `word count was ${page.wordCount}`);
});

test('classifies links and skips non-http schemes', () => {
  assert.equal(page.linksInternal, 1);
  assert.equal(page.linksExternal, 1);
  assert.equal(page.links.length, 2);
});

test('counts images and missing alt', () => {
  assert.deepEqual(page.images, { total: 2, missingAlt: 1, emptyAlt: 0 });
});

test('lists JSON-LD types', () => {
  assert.deepEqual(page.jsonLdTypes, ['Article']);
});

test('normalizes URLs for deduplication', () => {
  assert.equal(normalizeUrl('https://example.com/a/'), 'https://example.com/a');
  assert.equal(normalizeUrl('https://example.com/#top'), 'https://example.com/');
  assert.equal(normalizeUrl('not a url'), null);
});

test('reads attribute values in three quote styles', () => {
  assert.equal(attr('<meta name="robots" content="noindex">', 'content'), 'noindex');
  assert.equal(attr("<a href='/x'>", 'href'), '/x');
  assert.equal(attr('<img alt=plain>', 'alt'), 'plain');
  assert.equal(attr('<img src="a">', 'alt'), null);
});
