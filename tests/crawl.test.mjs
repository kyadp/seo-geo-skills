import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const repo = path.resolve('.');
const crawl = path.join(repo, 'scripts', 'crawl.mjs');

async function listen(handler) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, port: server.address().port };
}

async function close(server) {
  await new Promise((resolve) => server.close(resolve));
}

function noRobots(res) {
  res.writeHead(404);
  res.end();
}

test('crawls the final host after a cross-origin redirect', async () => {
  const target = await listen((req, res) => {
    if (req.url === '/robots.txt') return noRobots(res);
    res.writeHead(200, { 'content-type': 'text/html' });
    if (req.url === '/') {
      res.end('<title>Home</title><a href="/about">About</a><a href="/home">Home</a>');
    } else {
      res.end(`<title>${req.url}</title>`);
    }
  });

  const seed = await listen((req, res) => {
    if (req.url === '/robots.txt') return noRobots(res);
    res.writeHead(302, { location: `http://127.0.0.1:${target.port}/` });
    res.end();
  });

  const out = path.join(os.tmpdir(), `crawl-cross-${process.pid}.json`);
  try {
    await execFileAsync(
      process.execPath,
      [crawl, `http://127.0.0.1:${seed.port}/`, '--max', '5', '--out', out],
      { cwd: repo, encoding: 'utf8' },
    );
    const report = JSON.parse(fs.readFileSync(out, 'utf8'));
    const urls = report.pages.map((page) => page.url);
    assert.ok(urls.some((url) => url.endsWith('/about')), urls.join(', '));
    assert.ok(report.summary.crawled >= 2);
    assert.ok(report.pages.some((page) => page.redirected));
  } finally {
    fs.rmSync(out, { force: true });
    await close(seed.server);
    await close(target.server);
  }
});

test('default output path uses the hostname, not host:port', async () => {
  const site = await listen((req, res) => {
    if (req.url === '/robots.txt') return noRobots(res);
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<title>Only page</title>');
  });

  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'crawl-out-'));
  try {
    await execFileAsync(
      process.execPath,
      [crawl, `http://127.0.0.1:${site.port}/`, '--max', '1'],
      { cwd, encoding: 'utf8' },
    );
    const files = fs.readdirSync(path.join(cwd, 'seo', 'crawl'));
    assert.equal(files.length, 1);
    assert.match(files[0], /^127\.0\.0\.1-\d{4}-\d{2}-\d{2}\.json$/);
    assert.ok(!files[0].includes(':'));
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
    await close(site.server);
  }
});
