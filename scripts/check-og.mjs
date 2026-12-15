// Proof of the link previews (Discord, X, WhatsApp, iMessage, Slack…) on every page.
//
//   node scripts/check-og.mjs <base url>
//   e.g. node scripts/check-og.mjs http://127.0.0.1:8824
//
// For each page of the site (the workshop's /__list, or the live sitemap pages):
//  - og:image is an absolute https://realwheelpicker.com/ address of a file that exists in public/;
//  - a picture drawn by scripts/og-images.mjs (public/og/p/) is a 1200 x 630 JPEG of 150 KB at most,
//    declares its width, height and type, and is the one src/data/ogImages.json gives this page;
//  - og:image:alt, og:title, og:description are not empty; og:url is the canonical address;
//  - twitter:card is summary_large_image and twitter:image is og:image.
// Then: how many pages show their own wheel, a picture of their own (Secret Santa) or the default one.
import fs from 'node:fs';
import path from 'node:path';

const base = process.argv[2];
if (!base) { console.error('usage: node scripts/check-og.mjs <base url>'); process.exit(2); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src/data/ogImages.json'), 'utf8'));
const SITE = 'https://realwheelpicker.com';
const skip = /^\/(embed|verification|404|w\/|v\/)/;

let routes;
try { routes = (await (await fetch(base + '/__list')).json()).routes; } catch { routes = Object.keys(manifest); }
routes = routes.filter((r) => !skip.test(r));

/** Width and height of a JPEG, from its first start-of-frame marker. */
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xc3) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
const metaOf = (html, attr, name) => {
  const re = new RegExp(`<meta[^>]+${attr}="${name.replace(/:/g, '\\:')}"[^>]*>`, 'i');
  const tag = html.match(re)?.[0];
  return tag ? (tag.match(/content="([^"]*)"/i)?.[1] ?? '') : null;
};
const unesc = (s) => (s ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

let fails = 0;
const bad = (r, m) => { fails++; console.log(`  FAIL ${r}: ${m}`); };
const count = { drawn: 0, own: 0, default: 0 };
let i = 0;
async function one(r) {
  const res = await fetch(base + r);
  if (!res.ok) return bad(r, `HTTP ${res.status}`);
  const html = await res.text();
  if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) return;
  // an old address redirected (public/_redirects) is not a page
  if (/<!-- redirect to /.test(html)) return;
  const img = unesc(metaOf(html, 'property', 'og:image'));
  const canonical = unesc(html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1] ?? '');
  if (!img) return bad(r, 'no og:image');
  if (!img.startsWith(SITE + '/')) bad(r, `og:image is not absolute on the site: ${img}`);
  const file = path.join(root, 'public', decodeURIComponent(new URL(img).pathname));
  if (!fs.existsSync(file)) bad(r, `the picture is not in public/: ${img}`);
  for (const [attr, name] of [['property', 'og:image:alt'], ['property', 'og:title'], ['property', 'og:description']]) {
    if (!unesc(metaOf(html, attr, name))?.trim()) bad(r, `${name} is empty`);
  }
  const ogUrl = unesc(metaOf(html, 'property', 'og:url'));
  if (canonical && ogUrl !== canonical) bad(r, `og:url ${ogUrl} is not the canonical ${canonical}`);
  if (metaOf(html, 'name', 'twitter:card') !== 'summary_large_image') bad(r, 'twitter:card is not summary_large_image');
  if (unesc(metaOf(html, 'name', 'twitter:image')) !== img) bad(r, 'twitter:image is not og:image');
  const rel = new URL(img).pathname;
  if (rel.startsWith('/og/p/')) {
    count.drawn++;
    const key = new URL(canonical || SITE + r).pathname;
    if (`/og/${manifest[key]}` !== rel) bad(r, `the picture is not the manifest's (${manifest[key]})`);
    if (fs.existsSync(file)) {
      const buf = fs.readFileSync(file);
      const s = jpegSize(buf);
      if (!s || s.w !== 1200 || s.h !== 630) bad(r, `the picture is ${s ? `${s.w} x ${s.h}` : 'not a JPEG'}`);
      if (buf.length > 150 * 1024) bad(r, `the picture weighs ${Math.round(buf.length / 1024)} KB`);
    }
    if (metaOf(html, 'property', 'og:image:width') !== '1200' || metaOf(html, 'property', 'og:image:height') !== '630') bad(r, 'width or height not declared');
    if (metaOf(html, 'property', 'og:image:type') !== 'image/jpeg') bad(r, 'og:image:type is not image/jpeg');
  } else if (rel === '/og-default.png') count.default++;
  else count.own++;
}
await Promise.all(Array.from({ length: 4 }, async () => { while (i < routes.length) { const r = routes[i++]; try { await one(r); } catch (e) { bad(r, String(e.message)); } } }));
const files = fs.readdirSync(path.join(root, 'public/og/p'));
const used = new Set(Object.values(manifest).map((f) => f.replace(/^p\//, '')));
const stray = files.filter((f) => !used.has(f));
if (stray.length) { fails++; console.log(`  FAIL pictures no page uses: ${stray.join(', ')}`); }
const total = files.reduce((n, f) => n + fs.statSync(path.join(root, 'public/og/p', f)).size, 0);
console.log(`${routes.length} pages: ${count.drawn} show their own wheel, ${count.own} a picture of their own, ${count.default} the default picture; ${files.length} pictures, ${(total / 1048576).toFixed(1)} MB`);
console.log(fails ? `${fails} failed` : 'All checks passed.');
process.exit(fails ? 1 : 0);
