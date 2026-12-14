// Proof of "Limited quantities" on the percentage wheel, in a real browser.
//
//   node scripts/check-weighted-stock-ui.mjs <base url> [route]
//   e.g. node scripts/check-weighted-stock-ui.mjs http://127.0.0.1:8834 /tirage-au-sort-pondere
//
// Needs Playwright and Chrome (set PLAYWRIGHT to the module's path if it is not
// installed in the project) and Node 22.18+ (it reads the words of the route's
// language in src/i18n/weightedWords.ts). Any of the six pages. What it checks:
//  1. Off by default: a new visitor sees the tool as it was (the four names,
//     no quantity column); the switch waits in "More options".
//  2. The keyboard: Tab reaches the switch, Space turns it on; Tab goes from a
//     name to its quantity, then to its percentage; Enter goes down the column
//     of quantities. Each field has its own name, read aloud, and its word over
//     the column.
//  3. Spun until one prize runs out: each ticket says what is left; the slice
//     under the pointer is the winner, even the one that has just run out;
//     once the ticket is closed that slice has left the wheel (its colour is
//     nowhere on it), the list shows it sold out with 0, and the chances of
//     the others are their percentages over their total (bars, simulator).
//  4. Odds hidden: the slices still look equal and the caption stays true
//     (weighted, then equal once the slices left have the same chance); odds
//     shown: the slices are sized by the recomputed chances and the ticket
//     prints the recomputed chance.
//  5. Spun until nothing is left: as many wins as the stock held; the calm
//     message on the dimmed wheel; the launch button and a click on the wheel
//     spin nothing, ask nothing, and give the focus to "Reset quantities";
//     the reset refills every stock to the numbers typed, and Undo works.
//  6. Several winners in one draw: never more than the stock, nor more of a
//     slice than it has left.
//  7. Reload: the stock is kept (what is left, the switch).
//  8. Links: one made with quantities opens with the quantities typed (full,
//     never what was left), by the link that carries the list and by the
//     short link (its server answered here by the script); old links, and
//     lists saved before the quantities, open exactly as before.
//  9. A phone (390 × 844, touch): the quantity fields are 44 px and more, the
//     message shows where the wheel is, the reset works by touch.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [base = 'http://127.0.0.1:8834', route = '/tirage-au-sort-pondere'] = process.argv.slice(2);
let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
// The words of the page's language, as the page writes them.
const LANG_OF = { '/tirage-au-sort-pondere': 'fr', '/weighted-random-picker': 'en', '/ruleta-con-porcentajes': 'es', '/roleta-com-porcentagem': 'pt', '/gluecksrad-mit-prozent': 'de', '/ruota-con-percentuali': 'it' };
const { WEIGHTED_WORDS } = await import(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/i18n/weightedWords.ts')).href);
const L = WEIGHTED_WORDS[LANG_OF[route.split('?')[0]] ?? 'fr'];
const leftWords = (n) => (n === 0 ? L.lastOne : L.leftN(n));

let failed = 0;
const ok = (cond, label, detail = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!cond) failed++; };
const browser = await chromium.launch({ executablePath: exe });
const url = base + route + (route.includes('?') ? '&' : '?') + 'idle=1';
const desk = (opts = {}) => browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', ...opts });
const phone = () => browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });

