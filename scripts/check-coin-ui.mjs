// Proof of the coin pages in a browser (the maths: scripts/check-coin.mjs).
//
//   node scripts/check-coin-ui.mjs <base url> [--routes=/pile-ou-face,/coin-flip] [--quick]
//
// Needs Playwright and Chrome (PLAYWRIGHT=/path/to/playwright/index.mjs,
// CHROME=/path/to/chrome; defaults: /opt/npm-tools/…, /usr/bin/google-chrome).
// On each coin page (fr, en, es, pt, de, it), on a computer (1440 x 900):
//  1. the first screen: one h1, no second painted title above the coin, the
//     key under the coin names both sides;
//  2. one flip: the felt shows one of the two sides, the tally counts 1;
//  3. 10, 100 and 1 000 flips at once: the tally adds them up, heads + tails
//     = flips, the felt's counts add up to the series, the band frame and the
//     sentence carry the exact band of lib/coinLab.ts (recomputed here);
//  4. the board lists the 4 throws; its CSV has 4 rows whose heads and tails
//     add up to the tally;
//  5. the lab: it opens from the panel, its chart draws (line, band), its
//     table stops at 10, 20, 50…, its words give the total; its CSV has one
//     row per flip, heads so far rising by 0 or 1, the frequency = heads ÷
//     flips, the last row = the tally; +100 from the lab redraws the chart;
//     "start over" empties it all;
//  6. the keyboard alone: Tab to the coin, Enter flips; Tab to "100", Space
//     flips 100; Tab to the lab's button, Enter opens it and moves the focus
//     into it; Space with the pointer on the tool flips;
// and on a phone (390 x 844, touch): a tap flips, "100" adds 100, the lab
// opens and draws, nothing is wider than the screen; with reduced motion a
// flip lands at once.
// Exit code 0 when everything holds, 1 otherwise.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:4321').replace(/\/$/, '');
const opt = (k, d) => (args.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1];
const ROUTES = opt('routes', '/pile-ou-face,/coin-flip,/cara-o-cruz,/cara-ou-coroa,/kopf-oder-zahl,/testa-o-croce').split(',').filter(Boolean);
const quick = args.includes('--quick');
const { chromium } = await import(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright/index.mjs');
const { fairBand, checkpoints } = await import(pathToFileURL(path.join(root, 'src/lib/coinLab.ts')).href);

let failed = 0;
const ok = (cond, label, detail = '') => {
  console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`);
  if (!cond) failed++;
};
const digits = (s) => Number(String(s).replace(/\D/g, ''));
/** The whole numbers of a text, thousands separators of any language removed (1 111, 1,111, 1.111). */
const ints = (s) => (String(s).replace(/(\d)[\s.,   ](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).map(Number);
/** One line of a CSV file, quoted cells included. */
function cells(line, sep) {
  const out = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === sep) { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });

async function readDownload(page, click) {
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), click()]);
  const file = await dl.path();
  return { name: dl.suggestedFilename(), text: fs.readFileSync(file, 'utf8') };
}
const csvRows = (text) => text.replace(/^﻿/, '').trim().split(/\r?\n/);
const sepOf = (line) => (line.includes(';') ? ';' : ',');

async function stats(page) {
  return page.$eval('.cf-stats', (el) => ({ total: Number(el.dataset.total), heads: Number(el.dataset.heads), shown: [...el.querySelectorAll('.cf-count strong')].map((s) => s.textContent) }));
}
async function waitTotal(page, n) {
  await page.waitForFunction((n) => Number(document.querySelector('.cf-stats')?.dataset.total) === n, n, { timeout: 15000 });
}

async function desktop(route) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForSelector('.cf-coin-btn');
  await page.waitForTimeout(400);
  const tag = `${route} (computer)`;

  // 1. the first screen
  const first = await page.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    prompt: document.querySelectorAll('.cf-prompt').length,
    key: [...document.querySelectorAll('.cf-key-item')].map((e) => e.textContent.trim()),
    lab: !!document.getElementById('cf-lab'),
  }));
  ok(first.h1 === 1 && first.prompt === 0 && first.key.length === 2 && !first.lab, `${tag}: one h1, no painted title over the coin, the key shows two sides, the lab closed`, first.key.join(' | '));
  const names = await page.$$eval('.cf-key-item > span', (els) => els.map((e) => e.firstChild.textContent.trim().toUpperCase()));

  // 2. one flip
  await page.click('.cf-coin-btn');
  await waitTotal(page, 1);
  await page.waitForSelector('.cf-result-word');
  const word = (await page.$eval('.cf-result-word > span[aria-hidden]', (e) => e.textContent.trim())).toUpperCase();
  const s1 = await stats(page);
  ok(names.includes(word) && s1.total === 1, `${tag}: a flip shows ${word} on the felt, the tally counts 1`);

  // 3. 10, 100, 1 000 at once
  let expect = 1;
  for (const n of [10, 100, 1000]) {
    await page.click(`.cf-many-btn[data-count="${n}"]`);
    expect += n;
    await waitTotal(page, expect);
    await page.waitForSelector('.cf-result-word.is-many');
    const st = await stats(page);
    const felt = await page.$eval('.cf-result-word.is-many', (e) => ({ count: Number(e.dataset.count), heads: Number(e.dataset.heads), text: e.textContent }));
    const feltNums = ints(felt.text);
    const band = fairBand(expect);
    const frame = await page.$eval('.cf-band', (e) => ({ lo: Number(e.dataset.lo), hi: Number(e.dataset.hi) }));
    const sentence = await page.$eval('.cf-fair', (e) => e.textContent);
    const tagText = await page.$eval('.cf-verdict', (e) => e.className);
    const seriesBand = fairBand(n);
    const inSeries = felt.heads >= seriesBand.lo && felt.heads <= seriesBand.hi;
    ok(st.total === expect && digits(st.shown[0]) + digits(st.shown[1]) === expect && digits(st.shown[0]) === st.heads,
      `${tag}: after ${n} at once the tally adds up: ${st.shown[0]} + ${st.shown[1]} = ${expect}`);
    ok(felt.count === n && feltNums.length === 2 && feltNums[0] + feltNums[1] === n && feltNums[0] === felt.heads,
      `${tag}: the felt shows the series: ${felt.text}`);
    ok(frame.lo === band.lo && frame.hi === band.hi && ints(sentence).includes(band.lo) && ints(sentence).includes(band.hi) && ints(sentence).includes(expect),
      `${tag}: band of ${expect} flips = [${band.lo}, ${band.hi}] on the bar and in the sentence`);
    ok(tagText.includes(inSeries ? 'is-fair' : 'is-rare'), `${tag}: the felt's tag says ${inSeries ? 'inside' : 'outside'} the band of ${n} ([${seriesBand.lo}, ${seriesBand.hi}], ${felt.heads})`);
  }
  const tally = await stats(page);

  // 4. the board and its CSV
  const rows = await page.$$eval('.ws-draws > li', (lis) => lis.map((li) => li.textContent));
  ok(rows.length === 4, `${tag}: the board lists 4 throws`, rows.map((r) => r.slice(0, 30)).join(' / '));
  const boardCsv = await readDownload(page, () => page.click('.ws-board-tools button:nth-child(2)'));
  const bl = csvRows(boardCsv.text);
  const bs = sepOf(bl[0]);
  const body = bl.slice(1).map((l) => cells(l, bs));
  const sumH = body.reduce((a, r) => a + Number(r[2]), 0), sumT = body.reduce((a, r) => a + Number(r[3]), 0);
  ok(bl.length === 5 && sumH === tally.heads && sumH + sumT === tally.total,
    `${tag}: board CSV: 4 rows, heads ${sumH} + tails ${sumT} = ${tally.total}`, bl[0]);

  // 5. the lab
  await page.click('.cf-lab-open');
  await page.waitForSelector('#cf-lab');
  await page.waitForTimeout(500);
  const lab = await page.evaluate(() => {
    const el = document.getElementById('cf-lab');
    const svg = el.querySelector('.cf-lab-plot > svg');
    return {
      total: Number(el.dataset.total),
      expanded: document.querySelector('.cf-lab-open').getAttribute('aria-expanded'),
      focus: document.activeElement === el.querySelector('h2'),
      points: Number(svg.dataset.points),
      line: (svg.querySelector('.cf-lab-line')?.getAttribute('d') || '').length,
      band: (svg.querySelector('.cf-lab-band')?.getAttribute('d') || '').length,
      named: svg.getAttribute('role') === 'img' && !!document.getElementById(svg.getAttribute('aria-labelledby'))?.textContent.trim(),
      sum: el.querySelector('.cf-lab-sum').textContent,
      table: [...el.querySelectorAll('.cf-lab-table tbody th')].map((t) => t.textContent),
      inView: el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0,
    };
  });
  const stops = checkpoints(tally.total);
  ok(lab.total === tally.total && lab.expanded === 'true' && lab.focus && lab.inView, `${tag}: the lab opens under the tool, in view, focus on its title`);
  ok(lab.points > 100 && lab.line > 500 && lab.band > 500 && lab.named, `${tag}: the chart draws ${lab.points} points of the frequency and the band, named by its summary`);
  ok(lab.table.length === stops.length && lab.table.map(digits).join() === stops.join(), `${tag}: the table stops at ${stops.join(', ')}`);
  ok(ints(lab.sum).includes(tally.total) && ints(lab.sum).includes(tally.heads), `${tag}: the summary gives the flips and the heads`, lab.sum.slice(0, 90));
  const series = await readDownload(page, () => page.click('.cf-lab-btn[data-act="csv"]'));
  const sl = csvRows(series.text);
  const ss = sepOf(sl[0]);
  let cum = 0, bad = 0, prev = 0;
  for (let i = 1; i < sl.length; i++) {
    const [n, , h, f] = cells(sl[i], ss);
    const H = Number(h);
    if (Number(n) !== i || (H - prev !== 0 && H - prev !== 1)) bad++;
    if (Math.abs(Number(f.replace(',', '.')) - H / i) > 0.00005 + 1e-12) bad++;
    prev = H;
    cum = H;
  }
  ok(sl.length === tally.total + 1 && bad === 0 && cum === tally.heads && /\.csv$/.test(series.name),
    `${tag}: lab CSV ${series.name}: ${sl.length - 1} rows, heads so far rising by 0 or 1, frequency = heads ÷ flips, last row = ${tally.heads}`, `${bad} bad rows; ${sl[0]}`);
  if (!quick) {
    const before = lab.points;
    await page.click('.cf-lab-btn[data-count="100"]');
    await waitTotal(page, tally.total + 100);
    await page.waitForTimeout(200);
    const after = await page.$eval('#cf-lab', (el) => ({ total: Number(el.dataset.total), points: Number(el.querySelector('.cf-lab-plot > svg').dataset.points) }));
    ok(after.total === tally.total + 100 && after.points > 100, `${tag}: +100 from the lab: ${after.total} flips, the chart redrawn`, `${before} → ${after.points} points`);
    await page.click('.cf-lab-btn[data-act="reset"]');
    await waitTotal(page, 0);
    const empty = await page.evaluate(() => ({ rows: document.querySelectorAll('.ws-draws > li').length, line: !!document.querySelector('.cf-lab-line'), shown: !!document.querySelector('.cf-result-word') }));
    ok(empty.rows === 0 && !empty.line && !empty.shown, `${tag}: start over empties the tally, the board, the felt and the chart`);
  }
  ok(errors.length === 0, `${tag}: no script error`, errors.join(' | '));
  await ctx.close();
}

