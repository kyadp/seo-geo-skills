#!/usr/bin/env node
// Mirrors skills/ into plugin/skills/ for the Claude plugin directory.
// The directory rejects scripts, so the submitted plugin folder must contain
// only Markdown, JSON and images. Run with --check to detect drift.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'skills');
const dest = path.join(root, 'plugin', 'skills');
const check = process.argv.includes('--check');

function walk(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full, base) : [path.relative(base, full)];
  });
}

if (!check) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(src, dest, { recursive: true });
  console.log(`Copied ${walk(src).length} files to plugin/skills`);
  process.exit(0);
}

const srcFiles = walk(src).sort();
const destFiles = fs.existsSync(dest) ? walk(dest).sort() : [];
const missing = srcFiles.filter((file) => !destFiles.includes(file));
const extra = destFiles.filter((file) => !srcFiles.includes(file));
const changed = srcFiles.filter(
  (file) =>
    destFiles.includes(file) &&
    !fs.readFileSync(path.join(src, file)).equals(fs.readFileSync(path.join(dest, file))),
);

if (missing.length || extra.length || changed.length) {
  console.error(
    `plugin/skills is out of sync: ${missing.length} missing, ${extra.length} extra, ${changed.length} changed. Run node scripts/sync-plugin.mjs.`,
  );
  process.exit(1);
}

console.log('plugin/skills is in sync');