async function open(ctx, address = url) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error', String(e).slice(0, 200)));
  await p.goto(address, { waitUntil: 'load' });
  await p.waitForSelector('.wp-switch input', { timeout: 15000 });
  await p.waitForTimeout(900);
  return p;
}
const click = (p, sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length > 0) ?? document.querySelector(s); if (!e) throw new Error('no ' + s); e.click(); }, sel);
const clickText = (p, sel, text) => p.evaluate(([s, t]) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length > 0 && x.textContent.trim() === t); if (!e) throw new Error(`no ${s} "${t}"`); e.click(); }, [sel, text]);
const rows = (p) => p.evaluate(() => [...document.querySelectorAll('.wp-row')].map((r) => ({
  name: r.querySelector('.wp-name').value,
  qty: r.querySelector('.wp-qty')?.value ?? null,
  pct: Number(r.querySelector('.wp-num input').value.replace(',', '.')),
  out: r.classList.contains('is-out'),
  tag: r.querySelector('.wp-out-tag')?.textContent ?? null,
  p: parseFloat(getComputedStyle(r).getPropertyValue('--p')),
  paint: getComputedStyle(r).getPropertyValue('--c').trim(),
})));
const panel = (p) => p.evaluate(() => ({
  stockTotal: document.querySelector('.wp-sum-stock > span')?.textContent ?? null,
  note: document.querySelector('.wp-stock-note')?.textContent ?? null,
  refill: !!document.querySelector('.wp-tools .wp-refill'),
  gone: !!document.querySelector('.wp-views.is-gone .wp-gone'),
  cap: document.querySelector('.wp-odds-cap')?.textContent ?? null,
  weighted: document.querySelector('.wp-odds-cap')?.classList.contains('is-weighted') ?? null,
  on: document.querySelector('.wp-stock-opt input')?.checked ?? null,
}));
async function pasteList(p, text) {
  await click(p, '.wp-io-btn');
  await click(p, '.wp-menu [role="menuitem"]');
  await p.fill('.wp-paste textarea', text);
  await click(p, '.wp-paste .wp-btn.is-solid');
  await p.waitForTimeout(300);
}
async function stockOn(p) {
  if (!(await p.evaluate(() => !!document.querySelector('.wp-more-body')))) await click(p, '.wp-more');
  if (!(await p.evaluate(() => document.querySelector('.wp-stock-opt input').checked))) await click(p, '.wp-stock-opt input');
  await p.waitForTimeout(250);
}
async function setQty(p, values) {
  const ids = await p.evaluate(() => [...document.querySelectorAll('.wp-row .wp-qty')].map((i) => i.dataset.qty));
  for (let k = 0; k < values.length; k++) await p.fill(`.wp-qty[data-qty="${ids[k]}"]`, values[k] === null ? '' : String(values[k]));
  await p.evaluate(() => document.activeElement?.blur());
  await p.waitForTimeout(250);
}
/** One spin, read before the ticket is closed: the ticket, and the slice under the pointer. */
async function spin(p, launch = '.ws-launch-desk .btn-launch') {
  await click(p, launch);
  await p.waitForSelector('.ws-result .ticket-main', { timeout: 30000 });
  await p.waitForTimeout(350);
  const t = await p.evaluate(() => ({
    names: [...document.querySelectorAll('.ws-result .ticket-list li')].map((li) => li.textContent.trim()).concat([...document.querySelectorAll('.ws-result .ticket-name')].map((e) => e.textContent.trim())),
    note: document.querySelector('.ws-result .ticket-note')?.textContent ?? '',
  }));
  t.under = await wheelColours(p, true);
  return t;
}
async function closeTicket(p) {
  await p.keyboard.press('Escape');
  await p.waitForSelector('.ws-result', { state: 'detached', timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(400);
}
/** The colours on the wheel, read on its own canvas: under the pointer (`pointer`) or all round, with their share of the angles. */
const wheelColours = (p, pointer = false) => p.evaluate((pointer) => {
  const probe = document.createElement('span');
  document.body.appendChild(probe);
  const rgb = (c) => { probe.style.color = c; return getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number); };
  const rs = [...document.querySelectorAll('.wp-row')];
  const paints = rs.map((r) => rgb(getComputedStyle(r).getPropertyValue('--c').trim()));
  probe.remove();
  const cv = document.querySelector('canvas.wheel-face');
  const g = cv.getContext('2d');
  const cx = cv.width / 2, cy = cv.height / 2, R = Math.min(cv.width, cv.height) / 2;
  const nearest = (d) => { let best = -1, dist = 1e9; paints.forEach((c, i) => { const q = (c[0] - d[0]) ** 2 + (c[1] - d[1]) ** 2 + (c[2] - d[2]) ** 2; if (q < dist) { dist = q; best = i; } }); return dist < 50 * 50 ? best : -1; };
  if (pointer) {
    const votes = paints.map(() => 0);
    for (let a = -5; a <= 5; a++) for (let rr = 0.42; rr <= 0.9; rr += 0.04) {
      const d = g.getImageData(Math.round(cx + rr * R * Math.cos((a * Math.PI) / 180)), Math.round(cy + rr * R * Math.sin((a * Math.PI) / 180)), 1, 1).data;
      const k = nearest(d); if (k >= 0) votes[k]++;
    }
    return rs[votes.indexOf(Math.max(...votes))]?.querySelector('.wp-name').value ?? null;
  }
  // all round: 360 angles, a vote per angle over a few radii (letters and lines are out-voted)
  const share = {};
  let counted = 0;
  for (let a = 0; a < 360; a++) {
    const votes = paints.map(() => 0);
    for (let rr = 0.5; rr <= 0.86; rr += 0.06) {
      const d = g.getImageData(Math.round(cx + rr * R * Math.cos((a * Math.PI) / 180)), Math.round(cy + rr * R * Math.sin((a * Math.PI) / 180)), 1, 1).data;
      const k = nearest(d); if (k >= 0) votes[k]++;
    }
    const top = votes.indexOf(Math.max(...votes));
    if (votes[top] > 0) { const n = rs[top].querySelector('.wp-name').value; share[n] = (share[n] ?? 0) + 1; counted++; }
  }
  for (const k of Object.keys(share)) share[k] = Math.round((share[k] / counted) * 1000) / 1000;
  return share;
}, pointer);
const near = (a, b, tol) => Math.abs(a - b) <= tol;
/** Where the wheel stands, to the hundredth of a pixel. */
const wheelBox = (p) => p.evaluate(() => { const r = document.querySelector('.wheel-root').getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 100) / 100).join(' '); });

