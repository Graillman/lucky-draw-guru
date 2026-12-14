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
//     and the ticket prints the chance only while the switch is on;
//  7. the board left of the wheel on a computer: three steps and the one-tap
//     examples (which are no longer in the panel there), then the results,
//     newest first, with the chance only while the switch is on; Clear and
//     Undo; the wheel does not move by a pixel whatever the board holds; on a
//     phone the examples stay in the panel and the results follow the list;
//  8. from November to Christmas: a Christmas raffle leads the examples and a
//     line opens the Secret Santa page of the language (on the board on a
//     computer, under the examples on a phone); the rest of the year, neither.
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

// ── 7. The board ────────────────────────────────────────────────────────────
console.log('\n7. The board, left of the wheel');
{
  const shown = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'), sel);
  const wheel = (p) => p.evaluate(() => { const r = document.querySelector('.wheel-root').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 100) / 100).join(' '); });
  const board = (p) => p.evaluate(() => ({
    rows: [...document.querySelectorAll('.wp-board .wp-result')].map((li) => ({ n: li.querySelector('.wp-result-n').textContent, name: li.querySelector('.wp-result-name').textContent.trim(), meta: li.querySelector('.wp-result-meta').textContent })),
    steps: document.querySelectorAll('.wp-board .wp-steps li').length,
    count: document.querySelector('.wp-board .wp-count')?.textContent ?? null,
  }));
  const spin = async (p, launch) => {
    await click(p, launch);
    await p.waitForSelector('.ws-result .ticket-name', { timeout: 30000 });
    await p.waitForTimeout(300);
    const name = await p.evaluate(() => document.querySelector('.ws-result .ticket-name').textContent.trim());
    await p.keyboard.press('Escape');
    await p.waitForSelector('.ws-result', { state: 'detached', timeout: 5000 }).catch(() => {});
    return name;
  };

  // a computer
  const ctx = await fresh();
  const p = await open(ctx);
  const place = await p.evaluate(() => {
    const b = document.querySelector('.wp-board .wp-board-card').getBoundingClientRect(), w = document.querySelector('.wheel-root').getBoundingClientRect(), a = document.querySelector('.wp-panel').getBoundingClientRect();
    return { left: b.right <= w.left, top: Math.abs(b.top - a.top), width: Math.abs(b.width - a.width), inside: b.bottom <= window.innerHeight };
  });
  ok(place.left && place.top < 0.5 && place.width < 0.5 && place.inside, 'the board stands left of the wheel, its top on the panel\'s top, as wide as the panel', JSON.stringify(place));
  const b0 = await board(p);
  ok(b0.steps === 3 && b0.rows.length === 0, 'before the first spin: three steps, no result');
  ok(await shown(p, '.wp-board .wp-examples button') && !(await shown(p, '.wp-panel .wp-examples button')), 'the examples are on the board, and only there');
  const at0 = await wheel(p);
  const first = (await state(p)).rows;
  await click(p, '.wp-board .wp-examples button:not([aria-pressed="true"])');
  await p.waitForTimeout(300);
  ok(JSON.stringify((await state(p)).rows) !== JSON.stringify(first), 'one tap on an example fills the wheel');
  if ((await state(p)).on) { await click(p, '.wp-switch input'); await p.waitForTimeout(300); }
  const w1 = await spin(p, '.ws-launch-desk .btn-launch');
  const w2 = await spin(p, '.ws-launch-desk .btn-launch');
  let b = await board(p);
  ok(b.rows.length === 2 && b.rows[0].name === w2 && b.rows[1].name === w1 && b.rows[0].n === '2' && b.count === '2' && b.steps === 0,
    'after two spins: the results, numbered, newest first, with the names the tickets printed', b.rows.map((r) => `${r.n} ${r.name}`).join(' · '));
  ok(b.rows.every((r) => /\d/.test(r.meta) && !/%/.test(r.meta)), 'odds hidden: each result gives its time and no chance', b.rows[0].meta);
  await click(p, '.wp-switch input');
  await p.waitForTimeout(300);
  b = await board(p);
  ok(b.rows.every((r) => /%/.test(r.meta)), 'odds shown: each result gives the chance its slice had', b.rows[0].meta);
  ok(await shown(p, '.wp-board .wp-examples button'), 'the examples stay on the board while the list is still an example');
  // many results: the list scrolls inside the board, the board stays inside the window
  for (let k = 0; k < 24; k++) await spin(p, '.ws-launch-desk .btn-launch');
  const many = await p.evaluate(() => { const m = document.querySelector('.wp-board .wp-results'), c = document.querySelector('.wp-board-card').getBoundingClientRect(), a = document.querySelector('.wp-panel').getBoundingClientRect(); return { rows: m.children.length, scrolls: m.scrollHeight > m.clientHeight + 1, bottom: Math.round((a.bottom - c.bottom) * 100) / 100, tools: document.querySelector('.wp-board-tools').getBoundingClientRect().bottom <= c.bottom }; });
  ok(many.rows === 26 && many.scrolls && many.bottom >= 40 && many.tools, '26 results: the list scrolls inside the board, its tools in view; the board ends 40 px above the panel\'s end (the corner is the consent message\'s)', JSON.stringify(many));
  ok(await wheel(p) === at0, 'the wheel has not moved by a hundredth of a pixel', at0);
  // Clear, then Undo
  await click(p, '.wp-board-tools button:last-child');
  await p.waitForTimeout(250);
  b = await board(p);
  const note = await p.evaluate(() => document.querySelector('.wp-board [role="status"]')?.textContent ?? null);
  ok(b.rows.length === 0 && !!note, 'Clear empties the results at once and says so', note ?? '');
  await click(p, '.wp-board [role="status"] button');
  await p.waitForTimeout(250);
  b = await board(p);
  ok(b.rows.length === 26 && b.rows[0].n === '26', 'Undo brings them back, with their numbers');
  await click(p, '.wp-board-tools button:last-child');
  await p.waitForTimeout(250);
  const again = await spin(p, '.ws-launch-desk .btn-launch');
  b = await board(p);
  ok(b.rows.length === 1 && b.rows[0].n === '1' && b.rows[0].name === again, 'cleared, then a spin: the numbering starts again at 1');
  ok(await wheel(p) === at0, 'nor has the wheel moved after all that');
  await ctx.close();

  // a phone: no left column
  const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const q = await open(pctx);
  ok(!(await shown(q, '.wp-board')) && await shown(q, '.wp-panel .wp-examples button'), 'on a phone: no board before a spin, the examples are in the panel');
  const pw = await spin(q, '.ws-launch-mobile .btn-launch');
  const after = await q.evaluate(() => {
    const c = document.querySelector('.wp-board-card').getBoundingClientRect(), a = document.querySelector('.wp-panel').getBoundingClientRect();
    return { under: c.top >= a.bottom, name: document.querySelector('.wp-board .wp-result-name')?.textContent.trim(), wide: c.right <= window.innerWidth && c.left >= 0, ex: [...document.querySelectorAll('.wp-board .wp-examples button')].some((e) => e.getClientRects().length > 0) };
  });
  ok(after.under && after.name === pw && after.wide && !after.ex, 'after a spin: the results follow the list, inside the screen', JSON.stringify(after));
  await pctx.close();
}

