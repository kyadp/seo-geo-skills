// Shared HTML fetching and parsing for the audit scripts.
// Regex parsing, not a browser. Good for audits, blind to shadow DOM and
// anything a script injects after load. Say so when reporting.

const UA = 'seo-geo-skills/0.1 (+https://github.com/kyadp/seo-geo-skills)';

const REDIRECT_CODES = new Set([301, 302, 303, 307, 308]);

export async function fetchPage(url, { timeout = 15000, headers = {} } = {}) {
  const started = Date.now();
  const hops = [];
  let current = url;

  try {
    // Follow redirects by hand so the chain is visible to the caller.
    for (let i = 0; i < 6; i++) {
      const res = await fetch(current, {
        redirect: 'manual',
        signal: AbortSignal.timeout(timeout),
        headers: {
          'user-agent': UA,
          accept: 'text/html,application/xhtml+xml',
          ...headers,
        },
      });

      if (REDIRECT_CODES.has(res.status)) {
        const location = res.headers.get('location');
        await res.arrayBuffer().catch(() => {});
        if (!location) {
          return failure('redirect without a Location header');
        }
        const next = new URL(location, current).toString();
        hops.push({ status: res.status, url: current, location: next });
        current = next;
        continue;
      }

      const buf = Buffer.from(await res.arrayBuffer());
      const contentType = res.headers.get('content-type') || '';
      return {
        ok: res.ok,
        status: res.status,
        finalUrl: current,
        contentType,
        bytes: buf.length,
        ms: Date.now() - started,
        body: decodeBody(buf, contentType),
        headers: Object.fromEntries(res.headers),
        hops,
        redirected: hops.length > 0,
      };
    }
    return failure('too many redirects');
  } catch (err) {
    return failure(err?.name === 'TimeoutError' ? 'timeout' : String(err?.message || err));
  }

  function failure(message) {
    return {
      ok: false,
      status: 0,
      finalUrl: current,
      contentType: '',
      bytes: 0,
      ms: Date.now() - started,
      body: '',
      headers: {},
      hops,
      redirected: hops.length > 0,
      error: message,
    };
  }
}

function decodeBody(buf, contentType) {
  let charset = /charset\s*=\s*"?([^";]+)"?/i.exec(contentType)?.[1]?.trim();
  if (!charset) {
    const head = buf.subarray(0, 4096).toString('latin1');
    charset = /<meta[^>]+charset\s*=\s*["']?([\w-]+)/i.exec(head)?.[1];
  }
  try {
    return new TextDecoder(charset || 'utf-8').decode(buf);
  } catch {
    return buf.toString('utf8');
  }
}

export function attr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, 'i');
  const m = tag.match(re);
  if (!m) return null;
  return decodeEntities(m[1] ?? m[2] ?? m[3] ?? '');
}

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  mdash: '\u2014', ndash: '\u2013', hellip: '\u2026',
  lsquo: '\u2018', rsquo: '\u2019', ldquo: '\u201c', rdquo: '\u201d',
  laquo: '\u00ab', raquo: '\u00bb', copy: '\u00a9', reg: '\u00ae',
  trade: '\u2122', euro: '\u20ac', pound: '\u00a3', yen: '\u00a5',
  times: '\u00d7', middot: '\u00b7', bull: '\u2022', deg: '\u00b0',
  plusmn: '\u00b1', frac12: '\u00bd', sect: '\u00a7', para: '\u00b6',
};

export function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => safeChar(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => safeChar(parseInt(d, 10)))
    .replace(/&([a-z][a-z0-9]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match)
    .replace(/&amp;/g, '&');
}

function safeChar(code) {
  try {
    return String.fromCodePoint(code);
  } catch {
    return '';
  }
}

