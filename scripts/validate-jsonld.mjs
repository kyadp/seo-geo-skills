#!/usr/bin/env node
// JSON-LD syntax and policy checks. Not the Rich Results Test: it checks the
// properties Google documents, then tells you what it cannot prove.
// Rich results depend on the page, not only the markup.

import fs from 'node:fs';
import path from 'node:path';
import { fetchPage, parseHtml } from './lib/parse.mjs';

const args = process.argv.slice(2);
const target = args[0];
if (!target || /^(-h|--help)$/.test(target)) {
  console.log('Usage: node scripts/validate-jsonld.mjs <url|file.html> [--json] [--out file]');
  process.exit(target ? 0 : 2);
}

const jsonOut = args.includes('--json');
const outIndex = args.indexOf('--out');
const outPath = outIndex >= 0 ? args[outIndex + 1] : null;
if (outIndex >= 0 && (!outPath || outPath.startsWith('--'))) {
  console.error('--out needs a file path');
  process.exit(2);
}
let html;
let source;

if (/^https?:\/\//i.test(target)) {
  const res = await fetchPage(target);
  if (!res.ok && !res.body) {
    console.error(`Fetch failed: ${res.error || res.status}`);
    process.exit(1);
  }
  html = res.body;
  source = res.finalUrl;
} else {
  html = fs.readFileSync(target, 'utf8');
  source = target;
}

const blocks = parseHtml(html, source).jsonLd;
const findings = [];
const add = (level, node, message) => findings.push({ level, node, message });

const REQUIRED = {
  Article: ['headline', 'image', 'datePublished', 'author'],
  NewsArticle: ['headline', 'image', 'datePublished', 'author'],
  BlogPosting: ['headline', 'image', 'datePublished', 'author'],
  Product: ['name'],
  FAQPage: ['mainEntity'],
  BreadcrumbList: ['itemListElement'],
  LocalBusiness: ['name', 'address'],
  Organization: ['name', 'url'],
  WebSite: ['name', 'url'],
  Event: ['name', 'startDate', 'location'],
  Recipe: ['name', 'image', 'recipeIngredient', 'recipeInstructions'],
  VideoObject: ['name', 'thumbnailUrl', 'uploadDate'],
  Person: ['name'],
  Service: ['name'],
  ItemList: ['itemListElement'],
};

const BUSINESS_TYPES = new Set([
  'LocalBusiness', 'Dentist', 'Restaurant', 'Store', 'ProfessionalService',
  'HomeAndConstructionBusiness', 'MedicalBusiness', 'LegalService',
  'RealEstateAgent', 'AutomotiveBusiness', 'HealthAndBeautyBusiness',
  'LodgingBusiness', 'FoodEstablishment', 'FinancialService', 'TravelAgency',
]);

let nodeCount = 0;
let parsedAny = false;

