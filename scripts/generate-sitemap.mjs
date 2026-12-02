// Republishes the @astrojs/sitemap output (dist/sitemap-N.xml) as /sitemap.xml,
// the URL declared in robots.txt and submitted to Search Console.
// Single source of truth: the two sitemaps can no longer drift apart.
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');
const siteUrl = 'https://realwheelpicker.com';

if (!fs.existsSync(distDir)) {
  console.error("dist/ folder not found. Run 'npm run build' first.");
  process.exit(1);
}

const parts = fs.readdirSync(distDir).filter((f) => /^sitemap-\d+\.xml$/.test(f)).sort();
if (parts.length === 0) {
  console.error('No sitemap-N.xml found: @astrojs/sitemap did not run.');
  process.exit(1);
}

const locs = new Set();
for (const file of parts) {
  const xml = fs.readFileSync(path.join(distDir, file), 'utf8');
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) locs.add(m[1].trim());
}

// Only pages that are their own canonical are listed: no redirect stubs
// (Astro.redirect in static mode = meta-refresh page), no page canonicalised to
// another URL, no page marked noindex.
function shouldList(urlPath) {
  const self = urlPath.replace(/\/$/, '') || '/';
  const rel = self.replace(/^\//, '');
  const candidates = rel === '' ? ['index.html'] : [`${rel}.html`, path.join(rel, 'index.html')];
  for (const candidate of candidates) {
    const file = path.join(distDir, candidate);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    if (/http-equiv=["']?refresh/i.test(html.slice(0, 3000))) return false;
    // A page that asks not to be indexed has no place in the sitemap (it was
    // reported by Search Console as "excluded by noindex", e.g. /gallery).
    const robots = html.match(/<meta name="robots" content="([^"]+)"/i);
    if (robots && /noindex/i.test(robots[1])) return false;
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
    if (canonical) {
      const target = new URL(canonical[1], siteUrl).pathname.replace(/\/$/, '') || '/';
      if (target !== self) return false;
    }
    return true;
  }
  return true;
}

const urls = [...locs]
  .map((u) => new URL(u).pathname)
  .filter((p) => shouldList(p))
  .map((p) => (p === '/' ? `${siteUrl}/` : `${siteUrl}${p.replace(/\/$/, '')}`))
  .sort();

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${urls.length} URLs (from ${parts.join(', ')})`);

// page-hashes.json: one fingerprint per listed page, taken from what a reader
// sees (title, description, text), not from script or style file names, which
// change at every build. scripts/indexnow.mjs compares two of these files to
// tell search engines which pages really changed. `commit` lets it know when
// the deployment it is waiting for is live.
function fingerprint(urlPath) {
  const rel = urlPath.replace(/^\//, '').replace(/\/$/, '');
  const candidates = rel === '' ? ['index.html'] : [`${rel}.html`, path.join(rel, 'index.html')];
  for (const candidate of candidates) {
    const file = path.join(distDir, candidate);
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    const head = (html.match(/<title>[\s\S]*?<\/title>/i) || [''])[0] + (html.match(/<meta name="description"[^>]*>/i) || [''])[0];
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ');
    return crypto.createHash('sha256').update(head + text).digest('hex').slice(0, 16);
  }
  return null;
}
const pages = {};
for (const u of urls) {
  const h = fingerprint(new URL(u).pathname);
  if (h) pages[u] = h;
}
fs.writeFileSync(
  path.join(distDir, 'page-hashes.json'),
  JSON.stringify({ commit: process.env.CF_PAGES_COMMIT_SHA || null, pages }),
);
console.log(`page-hashes.json: ${Object.keys(pages).length} pages`);