// ── 1. Off by default ───────────────────────────────────────────────────────
console.log(`\n${url}\n\n1. Off by default`);
{
  const ctx = await desk();
  const p = await open(ctx);
  const r = await rows(p);
  ok(JSON.stringify(r.map((x) => [x.name, x.pct])) === JSON.stringify([['Louise', 40], ['Gabriel', 30], ['Olivia', 20], ['Liam', 10]]), 'the default wheel is still Louise 40 %, Gabriel 30 %, Olivia 20 %, Liam 10 %');
  ok(r.every((x) => x.qty === null) && !(await p.evaluate(() => document.querySelector('.wp-cols, .wp-sum-stock, .wp-stock-note, .wp-more-mark'))), 'no quantity column, no stock in the total line, no mark on "More options"');
  await click(p, '.wp-more');
  await p.waitForTimeout(200);
  const sw = await p.evaluate(() => { const i = document.querySelector('.wp-stock-opt input'); return i ? { role: i.getAttribute('role'), on: i.checked, label: i.closest('label').textContent.trim() } : null; });
  ok(!!sw && sw.role === 'switch' && sw.on === false, 'the switch is in "More options", off', sw ? sw.label : 'missing');
  await ctx.close();
}

// ── 2. The keyboard ─────────────────────────────────────────────────────────
console.log('\n2. The keyboard path');
{
  const ctx = await desk();
  const p = await open(ctx);
  await pasteList(p, 'Gros lot 50 %\nBon d’achat 25 %\nBonbons 25 %');
  await p.evaluate(() => document.querySelector('.wp-more').focus());
  await p.keyboard.press('Enter');
  await p.waitForTimeout(200);
  await p.keyboard.press('Tab');
  const onSwitch = await p.evaluate(() => document.activeElement === document.querySelector('.wp-stock-opt input'));
  ok(onSwitch, 'Tab from "More options" lands on the switch');
  const ring = await p.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; });
  ok(ring, 'the switch shows a focus ring');
  await p.keyboard.press('Space');
  await p.waitForTimeout(250);
  let s = await panel(p);
  ok(s.on === true, 'Space turns it on');
  const fields = await p.evaluate(() => ({
    n: document.querySelectorAll('.wp-row .wp-qty').length,
    head: document.querySelector('.wp-cols')?.textContent ?? null,
    names: [...document.querySelectorAll('.wp-row .wp-qty')].map((i) => i.getAttribute('aria-label')),
    help: [...document.querySelectorAll('.wp-row .wp-qty')].every((i) => (i.getAttribute('aria-describedby') ?? '').split(' ').some((id) => document.getElementById(id)?.textContent.length > 5)),
    empty: [...document.querySelectorAll('.wp-row .wp-qty')].every((i) => i.value === '' && i.placeholder === '∞'),
  }));
  ok(fields.n === 3 && fields.head === L.qtyHead && fields.names[0] === L.qtyAria('Gros lot') && fields.help && fields.empty,
    'each line gets its quantity field, empty (no limit), named aloud, with its word over the column', `${fields.names.join(' · ')}; over the column: ${fields.head}`);
  // Tab from a name goes to its quantity, then to its percentage
  await p.focus('.wp-row:nth-child(1) .wp-name');
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement?.classList.contains('wp-qty') && document.activeElement.closest('.wp-row') === document.querySelector('.wp-row:nth-child(1)')), 'Tab from a name lands on its quantity');
  await p.keyboard.type('2');
  await p.keyboard.press('Enter');
  ok(await p.evaluate(() => document.activeElement?.classList.contains('wp-qty') && document.activeElement.closest('.wp-row') === document.querySelector('.wp-row:nth-child(2)')), 'Enter goes down the column of quantities');
  await p.keyboard.type('1');
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => !!document.activeElement?.closest('.wp-num')), 'Tab from a quantity lands on the percentage');
  await p.focus('.wp-row:nth-child(3) .wp-qty');
  await p.keyboard.press('ArrowUp');
  await p.keyboard.press('ArrowUp');
  await p.keyboard.press('ArrowDown');
  await p.evaluate(() => document.activeElement.blur());
  await p.waitForTimeout(200);
  const r = await rows(p);
  s = await panel(p);
  ok(JSON.stringify(r.map((x) => x.qty)) === JSON.stringify(['2', '1', '1']) && s.stockTotal === '4', 'typed 2 and 1, the arrows made 1: the total line says 4 in stock', `${r.map((x) => x.qty).join(' · ')}; total ${s.stockTotal}`);
  // 0 is not a quantity: the field goes back to what it had
  await p.fill('.wp-row:nth-child(2) .wp-qty', '0');
  await p.evaluate(() => document.activeElement.blur());
  await p.waitForTimeout(150);
  ok((await rows(p))[1].qty === '1', 'a 0 typed is not taken (an integer of 1 or more, or empty)');
  await ctx.close();
}