export function textOf(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

export function parseHtml(html, baseUrl) {
  const jsonLd = [];
  for (const m of html.matchAll(
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )) {
    jsonLd.push(m[1].trim());
  }

  const titleM = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleM ? textOf(titleM[1]) : '';

  const meta = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const name = (attr(tag, 'name') || attr(tag, 'property') || '').toLowerCase();
    const content = attr(tag, 'content');
    if (name && content !== null && !(name in meta)) meta[name] = content;
  }

  const links = [];
  const alternates = [];
  let canonical = '';
  for (const tag of html.match(/<link\b[^>]*>/gi) || []) {
    const rel = (attr(tag, 'rel') || '').toLowerCase();
    const href = attr(tag, 'href');
    if (!href) continue;
    if (rel.split(/\s+/).includes('canonical') && !canonical) canonical = absoluteUrl(href, baseUrl);
    const hreflang = attr(tag, 'hreflang');
    if (hreflang && rel.split(/\s+/).includes('alternate')) {
      alternates.push({ hreflang, href: absoluteUrl(href, baseUrl) });
    }
  }

  const headings = { h1: [], h2: [], h3: [] };
  for (const m of html.matchAll(/<h([123])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const text = textOf(m[2]);
    if (text) headings[`h${m[1]}`].push(text);
  }

  const clean = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ');

  const anchors = [];
  for (const m of clean.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = attr(`<a ${m[1]}>`, 'href');
    if (!href) continue;
    const abs = absoluteUrl(href, baseUrl);
    if (!abs) continue;
    anchors.push({
      href: abs,
      text: textOf(m[2]).slice(0, 120),
      rel: attr(`<a ${m[1]}>`, 'rel') || '',
      internal: sameOrigin(abs, baseUrl),
    });
    if (anchors.length >= 5000) break;
  }

  let images = 0;
  let missingAlt = 0;
  let emptyAlt = 0;
  for (const tag of html.match(/<img\b[^>]*>/gi) || []) {
    images++;
    const alt = attr(tag, 'alt');
    if (alt === null) missingAlt++;
    else if (alt.trim() === '') emptyAlt++;
  }

  const text = textOf(clean);
  const words = text ? text.split(/\s+/).length : 0;
  const htmlLang = attr(html.match(/<html\b[^>]*>/i)?.[0] || '', 'lang') || '';

  return {
    title,
    titleLength: title.length,
    metaDescription: meta['description'] || '',
    metaRobots: meta['robots'] || meta['googlebot'] || '',
    canonical,
    lang: htmlLang,
    headings,
    jsonLd,
    jsonLdTypes: jsonLdTypes(jsonLd),
    alternates,
    images: { total: images, missingAlt, emptyAlt },
    links: anchors,
    linksInternal: anchors.filter((a) => a.internal).length,
    linksExternal: anchors.filter((a) => !a.internal).length,
    wordCount: words,
    textLength: text.length,
    hasViewport: Boolean(meta['viewport']),
    og: {
      title: meta['og:title'] || '',
      description: meta['og:description'] || '',
      image: meta['og:image'] || '',
    },
    twitterCard: meta['twitter:card'] || '',
  };
}

function jsonLdTypes(blocks) {
  const types = new Set();
  for (const block of blocks) {
    try {
      walk(JSON.parse(block));
    } catch {
      // Invalid JSON-LD is reported by validate-jsonld.mjs.
    }
  }
  return [...types];

  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node['@type']) {
      for (const t of [].concat(node['@type'])) types.add(String(t));
    }
    for (const value of Object.values(node)) walk(value);
  }
}

export function absoluteUrl(href, baseUrl) {
  try {
    const u = new URL(href, baseUrl);
    if (!/^https?:$/.test(u.protocol)) return null;
    u.hash = '';
    return u.toString();
  } catch {
    return null;
  }
}

export function normalizeUrl(url) {
  try {
    const u = new URL(url);
    u.hash = '';
    if (u.pathname !== '/') u.pathname = u.pathname.replace(/\/+$/, '');
    return u.toString();
  } catch {
    return null;
  }
}

export function sameOrigin(a, b) {
  try {
    return new URL(a).origin === new URL(b).origin;
  } catch {
    return false;
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