async function keyboard(route) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForSelector('.cf-coin-btn');
  await page.waitForTimeout(400);
  const tag = `${route} (keyboard)`;
  const tabTo = async (sel, max = 90) => {
    for (let i = 0; i < max; i++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate((sel) => document.activeElement?.matches(sel), sel)) return true;
    }
    return false;
  };
  const reached = await tabTo('.cf-coin-btn');
  const ring = reached && await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle !== 'none');
  await page.keyboard.press('Enter');
  await waitTotal(page, 1).catch(() => {});
  const one = await stats(page);
  ok(reached && ring && one.total === 1, `${tag}: Tab reaches the coin (focus ring shown), Enter flips it`);
  const r100 = await tabTo('.cf-many-btn[data-count="100"]', 20);
  await page.keyboard.press('Space');
  await waitTotal(page, 101).catch(() => {});
  ok(r100 && (await stats(page)).total === 101, `${tag}: Tab to "100", Space flips 100 more`);
  const rLab = await tabTo('.cf-lab-open', 20);
  await page.keyboard.press('Enter');
  await page.waitForSelector('#cf-lab', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
  const inLab = await page.evaluate(() => !!document.activeElement?.closest('#cf-lab'));
  ok(rLab && inLab, `${tag}: Tab to the lab's button, Enter opens the lab and moves the focus into it`);
  // Space with the pointer on the tool and nothing focused
  // (after the lab's smooth scroll has ended: back to the top, nothing focused)
  await page.waitForTimeout(900);
  await page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); document.activeElement?.blur(); });
  await page.waitForFunction(() => window.scrollY === 0 && document.activeElement === document.body, null, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
  const box = await page.$eval('.cf-mat', (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.25 }; });
  await page.mouse.move(box.x, box.y);
  await page.keyboard.press('Space');
  await waitTotal(page, 102).catch(() => {});
  ok((await stats(page)).total === 102, `${tag}: Space with the pointer on the tool flips`);
  await ctx.close();
}