// ── 3–5. Spun until one runs out, then until nothing is left ────────────────
console.log('\n3–4. Spun until one prize runs out; the odds hidden, then shown');
{
  const ctx = await desk();
  const p = await open(ctx);
  const box0 = await wheelBox(p);
  await pasteList(p, 'Gros lot 50 %\nBon d’achat 25 %\nBonbons 25 %');
  await stockOn(p);
  await setQty(p, [2, 1, 1]);
  const box1 = await wheelBox(p);
  const total = 4;
  const typed = [2, 1, 1];
  let wins = 0, landed = 0, notesOk = 0, firstOut = null;
  const left = { 'Gros lot': 2, 'Bon d’achat': 1, Bonbons: 1 };
  while (wins < 10) {
    const before = await rows(p);
    if (before.every((x) => x.out)) break;
    const t = await spin(p);
    wins++;
    const name = t.names[0];
    if (t.under === name) landed++; else console.log(`      spin ${wins}: ticket "${name}", under the pointer "${t.under}"`);
    left[name]--;
    const want = leftWords(left[name]);
    if (t.note.split('\n')[0] === want) notesOk++; else console.log(`      spin ${wins}: note "${t.note}", expected "${want}"`);
    const during = await rows(p);
    if (!firstOut && during.some((x) => x.out)) {
      firstOut = during.find((x) => x.out).name;
      // while the ticket is open the wheel still shows the slice that has just run out (under the pointer: checked above)
      await closeTicket(p);
      const after = await rows(p);
      const s = await panel(p);
      const onWheel = await wheelColours(p);
      const ins = after.filter((x) => !x.out);
      const sum = ins.reduce((a, x) => a + x.pct, 0);
      ok(!(firstOut in onWheel) && ins.every((x) => x.name in onWheel), `"${firstOut}" ran out: once the ticket is closed it has left the wheel; the others are on it`, JSON.stringify(onWheel));
      const outRow = after.find((x) => x.name === firstOut);
      ok(outRow.out && outRow.qty === '0' && outRow.tag === L.soldOut, 'it stays in the list, greyed, sold out, with 0', `${outRow.name}: ${outRow.qty}, "${outRow.tag}"`);
      ok(after.every((x) => (x.out ? x.p === 0 : near(x.p, (x.pct / sum) * 100, 0.01))), 'the chance bars of the others are their percentages over their total', after.map((x) => `${x.name} ${x.p.toFixed(2)} %`).join(' · '));
      ok(s.note === L.recomputed && s.refill, 'one line under the total says so; "Reset quantities" is offered', s.note ?? '');
      // 4. odds hidden: equal-looking slices, a true caption; odds shown: slices sized by the recomputed chances
      const equalLeft = ins.every((x) => x.pct === ins[0].pct);
      const shares = Object.values(onWheel);
      ok(shares.every((v) => near(v, 1 / ins.length, 0.03)), `odds hidden: the ${ins.length} slices left look equal`, JSON.stringify(onWheel));
      ok(s.weighted === !equalLeft, `the caption stays true: "${s.cap}"`, equalLeft ? 'the slices left have the same chance' : 'the slices left differ');
      await click(p, '.wp-switch input');
      await p.waitForTimeout(500);
      const shown = await wheelColours(p);
      ok(ins.every((x) => near(shown[x.name] ?? 0, x.pct / sum, 0.03)), 'odds shown: each slice is sized by its recomputed chance', ins.map((x) => `${x.name} ${((shown[x.name] ?? 0) * 100).toFixed(1)} % (${((x.pct / sum) * 100).toFixed(1)} %)`).join(' · '));
      // the simulator: 10 000 draws of the next spin, against the recomputed chances
      await click(p, '.wp-viewseg [role="tab"]:nth-child(3)');
      await p.waitForTimeout(200);
      await click(p, '.wp-sim .wp-btn');
      await p.waitForSelector('.wp-sim-out', { timeout: 10000 });
      const sim = await p.evaluate(() => [...document.querySelectorAll('.wp-sim-out li')].map((li) => [li.querySelector('.wp-sim-name').textContent.trim(), Number(li.querySelector('.wp-sim-nums small').textContent.replace(/[^\d]/g, ''))]));
      ok(sim.length === ins.length && sim.every(([n, e]) => near(e, Math.round((ins.find((x) => x.name === n).pct / sum) * 10000), 1)), 'the simulator expects the recomputed chances (the slice gone is not drawn)', sim.map(([n, e]) => `${n} ${e}`).join(' · '));
      await click(p, '.wp-viewseg [role="tab"]:nth-child(1)');
      await p.waitForTimeout(200);
      // one spin with the odds shown: the ticket prints the recomputed chance
      const t2 = await spin(p);
      wins++;
      const won = ins.find((x) => x.name === t2.names[0]);
      left[won.name]--;
      if (t2.under === won.name) landed++;
      if (t2.note.split('\n')[0] === leftWords(left[won.name])) notesOk++;
      const chance = ((won.pct / sum) * 100).toLocaleString(L.locale, { maximumFractionDigits: 1 });
      ok(t2.under === won.name && t2.note.split('\n')[1] === L.chanceNote(`${chance}${L.pct}`), 'odds shown: the ticket prints the recomputed chance, under what is left', t2.note.replace('\n', ' / '));
      await click(p, '.wp-switch input');
      await p.waitForTimeout(300);
    }
    await closeTicket(p);
  }
  ok(landed === wins, 'every ticket names the slice under the pointer, the one that has just run out included', `${landed}/${wins}`);
  console.log('\n5. Spun until nothing is left');
  const r = await rows(p);
  const s = await panel(p);
  ok(wins === total, `as many wins as the stock held (${total})`, `${wins} spins`);
  ok(notesOk === wins, `each ticket said what was left of that prize ("${L.leftN(2)}", "${L.lastOne}")`, `${notesOk}/${wins}`);
  ok(r.every((x) => x.out && x.qty === '0') && s.gone && s.stockTotal === '0', 'everything sold out: the wheel shows the calm message, the total line 0');
  const card = await p.evaluate(() => ({ title: document.querySelector('.wp-gone-title')?.textContent, button: document.querySelector('.wp-gone-btn')?.textContent.trim(), note: document.querySelector('.wp-stock-note')?.textContent }));
  ok(card.title === L.allGone && card.button === L.refill, `its words: "${L.allGone}", "${L.refill}"`, JSON.stringify(card));
  const box2 = await wheelBox(p);
  ok(box0 === box1 && box1 === box2, 'the wheel has not moved by a hundredth of a pixel: quantities off, on, nothing left', box2);
  // the launch button: no spin, no confirm window; it explains and gives the focus to the reset
  let dialogs = 0;
  p.on('dialog', (d) => { dialogs++; d.dismiss(); });
  await p.focus('.ws-launch-desk .btn-launch');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(1600);
  let st = await p.evaluate(() => ({ ticket: !!document.querySelector('.ws-result'), spinning: document.querySelector('.ws-launch-desk .btn-launch')?.disabled, focus: document.activeElement?.classList.contains('wp-gone-btn'), dlg: !!document.querySelector('dialog[open]') }));
  ok(!st.ticket && !st.spinning && st.focus && !st.dlg && dialogs === 0, 'the launch button (Enter): nothing spins, nothing asks; the focus goes to "Reset quantities"', JSON.stringify(st));
  await p.evaluate(() => document.querySelector('.ws-launch-desk .btn-launch').focus());
  // a click on the wheel itself, away from the card
  const box = await p.evaluate(() => { const r = document.querySelector('canvas.wheel-face').getBoundingClientRect(); return { x: r.left + r.width * 0.2, y: r.top + r.height * 0.5 }; });
  await p.mouse.click(box.x, box.y);
  await p.waitForTimeout(1600);
  st = await p.evaluate(() => ({ ticket: !!document.querySelector('.ws-result'), focus: document.activeElement?.classList.contains('wp-gone-btn') }));
  ok(!st.ticket && st.focus && dialogs === 0, 'a click on the wheel: the same', JSON.stringify(st));
  // the reset, by the keyboard: back to the numbers typed, the focus back on the launch button
  await p.keyboard.press('Enter');
  await p.waitForTimeout(400);
  let after = await rows(p);
  let s2 = await panel(p);
  const toast = await p.evaluate(() => document.querySelector('.wp-toast')?.textContent ?? '');
  ok(JSON.stringify(after.map((x) => Number(x.qty))) === JSON.stringify(typed) && after.every((x) => !x.out) && !s2.gone && s2.stockTotal === '4' && !s2.refill,
    'Enter on "Reset quantities": every stock back to the number typed, the wheel back', after.map((x) => `${x.name} ${x.qty}`).join(' · '));
  ok(await p.evaluate(() => document.activeElement?.classList.contains('btn-launch')), 'the focus goes back to the launch button');
  const onWheel = await wheelColours(p);
  ok(after.every((x) => x.name in onWheel), 'every slice is on the wheel again', JSON.stringify(onWheel));
  ok(toast.includes(L.refilled) && toast.includes(L.undo), 'the reset says so and offers Undo (no confirm window)', toast);
  await click(p, '.wp-toast button');
  await p.waitForTimeout(300);
  s2 = await panel(p);
  ok(s2.gone && (await rows(p)).every((x) => x.out), 'Undo brings back the state before the reset');
  await p.focus('.wp-tools .wp-refill');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(300);
  ok(!(await panel(p)).gone && await p.evaluate(() => document.activeElement?.classList.contains('btn-launch')), 'the reset is also among the list\'s tools; used, it leaves, and the focus goes to the launch button');
  await ctx.close();
}

