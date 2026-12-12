// Proof of the percentage wheel in a real browser (the six pages share one island).
//
//   node scripts/check-weighted-ui.mjs <base url> [route] [spins per state]
//   e.g. node scripts/check-weighted-ui.mjs http://127.0.0.1:8813 /tirage-au-sort-pondere 20
//
// Needs Playwright and Chrome (set PLAYWRIGHT to the module's path if it is not
// installed in the project). What it checks:
//  1. a new visitor: the switch is in the state of ODDS_SHOWN_BY_DEFAULT, and
//     while the odds are hidden and unequal the caption says so;
//  2. the keyboard path: Tab from the wheel reaches the switch, Space moves it,
//     the views then open and the arrows move between them;
//  3. the visitor's choice is remembered; a link's state is not taken for it;
//  4. a share link reopens the same list, unit, number of winners and switch
//     state for someone else (odds shown and odds hidden);
//  5. the note said once at the switch, after the first chance typed;
//  6. the spin: with the odds hidden and with the odds shown, the slice under
//     the pointer when the wheel stops is the winner written on the ticket,
//     and the ticket prints the chance only while the switch is on.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [base = 'http://127.0.0.1:8813', route = '/tirage-au-sort-pondere', spinsArg = '16'] = process.argv.slice(2);
const SPINS = Number(spinsArg);
const here = path.dirname(fileURLToPath(import.meta.url));
let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
// the default written in the source: the first check follows it when the line is flipped
const DEFAULT_ON = /export const ODDS_SHOWN_BY_DEFAULT = true;/.test(fs.readFileSync(path.join(here, '../src/lib/weightedDraw.ts'), 'utf8'));

let failed = 0;
const ok = (cond, label, detail = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!cond) failed++; };
const browser = await chromium.launch({ executablePath: exe });
const url = base + route + (route.includes('?') ? '&' : '?') + 'idle=1';

async function open(ctx, address = url) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error', String(e).slice(0, 200)));
  await p.goto(address, { waitUntil: 'load' });
  await p.waitForSelector('.wp-switch input', { timeout: 15000 });
  await p.waitForTimeout(900);
  return p;
}
// (a click that does not wait for a page that keeps moving by a hundredth of a pixel)
const click = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error('no ' + s); e.click(); }, sel);
const state = (p) => p.evaluate(() => ({
  on: document.querySelector('.wp-switch input').checked,
  role: document.querySelector('.wp-switch input').getAttribute('role'),
  cap: getComputedStyle(document.querySelector('.wp-odds-cap')).visibility !== 'hidden' && getComputedStyle(document.querySelector('.wp-odds-cap')).display !== 'none' ? document.querySelector('.wp-odds-cap').textContent : null,
  weighted: document.querySelector('.wp-odds-cap').classList.contains('is-weighted'),
  views: getComputedStyle(document.querySelector('.wp-viewseg')).visibility !== 'hidden' && getComputedStyle(document.querySelector('.wp-viewseg')).display !== 'none',
  rows: [...document.querySelectorAll('.wp-row')].map((r) => [r.querySelector('.wp-name').value, r.querySelector('.wp-num input').value]),
  percent: document.querySelector('.wp-unit [role="radio"]').getAttribute('aria-checked') === 'true',
  winners: document.querySelector('.wp-opt .stepper-value').textContent,
}));
const fresh = (opts = {}) => browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...opts });