async function phone(route) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForSelector('.cf-coin-btn');
  await page.waitForTimeout(400);
  const tag = `${route} (phone, touch)`;
  const first = await page.evaluate(() => {
    const mat = document.querySelector('.cf-mat').getBoundingClientRect();
    const launch = [...document.querySelectorAll('.btn-launch')].find((b) => b.offsetParent)?.getBoundingClientRect();
    return { mat: mat.bottom <= innerHeight, launch: !!launch && launch.bottom <= innerHeight, launchH: launch ? launch.height : 0 };
  });
  ok(first.mat && first.launch && first.launchH >= 48, `${tag}: the coin and the launch button (${Math.round(first.launchH)} px) on the first screen`);
  await page.tap('.cf-coin-btn');
  await waitTotal(page, 1);
  await page.waitForSelector('.cf-result-word');
  await page.locator('.cf-many-btn[data-count="100"]').tap();
  await waitTotal(page, 101);
  const st = await stats(page);
  const chips = await page.$$eval('.cf-chips > li', (l) => l.length);
  ok(st.total === 101 && digits(st.shown[0]) + digits(st.shown[1]) === 101 && chips === 24, `${tag}: a tap flips, "100" adds 100, the last 24 flips are listed`);
  const small = await page.$$eval('.cf-many-btn, .cf-lab-open, .cf-seg .seg-item', (els) => els.filter((e) => e.getBoundingClientRect().height < 44).length);
  ok(small === 0, `${tag}: the coin's own buttons are at least 44 px high`);
  await page.locator('.cf-lab-open').tap();
  await page.waitForSelector('#cf-lab');
  await page.waitForTimeout(500);
  const lab = await page.evaluate(() => ({
    points: Number(document.querySelector('#cf-lab .cf-lab-plot > svg').dataset.points),
    wide: document.scrollingElement.scrollWidth,
    tick: parseFloat(getComputedStyle(document.querySelector('.cf-lab-tick')).fontSize) * (document.querySelector('#cf-lab .cf-lab-plot > svg').getBoundingClientRect().width / document.querySelector('#cf-lab .cf-lab-plot > svg').viewBox.baseVal.width),
  }));
  ok(lab.points > 50 && lab.wide <= 390, `${tag}: the lab opens and draws (${lab.points} points), page ${lab.wide} px wide`);
  ok(lab.tick >= 11.5, `${tag}: the chart's words stay readable (${lab.tick.toFixed(1)} px)`);
  ok(errors.length === 0, `${tag}: no script error`, errors.join(' | '));
  await ctx.close();
}

async function calm(route) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForSelector('.cf-coin-btn');
  await page.waitForTimeout(400);
  const t = Date.now();
  await page.click('.cf-coin-btn');
  await waitTotal(page, 1);
  ok(Date.now() - t < 1000, `${route} (reduced motion): the flip lands at once (${Date.now() - t} ms)`);
  await ctx.close();
}

for (const r of ROUTES) await desktop(r);
for (const r of ROUTES.slice(0, quick ? 1 : 2)) await keyboard(r);
for (const r of ROUTES) await phone(r);
await calm(ROUTES[0]);
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