// ── 6. Several winners ──────────────────────────────────────────────────────
console.log('\n6. Several winners in one draw');
{
  const ctx = await desk();
  const p = await open(ctx);
  await pasteList(p, 'A 70 %\nB 20 %\nC 10 %');
  await stockOn(p);
  await setQty(p, [1, 2, 3]);
  for (let k = 0; k < 9; k++) await click(p, '.wp-opt .stepper button:last-child');
  const n = await p.evaluate(() => Number(document.querySelector('.wp-opt .stepper-value').textContent));
  const plus = await p.evaluate(() => document.querySelector('.wp-opt .stepper button:last-child').disabled);
  const note = await p.evaluate(() => document.querySelector('.wp-opt-note')?.textContent ?? '');
  ok(n === 6 && plus, 'the number of winners stops at the stock left (6), not at the number of slices (3)', `${n}; ${note}`);
  const t = await spin(p);
  const count = {};
  t.names.forEach((x) => { count[x] = (count[x] ?? 0) + 1; });
  ok(t.names.length === 6 && count.A === 1 && count.B === 2 && count.C === 3, 'one draw of 6: each slice exactly its stock, never more', t.names.join(', '));
  await closeTicket(p);
  ok((await rows(p)).every((x) => x.out) && (await panel(p)).gone, 'and nothing is left after it');
  // with the stock back and 4 winners asked: 4, then the 2 left, never one over its stock
  await click(p, '.wp-tools .wp-refill');
  await p.waitForTimeout(300);
  await click(p, '.wp-opt .stepper button:first-child');
  await click(p, '.wp-opt .stepper button:first-child');
  const sizes = [];
  let over = 0;
  for (let k = 0; k < 4; k++) {
    const before = Object.fromEntries((await rows(p)).map((x) => [x.name, Number(x.qty)]));
    const tt = await spin(p);
    const c = {};
    tt.names.forEach((x) => { c[x] = (c[x] ?? 0) + 1; });
    if (Object.entries(c).some(([k2, v]) => v > before[k2])) over++;
    sizes.push(tt.names.length);
    await closeTicket(p);
    if ((await panel(p)).gone) break;
  }
  ok(over === 0 && sizes.join() === '4,2', 'draws of 4 from the stock: 4 winners, then the 2 left; no slice over its stock', `draws of ${sizes.join(', then ')}`);
  await ctx.close();
}

