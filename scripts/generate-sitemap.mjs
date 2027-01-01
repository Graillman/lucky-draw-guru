// Postbuild: publishes /sitemap.xml, the sitemap declared in robots.txt and
// submitted to Search Console, from the pages @astrojs/sitemap found (dist/sitemap-N.xml).
//
// - Only the pages Google may list (src/data/googlePages.json): no redirect stub, no
//   page canonicalised to another URL, no noindex page. Each built page is read, so the
//   sitemap always agrees with the pages themselves. The build stops when an address of
//   that list is not such a page (mistyped, renamed, redirected, noindex), and when the
//   site has more or fewer pages than the number locked there ("total").
// - hreflang alternates (xhtml:link) copied from each page's <link rel="alternate">,
//   with a warning in the build log when a cluster is not reciprocal.
// - lastmod: the date the page's visible content last changed. The live site's
//   page-hashes.json (previous deployment) gives each page's fingerprint and date:
//   same fingerprint, same date; new or changed page, today's date. When that file
//   cannot be read, lastmod is left out rather than guessed.
// - Then sitemap-index.xml points to /sitemap.xml and the integration's own
//   sitemap-N.xml files are removed, so no second, unfiltered sitemap is served.
// - While googlePages.json has a "recheck" date: also /sitemap-recheck.xml, a temporary
//   sitemap of the pages kept out of Google, dated from the day they were taken out, so
//   that Google reads them again sooner and sees it. Sent by hand in Search Console,
//   named neither in robots.txt nor in sitemap-index.xml.
//
// Also writes page-hashes.json, read by scripts/indexnow.mjs (`pages`: also the pages
// kept out of Google alone, for Bing and the others) and by the next build (`lastmod`).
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

const normalize = (p) => p.replace(/\/+$/, '') || '/';
const toUrl = (p) => (p === '/' ? `${siteUrl}/` : `${siteUrl}${p}`);

