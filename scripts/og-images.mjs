// The link preview of every tool page (Discord, X, WhatsApp, iMessage, Slack, Telegram, LinkedIn…):
// a 1200 x 630 picture with the page's own wheel at rest, as the page draws it, its title in the
// site's painted letters and the site's name. Every word on it comes from the page itself.
//
//   node scripts/og-images.mjs <base url> [--routes=/a,/b] [--conc=2]
//   e.g. node scripts/og-images.mjs http://127.0.0.1:8824
//
// Writes public/og/p/<slug>-<hash>.jpg (the hash changes with the picture, so chats that keep an old
// preview fetch the new one) and src/data/ogImages.json (page → picture), which Layout.astro reads.
// Pages with their own picture (Secret Santa), without a wheel on the first screen, noindex pages,
// articles and embeds keep theirs. Needs Playwright and Chrome (PLAYWRIGHT=… if not installed).
// The percentage wheel (its page has a look of its own, data-look="sobre") gets a plain card in the
// device's sans, and shows its odds: the picture says at once what the wheel does.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT'); process.exit(2); }

const base = process.argv[2];
const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const conc = Number(arg('conc', '2'));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const outDir = path.join(root, 'public/og/p');
const manifestPath = path.join(root, 'src/data/ogImages.json');
fs.mkdirSync(outDir, { recursive: true });

const skip = /^\/(blog\/|embed|verification|404|w\/|v\/)/;
const routes = arg('routes', '') ? arg('routes', '').split(',') : (await (await fetch(base + '/__list')).json()).routes.filter((r) => !skip.test(r));

const SHOT = { width: 1470, height: 830 };
const W = 1200, H = 630;
const slugOf = (r) => (r === '/' ? 'home' : r.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase());

/** The card of the sober look (styles/weighted-looks.css). */
const SOBER_CSS = `
body { font-family: Inter, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif; background: #f4f4f7; }
.brand, .sub, .pill { font-family: inherit; }
.brand { color: #1d1d1f; letter-spacing: -0.01em; }
h1 { font-weight: 700; color: #1d1d1f; text-shadow: none; letter-spacing: -0.03em; line-height: 1.06; }
.sub { color: #5f5f68; }
.pill { background: #1d1d1f; font-weight: 600; letter-spacing: -0.01em; }
.pill b { color: #8db9e6; }
.wheel img { width: 560px; height: 560px; filter: none; }`;