// ── 7. Reload ───────────────────────────────────────────────────────────────
console.log('\n7. Reload');
{
  const ctx = await desk();
  const p = await open(ctx);
  await pasteList(p, 'Gros lot 10 %\nBon d’achat 45 %\nBonbons 45 %');
  await stockOn(p);
  await setQty(p, [1, 5, 50]);
  await spin(p);
  await closeTicket(p);
  const before = await rows(p);
  await p.reload({ waitUntil: 'load' });
  await p.waitForTimeout(1300);
  const after = await rows(p);
  const s = await panel(p);
  ok(JSON.stringify(after.map((x) => [x.name, x.qty, x.out])) === JSON.stringify(before.map((x) => [x.name, x.qty, x.out])) && s.on !== false,
    'reloaded: the same stock (what is left), the switch still on', after.map((x) => `${x.name} ${x.qty}`).join(' · '));
  // the list as a file: two more columns, the quantity typed and what is left
  await click(p, '.wp-io-btn');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 10000 }), click(p, '.wp-menu [role="menuitem"]:last-child')]);
  const csv = fs.readFileSync(await dl.path(), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const sep = csv[0].includes(';') ? ';' : ',';
  const head = csv[0].split(sep).map((h) => h.replace(/^"|"$/g, ''));
  const tail = csv.slice(1).map((r) => r.split(sep).slice(-2).join(' / '));
  ok(head.slice(-2).join() === L.csvQty.join() && tail.join(' · ') === after.map((x) => `${({ 'Gros lot': 1, 'Bon d’achat': 5, Bonbons: 50 })[x.name]} / ${x.qty}`).join(' · '),
    'the list as a CSV file gets the two columns: the quantity typed, what is left', `${head.slice(-2).join(', ')}: ${tail.join(' · ')}`);
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('rwp:weighted-pro:v1')));
  ok(saved.stock === true && saved.items.every((i, k) => i.qty === [1, 5, 50][k]), 'kept on the device with the list: the quantities typed and what is left', JSON.stringify(saved.items.map((i) => [i.qty, i.left])));
  await ctx.close();
  // the "Prizes" example carries its quantities; the default list is untouched
  const ctx2 = await desk();
  const q = await open(ctx2);
  await clickText(q, '.wp-board .wp-examples button', L.exPrizes);
  await q.waitForTimeout(300);
  const ex = await rows(q);
  ok(ex.length === 4 && JSON.stringify(ex.map((x) => x.qty)) === JSON.stringify(['1', '5', '20', '']) && (await panel(q)).on !== false,
    `one tap on "${L.exPrizes}": the prizes with their quantities (1, 5, 20, no limit on the last), the switch on`, ex.map((x) => `${x.name} ×${x.qty || '∞'}`).join(' · '));
  await clickText(q, '.wp-board .wp-examples button', L.exNames);
  await q.waitForTimeout(300);
  ok((await rows(q)).every((x) => x.qty === null), `"${L.exNames}": the names, without quantities`);
  await ctx2.close();
}

