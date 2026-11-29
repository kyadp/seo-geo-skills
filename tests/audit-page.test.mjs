import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

test('audit-page flags an X-Robots-Tag noindex header', async () => {
  const body = `<html lang="en"><head>
<title>A page title long enough to pass</title>
<meta name="description" content="${'A useful description. '.repeat(5)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="/">
</head><body><h1>Heading</h1><h2>Sub</h2><p>${'word '.repeat(300)}</p></body></html>`;

  const server = http.createServer((req, res) => {
    res.writeHead(200, {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': 'noindex, follow',
    });
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const { stdout } = await execFileAsync(
      process.execPath,
      ['scripts/audit-page.mjs', `http://127.0.0.1:${port}/`, '--json'],
      { encoding: 'utf8' },
    );
    const result = JSON.parse(stdout);
    assert.ok(result.findings.some((f) => f.id === 'noindex'), 'expected a noindex finding');
  } finally {
    server.close();
  }
});