// ── 1. A new visitor ────────────────────────────────────────────────────────
console.log(`\n${url}\n\n1. A new visitor (ODDS_SHOWN_BY_DEFAULT = ${DEFAULT_ON})`);
{
  const ctx = await fresh();
  const p = await open(ctx);
  const s = await state(p);
  ok(s.role === 'switch', 'the control is a switch (role="switch")');
  ok(s.on === DEFAULT_ON, `the switch is ${DEFAULT_ON ? 'on' : 'off'}`);
  if (!DEFAULT_ON) {
    ok(!!s.cap && s.weighted && !s.views, 'odds hidden and unequal: the caption says so, the views are closed', s.cap ?? '');
    await click(p, '.wp-io-btn');
    await click(p, '.wp-menu [role="menuitem"]');
    await p.fill('.wp-paste textarea', 'A, 25\nB, 25\nC, 25\nD, 25');
    await click(p, '.wp-paste .wp-btn.is-solid');
    await p.waitForTimeout(300);
    const e = await state(p);
    ok(!!e.cap && !e.weighted, 'equal chances: the caption no longer says "weighted"', e.cap ?? '');
  }
  await ctx.close();
}

// ── 2. The keyboard ─────────────────────────────────────────────────────────
console.log('\n2. The keyboard path');
{
  const ctx = await fresh();
  const p = await open(ctx);
  await p.evaluate(() => document.querySelector('.btn-spin-center').focus());
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement === document.querySelector('.wp-switch input')), 'Tab from the wheel\'s button lands on the switch');
  const ring = await p.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; });
  ok(ring, 'the switch shows a focus ring');
  const before = (await state(p)).on;
  await p.keyboard.press('Space');
  await p.waitForTimeout(250);
  let s = await state(p);
  ok(s.on === !before, 'Space moves the switch', `${before ? 'on' : 'off'} → ${s.on ? 'on' : 'off'}`);
  if (!s.on) { await p.keyboard.press('Space'); await p.waitForTimeout(250); s = await state(p); }
  ok(s.on && s.views && s.cap === null, 'on: the Wheel / Pie / Simulator views take the caption\'s place');
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement?.getAttribute('role') === 'tab' && document.activeElement.getAttribute('aria-selected') === 'true'), 'Tab then reaches the selected view');
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => !!document.querySelector('.wp-view.is-pie') && document.activeElement?.getAttribute('aria-selected') === 'true'), 'the right arrow opens the pie');
  await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => !!document.querySelector('.wp-view.is-sim')), 'again: the simulator');
  await p.keyboard.press('Shift+Tab');
  await p.keyboard.press('Space');
  await p.waitForTimeout(250);
  s = await state(p);
  ok(!s.on && !s.views && await p.evaluate(() => !document.querySelector('.wp-view')), 'Space again: odds hidden, back to the wheel');
  // from the top of the page (a page just opened)
  const q = await open(ctx);
  let tabs = 0;
  for (; tabs < 40; tabs++) { await q.keyboard.press('Tab'); if (await q.evaluate(() => document.activeElement === document.querySelector('.wp-switch input'))) break; }
  ok(tabs < 40, 'Tab from the top of the page reaches the switch, right after the wheel', `${tabs + 1} presses`);
  await ctx.close();
}

// ── 3. Remembered ───────────────────────────────────────────────────────────
console.log('\n3. The visitor\'s choice is remembered');
{
  const ctx = await fresh();
  let p = await open(ctx);
  const first = (await state(p)).on;
  await click(p, '.wp-switch input');
  await p.waitForTimeout(250);
  await p.reload({ waitUntil: 'load' });
  await p.waitForTimeout(1200);
  ok((await state(p)).on === !first, `moved to ${!first ? 'on' : 'off'}, reloaded: still ${!first ? 'on' : 'off'}`);
  await click(p, '.wp-switch input');
  await p.waitForTimeout(250);
  await p.reload({ waitUntil: 'load' });
  await p.waitForTimeout(1200);
  ok((await state(p)).on === first, `moved back, reloaded: ${first ? 'on' : 'off'}`);
  await ctx.close();
}

