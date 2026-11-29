import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { attr, fetchPage, normalizeUrl, parseHtml } from '../scripts/lib/parse.mjs';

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

test('decodes the charset from the content-type header', async () => {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=windows-1252' });
    res.end(Buffer.from([0x3c, 0x70, 0x3e, 0x63, 0x61, 0x66, 0xe9, 0x3c, 0x2f, 0x70, 0x3e]));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const page = await fetchPage(`http://127.0.0.1:${port}/`);
    assert.match(page.body, /caf\u00e9/);
  } finally {
    server.close();
  }
});

test('sniffs a meta charset when the header has none', async () => {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(
      Buffer.concat([
        Buffer.from('<meta charset="windows-1252"><p>caf'),
        Buffer.from([0xe9]),
        Buffer.from('</p>'),
      ]),
    );
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const page = await fetchPage(`http://127.0.0.1:${port}/`);
    assert.match(page.body, /caf\u00e9/);
  } finally {
    server.close();
  }
});

test('records redirect hops', async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/a') {
      res.writeHead(302, { location: '/b' });
      res.end();
      return;
    }
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<title>B</title>');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const page = await fetchPage(`http://127.0.0.1:${port}/a`);
    assert.equal(page.status, 200);
    assert.equal(page.finalUrl, `http://127.0.0.1:${port}/b`);
    assert.equal(page.hops.length, 1);
    assert.equal(page.hops[0].status, 302);
  } finally {
    server.close();
  }
});