// ── 8. Christmas ────────────────────────────────────────────────────────────
console.log('\n8. From November to Christmas');
{
  // the page's clock, set to a day of the visitor's calendar
  const onDay = (iso) => `(() => { const T = new Date('${iso}').getTime(), D = Date; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(T); } static now() { return T; } }; })()`;
  const SANTA_PAGES = ['/secret-santa-generator', '/secret-santa-tirage-au-sort', '/amigo-invisible', '/amigo-secreto', '/wichteln-auslosen', '/babbo-natale-segreto'];
  const look = (p) => p.evaluate(async () => {
    const seen = (e) => !!e && e.getClientRects().length > 0;
    const on = (sel) => [...document.querySelectorAll(sel)].find(seen) ?? null;
    const line = on('.wp-santa');
    const href = line ? new URL(line.href).pathname : null;
    return {
      href,
      where: line ? (line.closest('.wp-board') ? 'board' : 'panel') : null,
      text: line ? line.textContent.trim() : null,
      status: href ? (await fetch(href).then((r) => r.status).catch(() => 0)) : null,
      examples: [...document.querySelectorAll('.wp-examples button')].filter(seen).length,
      lines: [...document.querySelectorAll('.wp-santa')].filter(seen).length,
    };
  });
  for (const [day, season] of [['2026-12-13T10:00:00', true], ['2026-11-01T09:00:00', true], ['2026-12-26T10:00:00', false], ['2026-07-14T10:00:00', false]]) {
    const ctx = await fresh();
    await ctx.addInitScript(onDay(day));
    const p = await open(ctx);
    const s = await look(p);
    if (season) ok(s.lines === 1 && s.where === 'board' && SANTA_PAGES.includes(s.href) && s.status === 200 && s.examples === 4, `${day.slice(0, 10)}: four examples, and one line on the board opens the Secret Santa page`, `${s.text} → ${s.href} (${s.status})`);
    else ok(s.lines === 0 && s.examples === 3, `${day.slice(0, 10)}: three examples, no line`);
    await ctx.close();
  }
  const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await pctx.addInitScript(onDay('2026-12-13T10:00:00'));
  const q = await open(pctx);
  const s = await look(q);
  const under = await q.evaluate(() => { const l = document.querySelector('.wp-santa.is-panel').getBoundingClientRect(), e = document.querySelector('.wp-panel .wp-examples').getBoundingClientRect(); return l.top >= e.bottom && l.height >= 44; });
  ok(s.lines === 1 && s.where === 'panel' && under && SANTA_PAGES.includes(s.href), 'on a phone in December: the line is under the examples, in the panel, 44 px tall or more', `${s.href}`);
  await pctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
