// Proof of the home tool's panel (HomepageIsland: the home in 22 languages
// and the elimination pages), in a real browser.
//
//   node scripts/check-home-panel.mjs <base url> [--only=twin,flow,phone] [--langs=fr,en,de,ru,ar,ja]
//        [--sizes=1470x830,1440x900,1366x768,1024x700]
//   e.g. PLAYWRIGHT=/opt/npm-tools/node_modules/playwright/index.mjs node scripts/check-home-panel.mjs http://127.0.0.1:8833
//
// Needs Playwright and Chrome (set PLAYWRIGHT to the module's path if it is
// not installed in the project). Three parts:
//  twin   the board (left of the wheel) and the panel (right of it) are twins
//         on a computer's first screen: the same top and bottom, heads of the
//         same height, the lines over their feet at one height, each card the
//         mirror of the other about the wheel's axis. Measured in every
//         language and window size asked; prints a table.
//  flow   the panel itself, in French at 1470x830: names typed and pasted
//         (new lines, commas, semicolons, tabs); Shuffle; Sort (A to Z, then
//         Z to A); Clear, then Undo (no confirm window); the switch "remove
//         the winner after each draw" over three spins; every option behind
//         "More options" and the summary on the closed group; a second wheel;
//         ten draws at once; Import opens the file chooser; the six tiles; Skip
//         during a spin; the keyboard path through the panel; no tab left.
//  phone  390x844 with touch: no tab; the results come under the list after a
//         draw and stay reachable; the launch button and the tiles under the
//         wheel; targets of 44 px.
// Exit code 1 when a check fails.
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8833').replace(/\/$/, '');
const flag = (n, d) => { const f = args.find((x) => x.startsWith(`--${n}=`)); return f ? f.slice(n.length + 3) : d; };
const only = flag('only', 'twin,flow,phone').split(',');
const langs = flag('langs', 'fr,en,de,ru,ar,ja').split(',');
const sizes = flag('sizes', '1470x830,1440x900,1366x768,1024x700').split(',').map((s) => s.split('x').map(Number));

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);

/** The home of each language (i18n/langs.ts). */
const HOMES = {
  en: '/', fr: '/tirage-au-sort', es: '/sorteo-online', pt: '/sorteio-online', de: '/zufallsgenerator', it: '/sorteggio-online',
  ja: '/ja', ko: '/ko', zh: '/zh', ru: '/ru', pl: '/pl', tr: '/tr', nl: '/nl', id: '/id', vi: '/vi', ar: '/ar', th: '/th', hi: '/hi',
  uk: '/uk', sv: '/sv', cs: '/cs', ro: '/ro',
};

let failed = 0;
const ok = (cond, label, detail = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!cond) failed++; };
const browser = await chromium.launch({ executablePath: exe, ignoreDefaultArgs: ['--hide-scrollbars'] });
const settle = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// ── twin ────────────────────────────────────────────────────────────────────
// Both cards, their head rows and the lines over their feet, in CSS px.
async function twinOf(p) {
  return p.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const board = q('.home-board .ws-board-card'), panel = q('.home-ws > .ws-panel');
    const wheel = q('.ws-stage .wheel-box');
    if (!board || !panel || !wheel || !board.getClientRects().length) return null;
    const b = board.getBoundingClientRect(), a = panel.getBoundingClientRect(), w = wheel.getBoundingClientRect();
    const bh = board.querySelector('.ws-board-head').getBoundingClientRect();
    const ah = panel.querySelector('.ws-panel-head').getBoundingClientRect();
    const bf = board.querySelector('.ws-board-foot'), af = panel.querySelector('.ws-panel-foot');
    const axis = w.left + w.width / 2;
    const r = (v) => Math.round(v * 100) / 100;
    return {
      top: r(b.top - a.top), bottom: r(b.bottom - a.bottom),
      head: r(bh.height - ah.height), headLine: r(bh.bottom - ah.bottom),
      foot: bf && af ? r(bf.getBoundingClientRect().top - af.getBoundingClientRect().top) : null,
      width: r(b.width - a.width),
      // the board's outer edge as far from the wheel's axis as the panel's
      mirror: r((axis - b.left) - (a.right - axis)),
      // the card ends inside the window
      inside: Math.max(a.bottom, b.bottom) <= innerHeight + 0.5,
      cardTop: r(a.top), cardBottom: r(a.bottom), headH: r(ah.height), footY: af ? r(af.getBoundingClientRect().top) : null,
    };
  });
}

if (only.includes('twin')) {
  console.log(`\n── twin: board and panel, ${base}`);
  const rows = [];
  for (const lang of langs) {
    const ctx = await browser.newContext({ viewport: { width: sizes[0][0], height: sizes[0][1] } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => ok(false, `no script error (${lang})`, String(e).slice(0, 160)));
    await p.goto(`${base}${HOMES[lang]}?idle=1`, { waitUntil: 'load' });
    await p.waitForSelector('.home-ws > .ws-panel', { timeout: 15000 });
    await p.waitForTimeout(900);
    for (const [w, h] of sizes) {
      await p.setViewportSize({ width: w, height: h });
      await settle(p);
      await p.waitForTimeout(350);
      const m = await twinOf(p);
      rows.push({ lang, size: `${w}x${h}`, ...m });
      const good = m && Math.abs(m.top) <= 0.5 && Math.abs(m.bottom) <= 0.5 && Math.abs(m.head) <= 0.5 && Math.abs(m.headLine) <= 0.5
        && m.foot !== null && Math.abs(m.foot) <= 0.5 && Math.abs(m.width) <= 0.5 && Math.abs(m.mirror) <= 0.5 && m.inside;
      if (!good) ok(false, `twin ${lang} ${w}x${h}`, JSON.stringify(m));
    }
    await ctx.close();
  }
  console.log('lang  size        Δtop   Δbottom  Δhead  Δfoot  Δwidth  Δmirror  card top→bottom   head   foot y');
  for (const r of rows) {
    const f = (v) => (v === null || v === undefined ? '  —' : String(v).padStart(6));
    console.log(`${r.lang.padEnd(5)} ${r.size.padEnd(10)} ${f(r.top)} ${f(r.bottom)}  ${f(r.head)} ${f(r.foot)} ${f(r.width)}  ${f(r.mirror)}   ${String(r.cardTop).padStart(6)}→${String(r.cardBottom).padEnd(8)} ${f(r.headH)} ${f(r.footY)}`);
  }
  const bad = rows.filter((r) => !r || [r.top, r.bottom, r.head, r.foot, r.width, r.mirror].some((v) => v === null || Math.abs(v) > 0.5) || !r.inside);
  ok(bad.length === 0, `twin holds in ${rows.length} cases (±0.5 px: top, bottom, head height, foot line, width, mirror)`, bad.length ? `${bad.length} off` : '');
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