const card = (o) => `<!doctype html><html lang="${o.lang}" dir="${o.dir}"><head><meta charset="utf-8"><style>
@font-face { font-family: "RWP Bitter"; src: url("${base}/fonts/bitter-latin.woff") format("woff"); font-weight: 100 900; }
@font-face { font-family: "RWP Bitter"; src: url("${base}/fonts/bitter-extra.woff") format("woff"); font-weight: 100 900; }
html, body { margin: 0; }
body { width: ${W}px; height: ${H}px; overflow: hidden; font-family: "RWP Bitter", "Noto Sans", "Noto Sans CJK JP", "Noto Sans Thai", "Noto Sans Devanagari", "Noto Sans Arabic", sans-serif;
  background:
    radial-gradient(900px 520px at ${o.dir === 'rtl' ? '18%' : '82%'} 50%, #ffffff 0%, rgb(255 255 255 / 0) 62%),
    radial-gradient(520px 360px at ${o.dir === 'rtl' ? '96%' : '4%'} 0%, rgb(244 183 47 / 0.30), rgb(244 183 47 / 0) 70%),
    radial-gradient(560px 380px at ${o.dir === 'rtl' ? '90%' : '10%'} 104%, rgb(124 92 255 / 0.16), rgb(124 92 255 / 0) 70%),
    #f6f3ec; }
.card { position: relative; width: ${W}px; height: ${H}px; display: flex; align-items: center; }
.text { box-sizing: border-box; width: 610px; padding-inline: 68px 10px; display: flex; flex-direction: column; gap: 24px; }
.brand { display: flex; align-items: center; gap: 12px; font: 600 24px/1 "RWP Bitter", sans-serif; color: #3a3644; letter-spacing: 0.01em; }
.brand img { width: 40px; height: 40px; border-radius: 10px; }
h1 { margin: 0; font-weight: 800; color: #1d1b22; text-shadow: 3px 3px 0 #f4b72f; line-height: 1.08; letter-spacing: -0.01em; font-size: 72px; overflow-wrap: anywhere; }
.sub { margin: -6px 0 0; font: 500 28px/1.3 "RWP Bitter", "Noto Sans", "Noto Sans CJK JP", "Noto Sans Thai", "Noto Sans Devanagari", "Noto Sans Arabic", sans-serif; color: #4a4655; }
.pill { align-self: flex-start; display: inline-flex; align-items: center; gap: 10px; padding: 12px 22px; border-radius: 999px; background: #1d1b22; color: #fff; font: 600 24px/1 "RWP Bitter", sans-serif; }
.pill b { color: #f4b72f; font-weight: 800; }
.wheel { flex: 1; display: flex; align-items: center; justify-content: center; }
.wheel img { width: 540px; height: 540px; object-fit: contain; filter: drop-shadow(0 18px 28px rgb(23 23 31 / 0.28)); }
${o.sober ? SOBER_CSS : ''}</style></head><body><div class="card">
  <div class="text">
    <div class="brand"><img src="${base}/icon-192.png" alt="">Real Wheel Picker</div>
    <h1 id="t">${o.title}</h1>
    ${o.sub ? `<p class="sub">${o.sub}</p>` : ''}
    <div class="pill"><b>▶</b> realwheelpicker.com</div>
  </div>
  <div class="wheel"><img src="${o.wheel}" alt=""></div>
</div></body></html>`;
// the title takes at most three lines: long ones get smaller letters (once the fonts are in)
const fit = () => { const t = document.getElementById('t'); let s = 72; t.style.fontSize = s + 'px';
  const lh = () => parseFloat(getComputedStyle(t).lineHeight);
  while (s > 34 && t.scrollHeight > lh() * 3 + 2) { s -= 2; t.style.fontSize = s + 'px'; } return s; };

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// legal and contact pages keep the site's default picture
const LEGAL = /privacy|terms|legal|mentions|cookie|contact|about|a-propos|impressum|datenschutz|politique|condition/i;
// the home page of each language (src/i18n/langs.ts): its wheel stands in on pages that have none
const HOMES = { en: '/', fr: '/tirage-au-sort', es: '/sorteo-online', pt: '/sorteio-online', de: '/zufallsgenerator', it: '/sorteggio-online' };
const homeOf = (lang) => HOMES[lang] || `/${lang}`;

/** In the page: its title's main words and their second line, if any. */
function titleOf() {
  const h1 = document.querySelector('h1');
  if (!h1) return { title: '', sub: '' };
  const main = h1.querySelector('.home-h1-main');
  let title, sub = '';
  if (main) title = main.textContent.replace(/\s+/g, ' ').trim();
  else { const c = h1.cloneNode(true); c.querySelectorAll('span.block, [class*="text-sm"], [class*="muted"], .home-free, small, .sr-only').forEach((x) => x.remove()); title = c.textContent.replace(/\s+/g, ' ').trim(); }
  const c = h1.cloneNode(true); c.querySelectorAll('.home-h1-main, .home-free, .sr-only').forEach((x) => x.remove());
  const small = main ? c : c.querySelector('span.block, [class*="text-sm"], [class*="muted"]');
  sub = small ? small.textContent.replace(/\s+/g, ' ').trim() : '';
  if (sub.length < 8 || sub.length > 90) sub = '';
  return { title, sub };
}

/** In the page: the wheel on the first screen, everything else made invisible, and where it stands. */
function isolateWheel() {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 120 && r.height > 120 && r.top < innerHeight && r.bottom > 0; };
  const el = [...document.querySelectorAll('.wheel-root, .cf-mat, .stb-table, .pd-stage, .fw-stage')].find(vis);
  if (!el) return null;
  document.querySelectorAll('.wheel-invite').forEach((e) => e.style.setProperty('visibility', 'hidden', 'important'));
  // the keyboard shortcut under the hub's word means nothing on a picture
  document.querySelectorAll('.spin-sub').forEach((e) => e.style.setProperty('display', 'none', 'important'));
  const keep = new Set(); for (let n = el; n; n = n.parentElement) keep.add(n);
  document.body.querySelectorAll('*').forEach((e) => { if (!keep.has(e) && !el.contains(e)) e.style.setProperty('visibility', 'hidden', 'important'); });
  for (let n = el.parentElement; n; n = n.parentElement) n.style.setProperty('background', 'transparent', 'important');
  document.documentElement.style.setProperty('background', 'transparent', 'important');
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