// ── 4. A share link ─────────────────────────────────────────────────────────
console.log('\n4. A share link, opened by someone else');
async function shareRoundTrip({ list, weights, winners, odds, receiverPrefers }) {
  const ctx = await fresh();
  const p = await open(ctx);
  await click(p, '.wp-io-btn');
  await click(p, '.wp-menu [role="menuitem"]');
  await p.fill('.wp-paste textarea', list);
  await click(p, '.wp-paste .wp-btn.is-solid');
  await p.waitForTimeout(300);
  if (weights && (await state(p)).percent) { await click(p, '.wp-unit [role="radio"]:nth-child(2)'); await p.waitForTimeout(200); }
  for (let k = 1; k < winners; k++) await click(p, '.wp-opt .stepper button:last-child');
  if ((await state(p)).on !== odds) await click(p, '.wp-switch input');
  await p.waitForTimeout(250);
  const sent = await state(p);
  await click(p, '.ws-acts-desk [data-act="share"]');
  // the address that carries the list itself (kept in the window when no short link can be made)
  const link = await p.waitForFunction(() => { const v = [...document.querySelectorAll('.share-dlg input')].map((i) => i.value).find((x) => x.includes('#s=')); return v || false; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
  await ctx.close();
  if (!link) { ok(false, 'the share window gives a link that carries the list'); return; }
  const rctx = await fresh();
  if (receiverPrefers !== undefined) await rctx.addInitScript((v) => { try { if (!localStorage.getItem('rwp:weighted:ui')) localStorage.setItem('rwp:weighted:ui', JSON.stringify({ odds: v })); } catch { /* */ } }, receiverPrefers);
  const address = base + new URL(link).pathname + '?idle=1' + new URL(link).hash;
  const r = await open(rctx, address);
  const got = await state(r);
  const same = JSON.stringify(got.rows) === JSON.stringify(sent.rows) && got.percent === sent.percent && got.winners === sent.winners;
  ok(same, `${weights ? 'weights' : 'percentages'}, ${winners} winner(s): the same list, unit and number of winners`, got.rows.map((x) => x.join(' ')).join(' · '));
  ok(got.on === odds, `the switch arrives ${odds ? 'on' : 'off'}${receiverPrefers !== undefined ? ` although this visitor had chosen ${receiverPrefers ? 'on' : 'off'}` : ''}`);
  if (!odds) ok(!!got.cap && got.weighted, 'odds hidden: the caption is there on arrival', got.cap ?? '');
  if (receiverPrefers !== undefined) {
    const kept = await r.evaluate(() => JSON.parse(localStorage.getItem('rwp:weighted:ui') || '{}').odds);
    ok(kept === receiverPrefers, 'the link\'s state is not stored as this visitor\'s choice');
  }
  await rctx.close();
}
await shareRoundTrip({ list: 'Gros lot 5 %\nLot moyen 15 %\nChloé & Zoë 30,5 %\nRejouez 49,5 %', weights: false, winners: 2, odds: true });
await shareRoundTrip({ list: 'Gros lot 5 %\nLot moyen 15 %\nPetit lot 30 %\nRejouez 50 %', weights: false, winners: 1, odds: false, receiverPrefers: true });
await shareRoundTrip({ list: 'Alice, 3\nBob, 1\nCarol, 1', weights: true, winners: 1, odds: true, receiverPrefers: false });

// ── 5. The note at the switch ───────────────────────────────────────────────
console.log('\n5. The note said once at the switch');
if (!DEFAULT_ON) {
  const ctx = await fresh();
  let p = await open(ctx);
  ok(await p.evaluate(() => !document.querySelector('.wp-hint')), 'nothing before a chance is typed');
  await p.fill('.wp-row:nth-child(1) .wp-num input', '10');
  await p.waitForTimeout(500);
  const text = await p.evaluate(() => document.querySelector('.wp-hint[role="status"]')?.textContent ?? null);
  ok(!!text, 'a chance typed while the odds are hidden: the note appears', text ?? '');
  await click(p, '.wp-hint button');
  await p.fill('.wp-row:nth-child(2) .wp-num input', '20');
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => !document.querySelector('.wp-hint')), 'closed, then another chance typed: it does not come back');
  await p.reload({ waitUntil: 'load' });
  await p.waitForTimeout(1200);
  await p.fill('.wp-row:nth-child(1) .wp-num input', '12');
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => !document.querySelector('.wp-hint')), 'nor after a reload');
  await ctx.close();
}