{
  // A spin started from a quantity field (Ctrl+Enter): the field, left without a blur, then
  // shows the stock the spin has just taken one from. ("Un" has 99.99 % of the chances.)
  const ctx = await desk();
  const p = await open(ctx);
  await pasteList(p, 'Un 99.99 %\nDeux 0.01 %');
  await stockOn(p);
  await setQty(p, [5, 5]);
  await p.focus('.wp-row:nth-child(1) .wp-qty');
  await p.keyboard.press('Control+Enter');
  await p.waitForSelector('.ws-result .ticket-main', { timeout: 30000 });
  await p.waitForTimeout(300);
  const won = await p.evaluate(() => document.querySelector('.ws-result .ticket-name')?.textContent.trim());
  const shown = (await rows(p)).map((x) => x.qty);
  const want = won === 'Un' ? ['4', '5'] : ['5', '4'];
  ok(JSON.stringify(shown) === JSON.stringify(want), 'Ctrl+Enter from a quantity field spins; afterwards that field shows the stock less the win', `${won} won; ${shown.join(' · ')}`);
  await ctx.close();
}

// ── 8. Links ────────────────────────────────────────────────────────────────
console.log('\n8. Links');
{
  const enc = (o) => Buffer.from(encodeURIComponent(JSON.stringify(o))).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  // Made with quantities, one already won. The short link needs the site's database: here
  // the script answers for it (what it is sent is kept and given back); without it, the
  // window gives the link that carries the list.
  let stored = null;
  const share = async (withServer) => {
    const ctx = await desk();
    if (withServer) await ctx.route('**/rest/v1/rpc/create_shared_wheel', async (r) => { stored = r.request().postDataJSON(); await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify('AbCdEfGh12') }); });
    const p = await open(ctx);
    await pasteList(p, 'Gros lot 10 %\nBon d’achat 45 %\nBonbons 45 %');
    await stockOn(p);
    await setQty(p, [1, 5, null]);
    await spin(p);
    await closeTicket(p);
    await click(p, '.ws-acts-desk [data-act="share"]');
    const link = await p.waitForFunction((w) => { const v = [...document.querySelectorAll('.share-dlg input')].map((i) => i.value).find((x) => x.includes(w)); return v || false; }, withServer ? '/w/' : '#s=', { timeout: 20000 }).then((h) => h.jsonValue()).catch(() => null);
    await ctx.close();
    return link;
  };
  const short = await share(true);
  const long = await share(false);
  ok(!!stored && JSON.stringify(stored.p_settings.q) === JSON.stringify([1, 5, 0]) && stored.p_entries.every((e) => Object.keys(e).every((k) => k === 'n' || k === 'w')),
    'the short link stores the quantities typed in its settings, one per entry (0: no limit); its entries keep only a name and a weight', stored ? JSON.stringify(stored.p_settings) : 'no request');
  const check = async (address, label, mock) => {
    const c = await desk();
    if (mock) await c.route('**/rest/v1/rpc/get_shared_wheel', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mock) }));
    const r = await open(c, address);
    await r.waitForTimeout(500);
    const got = await rows(r);
    const s = await panel(r);
    await c.close();
    return { got, s, label };
  };
  if (long) {
    const { got } = await check(base + new URL(long).pathname + '?idle=1' + new URL(long).hash);
    ok(JSON.stringify(got.map((x) => x.qty)) === JSON.stringify(['1', '5', '']) && got.every((x) => !x.out), 'the link that carries the list: the quantities typed, full (never what was left)', got.map((x) => `${x.name} ${x.qty || '∞'}`).join(' · '));
  } else ok(false, 'the share window gives a link that carries the list');
  if (short && stored) {
    const { got } = await check(`${base}${route}?w=AbCdEfGh12&idle=1`, 'short', { id: 'AbCdEfGh12', title: '', entries: stored.p_entries, settings: stored.p_settings, lang: 'fr' });
    ok(JSON.stringify(got.map((x) => x.qty)) === JSON.stringify(['1', '5', '']) && got.every((x) => !x.out), 'the short link: the same quantities, full', got.map((x) => `${x.name} ${x.qty || '∞'}`).join(' · '));
  } else ok(false, 'the share window gives a short link');
  // links and lists from before: exactly as before
  const old = await check(url + '#s=' + enc({ i: [['Alice', 3], ['Bob', 1], ['Carol', 1]], w: 1, p: 0, o: 1 }));
  ok(JSON.stringify(old.got.map((x) => [x.name, x.pct, x.qty])) === JSON.stringify([['Alice', 60], ['Bob', 20], ['Carol', 20]].map((x) => [...x, null])) && !(await Promise.resolve(old.s.stockTotal)),
    'an old link (no quantities): the list as before, no quantity column', old.got.map((x) => `${x.name} ${x.pct}`).join(' · '));
  const oldShort = await check(`${base}${route}?w=OldOld1234&idle=1`, 'old short', { id: 'OldOld1234', title: '', entries: [{ n: 'Alice', w: 60 }, { n: 'Bob', w: 40 }], settings: { p: route, wc: 1, pm: 1, od: 0 }, lang: 'fr' });
  ok(JSON.stringify(oldShort.got.map((x) => [x.name, x.pct, x.qty])) === JSON.stringify([['Alice', 60, null], ['Bob', 40, null]]), 'an old short link: as before', oldShort.got.map((x) => `${x.name} ${x.pct}`).join(' · '));
  const c = await desk();
  await c.addInitScript(() => { try { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('rwp:weighted-pro:v1', JSON.stringify({ items: [{ name: 'Alice', weight: 50 }, { name: 'Bob', weight: 50 }], winnersCount: 1, pctMode: true })); } } catch { /* */ } });
  const r = await open(c);
  const got = await rows(r);
  ok(JSON.stringify(got.map((x) => [x.name, x.pct, x.qty])) === JSON.stringify([['Alice', 50, null], ['Bob', 50, null]]), 'a list saved before the quantities: as before');
  await c.close();
}