/** HTML of the built page for a URL path, or null. */
function readPage(urlPath) {
  const rel = normalize(urlPath).replace(/^\//, '');
  const candidates = rel === '' ? ['index.html'] : [`${rel}.html`, path.join(rel, 'index.html')];
  for (const candidate of candidates) {
    const file = path.join(distDir, candidate);
    if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  }
  return null;
}

const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i')) || [])[1];
const decode = (s) => s.replace(/&amp;/g, '&');

// Only pages that are their own canonical are listed: no redirect stubs
// (meta-refresh page), no page canonicalised to another URL, no page marked noindex.
function shouldList(urlPath, html) {
  if (html === null) return true;
  if (/http-equiv=["']?refresh/i.test(html.slice(0, 3000))) return false;
  const robots = html.match(/<meta name="robots" content="([^"]+)"/i);
  if (robots && /noindex/i.test(robots[1])) return false;
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  if (canonical) {
    const target = normalize(new URL(decode(canonical[1]), siteUrl).pathname);
    if (target !== normalize(urlPath)) return false;
  }
  return true;
}

/** Kept out of Google alone: online, and listed by the other search engines. */
const hiddenFromGoogle = (html) => /<meta name="googlebot" content="[^"]*noindex/i.test(html || '');

/** hreflang alternates declared in the page's head: [{ hreflang, href }]. */
function alternates(html) {
  const head = html.split(/<\/head>/i)[0];
  const out = [];
  for (const [tag] of head.matchAll(/<link\b[^>]*>/gi)) {
    if (!/\srel="alternate"/i.test(tag)) continue;
    const hreflang = attr(tag, 'hreflang');
    const href = attr(tag, 'href');
    if (hreflang && href) out.push({ hreflang, href: decode(href) });
  }
  return out;
}

// page-hashes.json: one fingerprint per listed page, taken from what a reader
// sees (title, description, text), not from script or style file names, which
// change at every build. scripts/indexnow.mjs compares two of these files to
// tell search engines which pages really changed. `commit` lets it know when
// the deployment it is waiting for is live.
function fingerprint(html) {
  const head = (html.match(/<title>[\s\S]*?<\/title>/i) || [''])[0] + (html.match(/<meta name="description"[^>]*>/i) || [''])[0];
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
  return crypto.createHash('sha256').update(head + text).digest('hex').slice(0, 16);
}

/** The manifest of the deployment that is live now (null when unreadable). */
async function previousManifest() {
  if (process.env.SITEMAP_LASTMOD === 'off') return null;
  try {
    const res = await fetch(`${siteUrl}/page-hashes.json?t=${Date.now()}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      // 404: the site has never published the file; any other status: unknown state.
      return res.status === 404 ? { pages: {} } : null;
    }
    const json = await res.json();
    return json && typeof json.pages === 'object' ? json : null;
  } catch (e) {
    console.warn(`sitemap: previous page-hashes.json unreadable (${e.message}): no lastmod this time.`);
    return null;
  }
}

const pages = [];
const elsewhere = {}; // the pages kept out of Google alone: their fingerprints, for IndexNow
for (const loc of locs) {
  const urlPath = normalize(new URL(loc).pathname);
  const html = readPage(urlPath);
  if (!shouldList(urlPath, html)) continue;
  const url = toUrl(urlPath);
  if (hiddenFromGoogle(html)) {
    elsewhere[url] = fingerprint(html);
    continue;
  }
  pages.push({
    url,
    hash: html ? fingerprint(html) : null,
    alts: html ? alternates(html) : [],
  });
}
pages.sort((a, b) => a.url.localeCompare(b.url));
const listed = new Map(pages.map((p) => [p.url, p]));

// The list and the pages agree, in both directions.
const { pages: googlePages, recheck, total } = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'googlePages.json'), 'utf8'));
const wanted = new Set(Object.values(googlePages).flat().map(toUrl));
const missing = [...wanted].filter((u) => !listed.has(u));
const extra = [...listed.keys()].filter((u) => !wanted.has(u));
if (missing.length || extra.length) {
  if (missing.length) console.error(`googlePages.json names ${missing.length} address(es) Google cannot list: ${missing.join(', ')}`);
  if (extra.length) console.error(`${extra.length} page(s) open to Google but not in googlePages.json: ${extra.join(', ')}`);
  process.exit(1);
}

// hreflang: keep real clusters (at least one other URL), check that they are reciprocal.
let warnings = 0;
for (const p of pages) {
  const others = p.alts.filter((a) => a.href !== p.url && a.hreflang !== 'x-default');
  if (others.length === 0) {
    p.alts = [];
    continue;
  }
  if (!p.alts.some((a) => a.href === p.url)) {
    console.warn(`hreflang: ${p.url} does not name itself among its alternates`);
    warnings++;
  }
  for (const a of p.alts) {
    if (a.href === p.url) continue;
    const other = listed.get(a.href);
    if (!other) {
      console.warn(`hreflang: ${p.url} -> ${a.href} (${a.hreflang}) is not an indexable page of the sitemap`);
      warnings++;
    } else if (!other.alts.some((b) => b.href === p.url)) {
      console.warn(`hreflang: ${a.href} does not point back to ${p.url}`);
      warnings++;
    }
  }
}

// lastmod
const today = new Date().toISOString().slice(0, 10);
const previous = await previousManifest();

// The number of pages is locked (googlePages.json, "total"): better pages, not more of them.
const online = new Set([...listed.keys(), ...Object.keys(elsewhere)]);
if (online.size !== total) {
  const before = Object.keys(previous?.pages ?? {});
  const added = before.length ? [...online].filter((u) => !before.includes(u)) : [];
  const gone = before.filter((u) => !online.has(u));
  console.error(`The site would have ${online.size} pages; googlePages.json locks it at ${total}. No page is added or removed without the owner's written agreement.`);
  if (added.length) console.error(`Added: ${added.join(', ')}`);
  if (gone.length) console.error(`Gone: ${gone.join(', ')}`);
  process.exit(1);
}
const lastmod = {};
if (previous) {
  const prevDates = previous.lastmod && typeof previous.lastmod === 'object' ? previous.lastmod : {};
  for (const p of pages) {
    if (!p.hash) continue;
    const unchanged = previous.pages[p.url] === p.hash && /^\d{4}-\d{2}-\d{2}$/.test(prevDates[p.url] || '');
    lastmod[p.url] = unchanged ? prevDates[p.url] : today;
  }
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const hasAlternates = pages.some((p) => p.alts.length > 0);
const entries = pages.map((p) => {
  const lines = [`    <loc>${esc(p.url)}</loc>`];
  if (lastmod[p.url]) lines.push(`    <lastmod>${lastmod[p.url]}</lastmod>`);
  for (const a of p.alts) {
    lines.push(`    <xhtml:link rel="alternate" hreflang="${esc(a.hreflang)}" href="${esc(a.href)}"/>`);
  }
  return `  <url>\n${lines.join('\n')}\n  </url>`;
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${hasAlternates ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}>
${entries.join('\n')}
</urlset>
`;

fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml);

// One sitemap only: the index Astro wrote now points to /sitemap.xml, and the
// unfiltered sitemap-N.xml files go.
fs.writeFileSync(
  path.join(distDir, 'sitemap-index.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${siteUrl}/sitemap.xml</loc></sitemap>
</sitemapindex>
`,
);
for (const file of parts) fs.unlinkSync(path.join(distDir, file));

// The temporary sitemap of the pages taken out of Google.
if (recheck !== undefined) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(recheck) || Number.isNaN(Date.parse(recheck))) {
    console.error(`googlePages.json: "recheck" is "${recheck}", a date such as 2026-12-26 is expected`);
    process.exit(1);
  }
  const out = Object.keys(elsewhere).sort((a, b) => a.localeCompare(b));
  fs.writeFileSync(
    path.join(distDir, 'sitemap-recheck.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${out.map((u) => `  <url>\n    <loc>${esc(u)}</loc>\n    <lastmod>${recheck}</lastmod>\n  </url>`).join('\n')}
</urlset>
`,
  );
  console.log(`sitemap-recheck.xml: ${out.length} pages for Google to read again, dated ${recheck}`);
}

const dated = Object.keys(lastmod).length;
const changedToday = Object.values(lastmod).filter((d) => d === today).length;
console.log(
  `sitemap.xml: ${pages.length} URLs (from ${parts.join(', ')}), ${Object.keys(elsewhere).length} pages kept out of Google alone, ` +
    `${pages.filter((p) => p.alts.length).length} with hreflang alternates, ` +
    (dated ? `lastmod on ${dated} (${changedToday} changed today)` : 'no lastmod') +
    (warnings ? `, ${warnings} hreflang warning(s)` : ''),
);

const manifest = { commit: process.env.CF_PAGES_COMMIT_SHA || null, pages: {} };
for (const p of pages) if (p.hash) manifest.pages[p.url] = p.hash;
Object.assign(manifest.pages, elsewhere);
if (dated) manifest.lastmod = lastmod;
fs.writeFileSync(path.join(distDir, 'page-hashes.json'), JSON.stringify(manifest));
console.log(`page-hashes.json: ${Object.keys(manifest.pages).length} pages`);
