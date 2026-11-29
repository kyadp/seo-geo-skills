import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('does not report skipped assets as broken links', () => {
  const file = path.join(os.tmpdir(), `links-asset-${process.pid}.json`);
  fs.writeFileSync(
    file,
    JSON.stringify({
      startUrl: 'https://x.test/',
      pages: [
        {
          url: 'https://x.test/',
          status: 200,
          metaRobots: '',
          links: [{ href: 'https://x.test/brochure.pdf', text: 'brochure', internal: true }],
        },
        { url: 'https://x.test/brochure.pdf', status: 0, skipped: 'asset' },
      ],
    }),
  );

  try {
    const out = execFileSync(process.execPath, ['scripts/internal-links.mjs', file], {
      encoding: 'utf8',
    });
    assert.match(out, /Broken internal links: 0/);
    assert.doesNotMatch(out, /HTTP 0/);
  } finally {
    fs.rmSync(file, { force: true });
  }
});

test('reports links to crawled error pages', () => {
  const file = path.join(os.tmpdir(), `links-fixture-${process.pid}.json`);
  fs.writeFileSync(
    file,
    JSON.stringify({
      startUrl: 'https://x.test/',
      pages: [
        {
          url: 'https://x.test/',
          status: 200,
          metaRobots: '',
          links: [
            { href: 'https://x.test/missing', text: 'missing page', internal: true },
            { href: 'https://x.test/ok', text: 'ok page', internal: true },
          ],
        },
        { url: 'https://x.test/missing', status: 404, links: [] },
        { url: 'https://x.test/ok', status: 200, metaRobots: '', links: [] },
      ],
    }),
  );

  try {
    const out = execFileSync(process.execPath, ['scripts/internal-links.mjs', file], {
      encoding: 'utf8',
    });
    assert.match(out, /Broken internal links: 1/);
    assert.match(out, /Links to error pages/);
  } finally {
    fs.rmSync(file, { force: true });
  }
});