async function open(ctx, route) {
  const p = await ctx.newPage();
  await p.goto(base + route, { waitUntil: 'load', timeout: 45000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  return p;
}
async function shoot(p) {
  const box = await p.evaluate(isolateWheel);
  if (!box) return null;
  const side = Math.round(Math.max(box.w, box.h) * 1.12);
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  return p.screenshot({ clip: { x: Math.max(0, Math.round(cx - side / 2)), y: Math.max(0, Math.round(cy - side / 2)), width: side, height: side }, omitBackground: true });
}
const homeWheels = new Map();
async function homeWheel(lang, ctx) {
  if (!homeWheels.has(lang)) homeWheels.set(lang, (async () => { const p = await open(ctx, homeOf(lang)); try { return await shoot(p); } finally { await p.close(); } })());
  return homeWheels.get(lang);
}

async function draw(route, o, wheelPng, ctx) {
  const c = await ctx.newPage();
  await c.setViewportSize({ width: W, height: H });
  // the card is written on the site's own address, so that its fonts load (no cross-origin font)
  await c.goto(base + '/robots.txt', { waitUntil: 'load' });
  await c.setContent(card({ lang: o.lang, dir: o.dir, title: esc(o.title), sub: esc(o.sub || ''), sober: o.sober, wheel: 'data:image/png;base64,' + wheelPng.toString('base64') }), { waitUntil: 'load' });
  await c.evaluate(() => document.fonts.ready);
  await c.evaluate(fit);
  await c.waitForTimeout(100);
  const jpg = await c.screenshot({ type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: W, height: H } });
  await c.close();
  const slug = slugOf(route);
  const hash = crypto.createHash('sha1').update(jpg).digest('hex').slice(0, 8);
  for (const f of fs.readdirSync(outDir)) if (f.startsWith(slug + '-') && /^[0-9a-f]{8}\.jpg$/.test(f.slice(slug.length + 1))) fs.unlinkSync(path.join(outDir, f));
  fs.writeFileSync(path.join(outDir, `${slug}-${hash}.jpg`), jpg);
  manifest[route] = `p/${slug}-${hash}.jpg`;
  done.push(`${route} ${Math.round(jpg.length / 1024)} KB`);
}

const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const manifest = {};
const done = [], skipped = [];
let i = 0;
async function one(route) {
  const ctx = await b.newContext({ viewport: SHOT, deviceScaleFactor: 1, reducedMotion: 'reduce', colorScheme: 'light' });
  try {
    const p = await open(ctx, route);
    const meta = await p.evaluate(() => ({
      robots: document.querySelector('meta[name=robots]')?.content ?? '',
      og: document.querySelector('meta[property="og:image"]')?.content ?? '',
      lang: document.documentElement.lang || 'en',
      dir: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
    }));
    if (/noindex/i.test(meta.robots)) { skipped.push(`${route} (noindex)`); return; }
    // a page that names its own picture (the Secret Santa scenes) keeps it
    if (/\/og\/(?!p\/)/.test(meta.og)) { skipped.push(`${route} (has its own picture)`); return; }
    const t = await p.evaluate(titleOf);
    const sober = await p.evaluate(() => {
      if (document.querySelector('[data-look]')?.getAttribute('data-look') !== 'sobre') return false;
      document.querySelector('.wp-switch input:not(:checked)')?.click();
      return true;
    });
    if (sober) await p.waitForTimeout(500);
    if (!t.title) { skipped.push(`${route} (no title)`); return; }
    let wheel = await shoot(p);
    if (!wheel) {
      if (LEGAL.test(route)) { skipped.push(`${route} (legal or contact page)`); return; }
      // a page without a wheel of its own (teams, numbers, order…): its title beside its language's home wheel
      wheel = await homeWheel(meta.lang.split('-')[0], ctx);
      if (!wheel) { skipped.push(`${route} (no home wheel for ${meta.lang})`); return; }
    }
    await draw(route, { lang: meta.lang, dir: meta.dir, title: t.title, sub: t.sub, sober }, wheel, ctx);
  } catch (e) { skipped.push(`${route} (error: ${String(e.message).split('\n')[0]})`); }
  finally { await ctx.close(); }
}
await Promise.all(Array.from({ length: conc }, async () => { while (i < routes.length) { const r = routes[i++]; await one(r); } }));
await b.close();
// the manifest keeps the pages this run did not touch (a partial run with --routes)
const old = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const merged = { ...old, ...manifest };
fs.writeFileSync(manifestPath, JSON.stringify(Object.fromEntries(Object.entries(merged).sort(([a], [b2]) => a.localeCompare(b2))), null, 1) + '\n');
console.log(`${done.length} pictures, ${skipped.length} pages skipped`);
for (const s2 of skipped) console.log('  skip ' + s2);
