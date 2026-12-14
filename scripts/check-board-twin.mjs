// The board left of the wheel is the twin of the panel on its right, on a
// computer: the same top, the same bottom, the same distance to its edge of
// the page, heads of the same height, and nothing wider than the window.
//
//   node scripts/check-board-twin.mjs <base url> [--routes=/a,/b | --all] [--sizes=1470x830,1440x900] [--conc=2] [--out=f.json]
//
// Needs Playwright and Chrome (PLAYWRIGHT=/path/to/playwright/index.mjs).
// --all: every page of the site that draws a board (.ws-board) at the first size.
// The board is found in an island's frame (.ws > .ws-board, its panel beside it)
// or in a tool that is not an island (.fs-box: the fantasy wheel, the official
// draw), whose board and panel stand in the tool's own frame.
// For each page and window size it measures the board's card and the panel:
//   top    board top    − panel top             (±0.5 px)
//   bottom board bottom  − panel bottom          (±0.5 px)
//   side   board's distance to the left edge of the page − panel's distance to
//          the right edge (the page's width without the scrollbar)    (±0.5 px)
//   head   board's head height − panel's head height                   (±0.5 px)
//   foot   the line over the two feet (reported, ±0.5 px)
//   overflow  the page is wider than the window
// Exit code 1 when a measure is off.
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8831').replace(/\/$/, '');
const arg = (n, d) => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const sizes = arg('sizes', '1470x830,1440x900,1366x768,1024x700').split(',').map((s) => s.split('x').map(Number));
const conc = Number(arg('conc', '2'));
const TOL = 0.5;

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: exe, ignoreDefaultArgs: ['--hide-scrollbars'] });

async function open(route, [w, h]) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.goto(base + route + (route.includes('?') ? '&' : '?') + 'idle=1', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(900);
  return p;
}

let routes;
if (args.includes('--all')) {
  const all = (await (await fetch(base + '/__list')).json()).routes.filter((r) => !/^\/(blog\/|embed|verification|404)/.test(r));
  routes = [];
  let i = 0;
  await Promise.all(Array.from({ length: conc }, async () => {
    while (i < all.length) {
      const r = all[i++];
      const p = await open(r, sizes[0]).catch(() => null);
      if (!p) continue;
      if (await p.evaluate(() => !!document.querySelector('.ws > .ws-board, .fs-box .ws-board'))) routes.push(r);
      await p.close();
    }
  }));
  routes.sort();
} else {
  routes = arg('routes', '').split(',').filter(Boolean);
}

const measure = () => {
  const board = document.querySelector('.ws > .ws-board') || document.querySelector('.fs-box .ws-board');
  const card = board?.querySelector('.ws-board-card');
  const panel = board?.parentElement.querySelector(':scope > .ws-panel') || board?.closest('.fs-box')?.querySelector('.ws-panel');
  if (!card || !panel) return { missing: !card ? 'board' : 'panel' };
  const cs = getComputedStyle(board);
  if (cs.display === 'none' || card.getBoundingClientRect().width === 0) return { hidden: true };
  const pageW = document.documentElement.clientWidth;
  const b = card.getBoundingClientRect(), q = panel.getBoundingClientRect();
  const firstOf = (el, sel) => [...el.children].find((c) => c.matches(sel) && getComputedStyle(c).display !== 'none');
  const bh = firstOf(card, '.ws-board-head'), ph = firstOf(panel, '.ws-panel-head');
  const bf = firstOf(card, '.ws-board-foot'), pf = firstOf(panel, '.ws-panel-foot');
  const r = (x) => Math.round(x * 100) / 100;
  return {
    top: r(b.top - q.top),
    bottom: r(b.bottom - q.bottom),
    side: r(b.left - (pageW - q.right)),
    head: bh && ph ? r(bh.getBoundingClientRect().height - ph.getBoundingClientRect().height) : (bh ? 'no panel head' : 'no board head'),
    foot: bf && pf ? r(bf.getBoundingClientRect().top - pf.getBoundingClientRect().top) : 'no foot',
    overflow: document.documentElement.scrollWidth > pageW + 0.5,
    fs: document.documentElement.classList.contains('fs'),
    lang: document.documentElement.lang,
    w: r(b.width), pw: r(q.width), h: r(b.height),
  };
};

const rows = [];
let k = 0;
await Promise.all(Array.from({ length: conc }, async () => {
  while (k < routes.length) {
    const route = routes[k++];
    let p;
    try {
      p = await open(route, sizes[0]);
      for (const size of sizes) {
        await p.setViewportSize({ width: size[0], height: size[1] });
        await p.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
        await p.waitForTimeout(350);
        rows.push({ route, size: size.join('x'), ...(await p.evaluate(measure)) });
      }
    } catch (e) {
      rows.push({ route, error: String(e).slice(0, 160) });
    }
    await p?.close();
  }
}));
await browser.close();

rows.sort((a, b) => a.route.localeCompare(b.route) || String(a.size).localeCompare(String(b.size)));
const off = (x) => typeof x === 'number' && Math.abs(x) > TOL;
const bad = rows.filter((x) => x.error || x.missing || x.hidden || off(x.top) || off(x.bottom) || off(x.side) || typeof x.head !== 'number' || off(x.head) || x.overflow);
const footOff = rows.filter((x) => off(x.foot));
const out = arg('out', '');
if (out) fs.writeFileSync(out, JSON.stringify(rows, null, 1));
const worst = (key) => rows.reduce((m, x) => (typeof x[key] === 'number' ? Math.max(m, Math.abs(x[key])) : m), 0);
console.log(`${routes.length} pages × ${sizes.length} sizes = ${rows.length} measures; off: ${bad.length}; worst |top| ${worst('top')} |bottom| ${worst('bottom')} |side| ${worst('side')} |head| ${worst('head')} |foot line| ${worst('foot')} px; overflow: ${rows.filter((x) => x.overflow).length}`);
for (const x of bad) console.log('OFF', JSON.stringify(x));
for (const x of footOff) console.log('foot line', x.route, x.size, x.foot);
process.exit(bad.length ? 1 : 0);