// ── 9. A phone ──────────────────────────────────────────────────────────────
console.log('\n9. A phone, 390 × 844, touch');
{
  const ctx = await phone();
  const p = await open(ctx);
  await pasteList(p, 'Gros lot 50 %\nBonbons 50 %');
  await stockOn(p);
  await setQty(p, [1, 1]);
  const sizes = await p.evaluate(() => [...document.querySelectorAll('.wp-row .wp-qty')].map((i) => { const r = i.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  const sw = await p.evaluate(() => { const r = document.querySelector('.wp-stock-opt').getBoundingClientRect(); return Math.round(r.height); });
  ok(sizes.every(([w, h]) => w >= 44 && h >= 44) && sw >= 44, 'the quantity fields and the switch\'s line are 44 px and more', `${sizes.map((x) => x.join('×')).join(', ')}; switch line ${sw} px`);
  const font = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.wp-qty')).fontSize));
  ok(font >= 16, 'the field is at 16 px (no zoom on iOS)', `${font} px`);
  await p.tap('.ws-launch-mobile .btn-launch');
  await p.waitForSelector('.ws-result .ticket-main', { timeout: 30000 });
  await p.waitForTimeout(300);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(400);
  await p.tap('.ws-launch-mobile .btn-launch');
  await p.waitForSelector('.ws-result .ticket-main', { timeout: 30000 });
  await p.waitForTimeout(300);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  // nothing left: the tap on the launch button shows the message where the wheel is
  await p.tap('.ws-launch-mobile .btn-launch');
  await p.waitForTimeout(1200);
  const v = await p.evaluate(() => { const c = document.querySelector('.wp-gone-card')?.getBoundingClientRect(); return c ? { top: Math.round(c.top), bottom: Math.round(c.bottom), inView: c.top >= 0 && c.bottom <= window.innerHeight, ticket: !!document.querySelector('.ws-result'), focus: document.activeElement?.classList.contains('wp-gone-btn') } : null; });
  ok(!!v && v.inView && !v.ticket && v.focus, 'nothing left: a tap on the launch button shows the message in view, spins nothing, focuses the reset', JSON.stringify(v));
  const bh = await p.evaluate(() => Math.round(document.querySelector('.wp-gone-btn').getBoundingClientRect().height));
  await p.tap('.wp-gone-btn');
  await p.waitForTimeout(400);
  ok(bh >= 44 && !(await panel(p)).gone && (await rows(p)).every((x) => x.qty === '1'), 'the reset button (44 px and more) refills by touch', `${bh} px`);
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
