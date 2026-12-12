// Cache busting: stamps every page's links to the shared CSS/JS with a short
// hash of the file's content (site.css?v=1a2b3c4d). Any change to the file
// changes the URL, so browsers can never pair new HTML with old CSS/JS.
// Runs as the Netlify build command on every deploy; run it locally too
// (`node scripts/version-assets.mjs`) so the committed pages stay in step.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const assets = ['/assets/css/site.css', '/assets/js/site.js'];

const versions = Object.fromEntries(assets.map((p) => [
  p,
  createHash('sha256').update(readFileSync(join(root, p))).digest('hex').slice(0, 8),
]));

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let changed = 0;
for (const file of readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const path = join(root, file);
  const before = readFileSync(path, 'utf8');
  let html = before;
  for (const [p, v] of Object.entries(versions)) {
    html = html.replace(new RegExp(`"${escape(p)}(\\?v=[^"]*)?"`, 'g'), `"${p}?v=${v}"`);
  }
  if (html !== before) { writeFileSync(path, html); changed++; }
}
console.log('Asset versions:', versions, `(${changed} page(s) updated)`);