// ── 6. The spin ─────────────────────────────────────────────────────────────
console.log(`\n6. ${SPINS} spins with the odds hidden, ${SPINS} with the odds shown`);
{
  const ctx = await fresh();
  const p = await open(ctx);
  // the colour under the pointer (3 o'clock), read on the wheel's own canvas
  const underPointer = () => p.evaluate(() => {
    const probe = document.createElement('span');
    document.body.appendChild(probe);
    const rgb = (c) => { probe.style.color = c; return getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number); };
    const rows = [...document.querySelectorAll('.wp-row')];
    const paints = rows.map((r) => rgb(getComputedStyle(r).getPropertyValue('--c').trim()));
    probe.remove();
    const cv = document.querySelector('canvas.wheel-face');
    const g = cv.getContext('2d');
    const cx = cv.width / 2, cy = cv.height / 2, R = Math.min(cv.width, cv.height) / 2;
    const votes = paints.map(() => 0);
    for (let a = -5; a <= 5; a += 1) {
      for (let rr = 0.42; rr <= 0.9; rr += 0.04) {
        const x = Math.round(cx + rr * R * Math.cos((a * Math.PI) / 180)), y = Math.round(cy + rr * R * Math.sin((a * Math.PI) / 180));
        const d = g.getImageData(x, y, 1, 1).data;
        let best = -1, dist = 1e9;
        paints.forEach((c, i) => { const q = (c[0] - d[0]) ** 2 + (c[1] - d[1]) ** 2 + (c[2] - d[2]) ** 2; if (q < dist) { dist = q; best = i; } });
        if (dist < 60 * 60) votes[best]++;   // (letters, lines and pins are far from every paint: no vote)
      }
    }
    const top = votes.indexOf(Math.max(...votes));
    return { slice: rows[top]?.querySelector('.wp-name').value, votes };
  });
  for (const shown of [false, true]) {
    if ((await state(p)).on !== shown) { await click(p, '.wp-switch input'); await p.waitForTimeout(400); }
    const tally = {};
    let landed = 0, notes = 0, noteOk = 0;
    for (let k = 0; k < SPINS; k++) {
      await click(p, '.ws-launch-desk .btn-launch');
      await p.waitForSelector('.ws-result .ticket-name', { timeout: 30000 });
      await p.waitForTimeout(350);
      const t = await p.evaluate(() => ({ name: document.querySelector('.ws-result .ticket-name').textContent.trim(), note: document.querySelector('.ws-result .ticket-note')?.textContent ?? '' }));
      const u = await underPointer();
      if (u.slice === t.name) landed++; else console.log(`      spin ${k + 1}: ticket "${t.name}", under the pointer "${u.slice}" ${JSON.stringify(u.votes)}`);
      tally[t.name] = (tally[t.name] ?? 0) + 1;
      if (/\d/.test(t.note)) notes++;
      if (shown ? /\d/.test(t.note) : !/\d/.test(t.note) && t.note.length > 0) noteOk++;
      await p.keyboard.press('Escape');
      await p.waitForSelector('.ws-result', { state: 'detached', timeout: 5000 }).catch(() => {});
    }
    ok(landed === SPINS, `odds ${shown ? 'shown' : 'hidden'}: the slice under the pointer is the winner on the ticket`, `${landed}/${SPINS} · ${Object.entries(tally).map(([n, c]) => `${n} ${c}`).join(', ')}`);
    ok(noteOk === SPINS, shown ? 'the ticket prints the winner\'s chance' : 'the ticket prints no chance, and says the wheel is weighted', `${notes}/${SPINS} tickets with a number`);
  }
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