blocks.forEach((raw, blockIndex) => {
  let data;
  try {
    data = JSON.parse(raw);
    parsedAny = true;
  } catch (err) {
    add('error', `block ${blockIndex + 1}`, `Invalid JSON: ${err.message}`);
    return;
  }

  for (const node of flatten(data)) {
    nodeCount++;
    const type = [].concat(node['@type'] || [])[0];
    const label = type ? String(type) : `node ${nodeCount}`;

    if (!node['@context'] && !data['@context']) add('error', label, 'Missing @context (https://schema.org)');
    if (!node['@type']) {
      if (!node['@graph']) add('error', label, 'Missing @type');
      continue;
    }

    for (const prop of REQUIRED[type] || []) {
      if (node[prop] === undefined || node[prop] === null || node[prop] === '') {
        add('error', label, `Missing required property: ${prop}`);
      }
    }

    if (type === 'Product') {
      if (!node.offers && !node.review && !node.aggregateRating) {
        add('error', label, 'Product needs at least one of offers, review or aggregateRating');
      }
      if (!node.image) {
        add('warn', label, 'image is recommended for product snippets and required for merchant listings');
      }
      if (node.offers && typeof node.offers === 'object') {
        for (const offer of [].concat(node.offers)) {
          const specs = [].concat(offer.priceSpecification || []);
          const hasCurrency =
            offer.priceCurrency !== undefined || specs.some((spec) => spec.priceCurrency !== undefined);

          if ([].concat(offer['@type'] || []).includes('AggregateOffer')) {
            if (offer.lowPrice === undefined) add('error', label, 'AggregateOffer is missing lowPrice');
            if (!hasCurrency) add('error', label, 'AggregateOffer is missing priceCurrency');
            continue;
          }

          const hasPrice = offer.price !== undefined || specs.some((spec) => spec.price !== undefined);
          if (!hasPrice) add('error', label, 'Offer is missing price or priceSpecification.price');
          if (!hasCurrency) {
            add('warn', label, 'priceCurrency is recommended for snippets and required for merchant listings');
          }
        }
      }
      if (node.aggregateRating && !node.review) {
        add('warn', label, 'aggregateRating without a visible review may be ignored');
      }
    }

    if (BUSINESS_TYPES.has(type) && node.aggregateRating) {
      add('warn', label, 'Self-serving reviews on LocalBusiness are not shown as rich results');
    }

    if (type === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
      node.itemListElement.forEach((item, i) => {
        const gap = [];
        if (item.position === undefined) gap.push('position');
        if (!item.name) gap.push('name');
        if (!item.item && i < node.itemListElement.length - 1) gap.push('item');
        if (gap.length) add('warn', label, `itemListElement[${i}] missing ${gap.join(', ')}`);
      });
    }

    if (type === 'FAQPage' && Array.isArray(node.mainEntity)) {
      node.mainEntity.forEach((q, i) => {
        if (!q.name) add('error', label, `mainEntity[${i}] has no question name`);
        if (!q.acceptedAnswer?.text) add('error', label, `mainEntity[${i}] has no acceptedAnswer.text`);
      });
      add('info', label, 'FAQ rich results were retired for all sites on May 7, 2026; the markup is still valid schema');
    }

    if (type === 'HowTo') {
      add('info', label, 'HowTo rich results were retired in September 2023; the markup is still valid schema');
    }

    if (type === 'Review' && !node.itemReviewed) add('error', label, 'Review has no itemReviewed');

    for (const prop of ['datePublished', 'dateModified', 'uploadDate', 'startDate', 'endDate']) {
      if (node[prop] && Number.isNaN(Date.parse(node[prop]))) {
        add('warn', label, `${prop} is not a parseable date: ${node[prop]}`);
      }
    }

    for (const prop of ['url', 'image', 'logo', 'sameAs']) {
      for (const value of [].concat(node[prop] || [])) {
        if (typeof value === 'string' && value && !/^https?:\/\//i.test(value)) {
          add('warn', label, `${prop} should be an absolute URL: ${value}`);
        }
      }
    }
  }
});

function flatten(data) {
  const out = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    out.push(node);
    if (node['@graph']) [].concat(node['@graph']).forEach(walk);
  };
  walk(data);
  return out;
}

const counts = findings.reduce((acc, f) => ({ ...acc, [f.level]: (acc[f.level] || 0) + 1 }), {});
const result = { source, blocks: blocks.length, nodes: nodeCount, findings, counts };
const payload = JSON.stringify(result, null, 2);

if (outPath) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${payload}\n`);
  console.log(`Wrote ${outPath}`);
}

if (jsonOut) {
  if (!outPath) console.log(payload);
} else {
  console.log(`# JSON-LD check\n`);
  console.log(`Source: ${source}`);
  console.log(`Blocks: ${blocks.length} | Nodes: ${nodeCount}`);
  console.log(`Findings: ${counts.error || 0} errors, ${counts.warn || 0} warnings, ${counts.info || 0} notes\n`);
  if (!blocks.length) console.log('No JSON-LD found on the page.');
  for (const f of findings) console.log(`- ${f.level.toUpperCase()} ${f.node}: ${f.message}`);
  if (blocks.length) {
    console.log('\nNot checked here: whether the markup matches visible content, whether Google shows a rich result, and whether the entity graph is coherent. Use the Rich Results Test and inspect the page.');
  }
}

if (!blocks.length) process.exit(0);
if (!parsedAny || (counts.error || 0) > 0) process.exit(1);
