import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let counter = 0;
function run(html, args = ['--json']) {
  counter++;
  const file = path.join(os.tmpdir(), `jsonld-${process.pid}-${counter}.html`);
  fs.writeFileSync(file, html);
  try {
    return execFileSync(process.execPath, ['scripts/validate-jsonld.mjs', file, ...args], {
      encoding: 'utf8',
    });
  } finally {
    fs.rmSync(file, { force: true });
  }
}

test('product snippet without image or currency passes with warnings', () => {
  const out = run(
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"X","offers":{"@type":"Offer","price":9}}</script>',
  );
  const result = JSON.parse(out);
  assert.equal(result.counts.error || 0, 0);
  const text = JSON.stringify(result.findings);
  assert.match(text, /image is recommended/);
  assert.match(text, /priceCurrency is recommended/);
});

test('AggregateOffer accepts lowPrice plus priceCurrency', () => {
  const out = run(
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"X","offers":{"@type":"AggregateOffer","lowPrice":5,"priceCurrency":"USD"}}</script>',
  );
  const result = JSON.parse(out);
  assert.equal(result.counts.error || 0, 0);
});

test('accepts priceSpecification arrays with nested currency', () => {
  const out = run(
    '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","name":"X","offers":{"@type":"Offer","priceSpecification":[{"@type":"UnitPriceSpecification","price":10,"priceCurrency":"USD"}]}}</script>',
  );
  const result = JSON.parse(out);
  assert.equal(result.counts.error || 0, 0);
});

test('--out without a value fails before reading the page', () => {
  assert.throws(
    () => run('<p></p>', ['--out']),
    (err) => {
      assert.match(String(err.stderr), /--out needs/);
      return true;
    },
  );
});

test('invalid JSON exits non-zero and names the block', () => {
  assert.throws(
    () =>
      run(
        '<script type="application/ld+json">{"@context":"https://schema.org",oops}</script>',
      ),
    (err) => {
      assert.match(String(err.stdout), /Invalid JSON/);
      return true;
    },
  );
});
