// Proof of the home tool's panel (HomepageIsland: the home in 22 languages
// and the elimination pages), in a real browser.
//
//   node scripts/check-home-panel.mjs <base url> [--only=twin,links,flow,phone] [--langs=fr,en,de,ru,ar,ja]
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
//  links  the link of the line of trust, on the 22 homes and the 6 elimination
//         pages: the method page in English, the page's own section on the
//         draw in the other languages (its id exists).
//  phone  390x844 with touch: no tab; the results come under the list after a
//         draw and stay reachable; the launch button and the tiles under the
//         wheel; targets of 44 px.
// Exit code 1 when a check fails.
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8833').replace(/\/$/, '');
const flag = (n, d) => { const f = args.find((x) => x.startsWith(`--${n}=`)); return f ? f.slice(n.length + 3) : d; };
const only = flag('only', 'twin,links,flow,phone').split(',');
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

// ── links: where the line of trust leads, on every page of the island ─────────
if (only.includes('links')) {
  console.log(`\n── links: the line of trust on the 22 homes and the 6 elimination pages, ${base}`);
  const ELIM = { en: '/elimination-wheel', fr: '/tirage-au-sort-par-elimination', es: '/ruleta-de-eliminacion', pt: '/roleta-de-eliminacao', de: '/gluecksrad-mit-ausscheiden', it: '/ruota-a-eliminazione' };
  const pages = [...Object.entries(HOMES), ...Object.entries(ELIM).map(([l, r]) => [`${l} (elim.)`, r])];
  const ctx = await browser.newContext({ viewport: { width: 1470, height: 830 } });
  const p = await ctx.newPage();
  const bad = [];
  for (const [lang, route] of pages) {
    await p.goto(`${base}${route}?idle=1`, { waitUntil: 'load' });
    await p.waitForSelector('.pn-trust a', { timeout: 15000 }).catch(() => {});
    const r = await p.evaluate(() => {
      const a = document.querySelector('.pn-trust a');
      const href = a?.getAttribute('href') ?? null;
      return { href, text: a?.textContent.trim(), target: href?.startsWith('#') ? !!document.getElementById(href.slice(1)) : null };
    });
    const good = lang === 'en' || lang === 'en (elim.)' ? r.href === '/how-the-wheel-works' : r.href === '#how-the-draw-works' && r.target === true;
    if (!good) bad.push(`${lang} ${route}: ${JSON.stringify(r)}`);
  }
  ok(bad.length === 0, `the line of trust leads to the method on ${pages.length} pages (English: its page; other languages: the section of the page on the draw)`, bad.join('; '));
  await ctx.close();
}

// ── flow ────────────────────────────────────────────────────────────────────
const FR = `${base}/tirage-au-sort?idle=1`;
const EIGHT = ['Maria', 'Muhammad', 'Ying', 'José', 'Anna', 'Wei', 'Fatima', 'John'];
async function page(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1470, height: 830 }, permissions: ['clipboard-read', 'clipboard-write'], ...opts });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error', String(e).slice(0, 200)));
  // a confirm window would be a failure: Clear acts at once and offers Undo
  p.on('dialog', async (d) => { ok(false, 'no confirm window', `${d.type()}: ${d.message()}`); await d.dismiss(); });
  await p.goto(opts.url || FR, { waitUntil: 'load' });
  await p.waitForSelector('.pn-field', { timeout: 15000 });
  await p.waitForTimeout(900);
  return { ctx, p };
}
const names = (p) => p.evaluate(() => document.querySelector('.pn-field').value.split('\n').map((s) => s.trim()).filter(Boolean));
const count = (p) => p.evaluate(() => Number(document.querySelector('.pn-count').textContent.replace(/\D/g, '')));
const visible = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'), sel);
const text = (p, sel) => p.evaluate((s) => document.querySelector(s)?.textContent.trim() ?? null, sel);
const launch = '.ws-launch-desk .btn-launch';
async function setList(p, list) {
  await p.click('.pn-field');
  await p.keyboard.press('Control+A');
  await p.keyboard.press('Delete');
  await p.keyboard.type(list.join('\n'));
  await p.waitForTimeout(150);
}
async function paste(p, clip) {
  await p.click('.pn-field');
  await p.keyboard.press('Control+A');
  await p.keyboard.press('Delete');
  await p.evaluate((t) => navigator.clipboard.writeText(t), clip);
  await p.keyboard.press('Control+V');
  await p.waitForTimeout(200);
}
/** Spins with the launch button and returns the name on the ticket (the ticket is then closed with Escape). */
async function spin(p) {
  await p.click(launch);
  await p.waitForSelector('.ws-result .ticket-name', { timeout: 20000 });
  await p.waitForTimeout(250);
  const n = await text(p, '.ws-result .ticket-name');
  await p.keyboard.press('Escape');
  await p.waitForSelector('.ws-result', { state: 'detached', timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(200);
  return n;
}
const moreOpen = (p) => p.evaluate(() => document.querySelector('.pn-more-btn').getAttribute('aria-expanded') === 'true');
async function setMore(p, open) {
  if ((await moreOpen(p)) !== open) { await p.click('.pn-more-btn'); await p.waitForTimeout(350); }
}
// (without the marks that keep "×10" left to right in Arabic)
const summary = (p) => p.evaluate(() => (document.querySelector('.pn-more-sum')?.textContent ?? '').replace(/[\u2066-\u2069]/g, '').trim());

if (only.includes('flow')) {
  console.log(`\n── flow: the panel in French, 1470x830, ${base}`);
  const { ctx, p } = await page({ reducedMotion: 'reduce' });

  // anatomy
  const shape = await p.evaluate(() => {
    const panel = document.querySelector('.home-ws > .ws-panel');
    const label = panel.querySelector('label.pn-label');
    return {
      parts: [...panel.children].map((c) => c.className.split(' ')[0]),
      tabs: panel.querySelectorAll('[role="tab"], [role="tablist"]').length,
      title: panel.querySelector('.pn-title')?.textContent.trim(),
      importText: panel.querySelector('.pn-head .pn-import')?.textContent.trim(),
      labelText: label?.textContent.trim(),
      labelFor: !!label && document.getElementById(label.htmlFor) === panel.querySelector('.pn-field'),
      filled: [...panel.querySelectorAll('button, a')].filter((b) => b.getClientRects().length && getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)' && /btn-launch/.test(b.className)).length,
      multiplierMenu: !!panel.querySelector('.ws-panel-foot [title="Nombre de tirages"]'),
      // (a computer with one wheel: the line of trust stands in the board's foot, hidden in the panel)
      trustHref: document.querySelector('.home-board .pn-trust a')?.getAttribute('href'),
      trustOnce: [...document.querySelectorAll('.pn-trust')].filter((t) => t.getClientRects().length).length,
      anchor: !!document.getElementById('how-the-draw-works'),
    };
  });
  ok(shape.parts.join() === 'ws-panel-head,ws-panel-body,ws-panel-foot', 'the panel keeps three parts: head, body, foot', shape.parts.join());
  ok(shape.tabs === 0, 'no tab left in the panel');
  ok(/^Entrées\s*8$/.test(shape.title), 'head: "Entrées" and the live count', shape.title);
  ok(shape.importText === 'Importer', 'head: Import is a word with its icon', shape.importText);
  ok(shape.labelText === 'Noms — un par ligne' && shape.labelFor, 'the list has a real label above it, tied to the field', shape.labelText);
  ok(shape.filled === 1, 'one filled button in the panel (the launch button)', String(shape.filled));
  ok(!shape.multiplierMenu, 'the x1 menu is no longer beside the launch button');
  ok(shape.trustHref === '#how-the-draw-works' && shape.anchor, 'the line of trust (in the board\'s foot) leads to the section on the draw, in French', shape.trustHref);
  ok(shape.trustOnce === 1, 'the line of trust is said once on the screen (the board\'s foot, not the panel too)', String(shape.trustOnce));
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.pn-results') ?? document.body).display === 'none' || !document.querySelector('.pn-results')), 'a computer with one wheel: no results in the panel (they are the board\'s)');

  // typing and pasting
  await setList(p, ['Alice', 'Bob', 'Chloé']);
  ok((await count(p)) === 3, 'typed names: the count follows', String(await count(p)));
  await paste(p, 'Ana, Ben, Cléo');
  ok((await count(p)) === 3, 'pasted with commas: three names', String(await count(p)));
  await paste(p, 'Dan; Eve; Fay; Gil');
  ok((await count(p)) === 4, 'pasted with semicolons: four names', String(await count(p)));
  await paste(p, 'Gus\t12\nHal\t7\nIda\t3');
  ok(JSON.stringify(await names(p)) === JSON.stringify(['Gus', 'Hal', 'Ida']), 'pasted spreadsheet cells (tabs): one name per row', JSON.stringify(await names(p)));
  await paste(p, 'Jo\nKim\nLou\nMax\n\n');
  ok((await count(p)) === 4, 'pasted with new lines: four names, blank lines ignored', String(await count(p)));

  // Shuffle, Sort
  await setList(p, EIGHT);
  const before = await names(p);
  let changed = false;
  for (let i = 0; i < 4 && !changed; i++) {
    await p.click('.pn-tools > button:nth-child(1)');
    await p.waitForTimeout(80);
    changed = JSON.stringify(await names(p)) !== JSON.stringify(before);
  }
  const after = await names(p);
  ok(changed && [...after].sort().join() === [...before].sort().join(), 'Shuffle: the same names in another order');
  const coll = new Intl.Collator('fr');
  await p.click('.pn-tools > button:nth-child(2)');
  await p.waitForTimeout(80);
  const az = await names(p);
  ok(JSON.stringify(az) === JSON.stringify([...EIGHT].sort(coll.compare)), 'Sort: A to Z', az.join(' '));
  await p.click('.pn-tools > button:nth-child(2)');
  await p.waitForTimeout(80);
  const za = await names(p);
  ok(JSON.stringify(za) === JSON.stringify([...EIGHT].sort(coll.compare).reverse()), 'Sort again: Z to A', za.join(' '));
  ok((await p.evaluate(() => document.querySelector('.pn-tools > button:nth-child(2)').getAttribute('title'))) === 'Trier A → Z', 'Sort says the order it will apply next');

  // Clear, then Undo
  await setList(p, EIGHT);
  await p.click('.pn-tools > button.is-clear');
  await p.waitForTimeout(150);
  ok((await count(p)) === 0 && (await names(p)).length === 0, 'Clear empties the list at once');
  ok(await visible(p, '.pn-toast'), 'then Undo is offered where the tools were', await text(p, '.pn-toast'));
  await p.click('.pn-toast button');
  await p.waitForTimeout(150);
  ok(JSON.stringify(await names(p)) === JSON.stringify(EIGHT), 'Undo brings the list back, in its order');
  ok(!(await visible(p, '.pn-toast')) && (await visible(p, '.pn-tools > button.is-clear')), 'and the tools come back');
  await p.click('.pn-tools > button.is-clear');
  await p.waitForTimeout(8600);
  ok(!(await visible(p, '.pn-toast')), 'Undo goes away by itself after a few seconds');
  await setList(p, EIGHT);

  // "Remove the winner after each draw": three spins
  const sw = '.pn-switch input[role="switch"]';
  ok((await text(p, '.pn-switch .pn-opt-label')) === 'Retirer le gagnant après chaque tirage', 'the one visible option says what it does, in the visitor\'s words');
  await p.click('.pn-switch');
  await p.waitForTimeout(150);
  ok(await p.isChecked(sw), 'the switch turns on');
  const gone = [];
  for (let i = 0; i < 3; i++) {
    const n = await spin(p);
    gone.push(n);
    const left = await names(p);
    ok(left.length === 7 - i && !left.includes(n), `spin ${i + 1}: ${n} leaves the list`, `${left.length} left`);
  }
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('rwp:elim:home') || '{}').on === true), 'the mode is kept on this device, as before');
  ok(await visible(p, '.pn-opts .pn-link'), 'the way back for the names out is offered', await text(p, '.pn-opts .pn-link'));
  await p.click('.pn-opts .pn-link');
  await p.waitForTimeout(200);
  ok((await names(p)).length === 8, 'the names out come back');
  await p.click('.pn-switch');
  await p.waitForTimeout(150);
  ok(!(await p.isChecked(sw)), 'the switch turns off');

  // More options
  ok(!(await moreOpen(p)) && !(await visible(p, '#home-more .seg')), 'More options is closed by default, its rows hidden');
  ok((await summary(p)) === '', 'closed, with everything at its default: no summary');
  await setMore(p, true);
  ok(await visible(p, '#home-more .seg'), 'More options opens');
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.pn-field'); await p.waitForTimeout(900);
  ok(await moreOpen(p), 'its open state is remembered');
  // Animation
  await p.click('#home-more [role="radiogroup"][aria-labelledby="home-anim-label"] [role="radio"]:nth-child(2)');
  await p.waitForTimeout(250);
  ok(/roulette/i.test(await text(p, launch)), 'Animation: Roulette, and the launch button says so', await text(p, launch));
  await p.click('#home-more .stepper button:last-child');
  await p.waitForTimeout(120);
  await setMore(p, false);
  ok((await summary(p)) === 'Roulette · 2 gagnants', 'closed: the summary says Roulette and two winners', await summary(p));
  await setMore(p, true);
  await p.click('#home-more [aria-labelledby="home-anim-label"] [role="radio"]:nth-child(1)');
  await p.waitForTimeout(250);
  // Chances
  await p.click('#home-more [aria-labelledby="home-chance-label"] [role="radio"]:nth-child(2)');
  await p.waitForTimeout(250);
  ok(await visible(p, '.pn-list.is-weighted'), 'Chances: weighted, the list shows a chance per name');
  await setMore(p, false);
  ok((await summary(p)) === 'Pondérées', 'closed: the summary says weighted', await summary(p));
  await setMore(p, true);
  await p.click('#home-more [aria-labelledby="home-chance-label"] [role="radio"]:nth-child(1)');
  await p.waitForTimeout(250);
  // Number of draws: ten at once
  ok(await p.evaluate(() => document.querySelector('label[for="home-draws"]')?.textContent.trim() === 'Nombre de tirages'), 'Number of draws has a real label');
  await p.selectOption('#home-draws', '1');
  await p.waitForTimeout(150);
  ok(/×10\b/.test(await text(p, launch)), 'x10: the launch button says how many', await text(p, launch));
  await setMore(p, false);
  ok((await summary(p)) === '×10', 'closed: the summary says x10', await summary(p));
  await p.click(launch);
  await p.waitForSelector('.fair-bar', { timeout: 15000 });
  const rows = await p.evaluate(() => document.querySelectorAll('.fair-bar').length);
  ok(rows === 8, 'ten draws at once: the results of the eight names, with their expected share', String(rows));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  ok(!(await visible(p, '.fair-bar')), 'the results of the ten draws close with Escape');
  await setMore(p, true);
  await p.selectOption('#home-draws', '0');
  await p.waitForTimeout(150);
  // Add a wheel
  await p.click('#home-more .pn-btn');
  await p.waitForTimeout(500);
  const multi = await p.evaluate(() => ({
    wheels: document.querySelectorAll('.ws-stage .wheel-box').length,
    choice: [...document.querySelectorAll('.pn-wheels [role="radio"]')].map((b) => `${b.textContent.trim()}${b.getAttribute('aria-checked') === 'true' ? '*' : ''}`).join(' '),
    launch: document.querySelector('.ws-launch-desk .btn-launch')?.textContent.trim(),
  }));
  ok(multi.wheels === 2 && multi.choice === '1 2*', 'Add a wheel: two wheels on the stage, the panel shows the new one\'s list', JSON.stringify(multi));
  await setMore(p, false);
  ok((await summary(p)) === '2 roues', 'closed: the summary says two wheels', await summary(p));
  await p.click('.pn-wheels .pn-link');
  await p.waitForTimeout(400);
  ok((await p.evaluate(() => document.querySelectorAll('.ws-stage .wheel-box').length)) === 1 && (await summary(p)) === '', 'the second wheel can be taken off again');

  // Import opens the file chooser and fills the list
  const [chooser] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }), p.click('.pn-import')]);
  ok(!!chooser, 'Import opens the file chooser');
  await chooser.setFiles({ name: 'liste.csv', mimeType: 'text/csv', buffer: Buffer.from('nom\nZoé\nYann\nXavier\n') });
  await p.waitForTimeout(400);
  ok(JSON.stringify(await names(p)) === JSON.stringify(['Zoé', 'Yann', 'Xavier']), 'the file\'s names fill the list', JSON.stringify(await names(p)));
  ok((await text(p, '.pn-head .import-list-note')) === '+3', 'and the head says how many were read', await text(p, '.pn-head .import-list-note'));
  await setList(p, EIGHT);

  // The six tiles
  const tiles = await p.evaluate(() => [...document.querySelectorAll('.ws-acts-desk .ws-act')].map((t) => ({ act: t.dataset.act, word: t.textContent.trim(), h: Math.round(t.getBoundingClientRect().height) })));
  ok(tiles.map((t) => t.act).join() === 'share,video,embed,customize,sound,fullscreen', 'the six tiles, in the same order', tiles.map((t) => `${t.act}:${t.word}`).join(' '));
  ok(tiles.every((t) => t.h >= 44), 'each tile 44 px high or more', tiles.map((t) => t.h).join());
  await p.click('.ws-acts-desk [data-act="share"]');
  await p.waitForTimeout(400);
  ok(await visible(p, 'dialog.share-dlg[open]'), 'Share opens its window');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => { const v = document.querySelector('.ws-acts-desk [data-act="video"]'); return !!v && !v.disabled; }), 'Video is there, ready');
  ok(await p.evaluate(() => /^\/spin-wheel-widget\?/.test(document.querySelector('.ws-acts-desk [data-act="embed"]').getAttribute('href'))), 'Embed leads to the widget page with this list');
  await p.click('.ws-acts-desk [data-act="customize"]');
  await p.waitForTimeout(400);
  ok(await visible(p, '[role="dialog"][aria-labelledby="customize-title"]'), 'Settings opens its window');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  const s0 = await p.getAttribute('.ws-acts-desk [data-act="sound"]', 'aria-pressed');
  await p.click('.ws-acts-desk [data-act="sound"]');
  const s1 = await p.getAttribute('.ws-acts-desk [data-act="sound"]', 'aria-pressed');
  await p.click('.ws-acts-desk [data-act="sound"]');
  ok(s0 !== s1, 'Sound switches the sound off and on', `${s0} → ${s1}`);
  await p.click('.ws-acts-desk [data-act="fullscreen"]');
  await p.waitForTimeout(400);
  const fs = await p.evaluate(() => !!document.fullscreenElement);
  if (fs) { await p.evaluate(() => document.exitFullscreen()); await p.waitForTimeout(300); }
  ok(fs, 'Full screen goes full screen');

  // The keyboard path through the panel
  await setMore(p, false);
  await p.focus('.pn-import');
  const path = [];
  for (let i = 0; i < 16; i++) {
    path.push(await p.evaluate(() => {
      const e = document.activeElement;
      return e.matches('.pn-field') ? 'list' : e.matches('.pn-import') ? 'import' : e.closest('.pn-tools') ? `tool:${e.querySelector('span:not([hidden])')?.textContent.trim()}` : e.matches('.pn-switch input') ? 'switch'
        : e.matches('.pn-more-btn') ? 'more' : e.closest('.pn-trust') ? 'trust' : e.matches('.btn-launch') ? 'launch' : e.matches('.ws-act') ? `tile:${e.dataset.act}` : (e.className || e.tagName);
    }));
    await p.keyboard.press('Tab');
  }
  const want = ['import', 'list', 'tool:Mélanger', 'tool:Trier', 'tool:Vider', 'switch', 'more', 'launch', 'tile:share', 'tile:video', 'tile:embed', 'tile:customize', 'tile:sound', 'tile:fullscreen'];
  ok(want.every((w, i) => path[i] === w), 'Tab goes through the panel in reading order', path.join(' → '));
  // Clear and Undo with the keyboard: the focus lands on Undo, then back on Clear
  await p.focus('.pn-tools > button.is-clear');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.activeElement?.closest('.pn-toast') !== null), 'Clear with the keyboard: the focus goes to Undo');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(150);
  ok((await names(p)).length === 8 && (await p.evaluate(() => document.activeElement?.matches('.pn-tools > button.is-clear'))), 'Undo with the keyboard: the list is back, the focus on Clear');
  // More options with the keyboard: Space opens it, its rows follow in the tab order
  await p.focus('.pn-more-btn');
  await p.keyboard.press('Space');
  await p.waitForTimeout(350);
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => !!document.activeElement?.closest('#home-more')), 'More options with the keyboard: its first control is next');
  await ctx.close();

  // Skip, at the spin's real speed
  {
    const { ctx, p } = await page();
    await p.click(launch);
    await p.waitForTimeout(150);
    await p.click(launch); // the second click of a double click: not a skip
    await p.waitForTimeout(400);
    ok(!(await visible(p, '.ws-result')), 'a double click on the launch button does not skip the spin');
    await p.waitForTimeout(600);
    const label = await text(p, launch);
    ok(/passer/i.test(label) && !(await p.isDisabled(launch)), 'while the wheel turns, the launch button is "Passer"', label);
    const t0 = Date.now();
    await p.click(launch);
    await p.waitForSelector('.ws-result .ticket-name', { timeout: 3000 }).catch(() => {});
    const dt = Date.now() - t0;
    const winner = await text(p, '.ws-result .ticket-name');
    ok(!!winner && EIGHT.includes(winner) && dt < 1500, 'Skip: the winner at once, one of the names', `${winner} after ${dt} ms`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    ok(/lancer/i.test(await text(p, launch)), 'then the launch button is itself again', await text(p, launch));
    // the roulette skips too
    await setMore(p, true);
    await p.click('#home-more [aria-labelledby="home-anim-label"] [role="radio"]:nth-child(2)');
    await p.waitForTimeout(300);
    await p.click(launch);
    await p.waitForTimeout(1100);
    const t1 = Date.now();
    await p.click(launch);
    await p.waitForSelector('.ws-result .ticket-name', { timeout: 3000 }).catch(() => {});
    ok(await visible(p, '.ws-result'), 'the roulette skips too', `${Date.now() - t1} ms`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.click('#home-more [aria-labelledby="home-anim-label"] [role="radio"]:nth-child(1)');
    await ctx.close();
  }
}

// ── phone ───────────────────────────────────────────────────────────────────
if (only.includes('phone')) {
  console.log(`\n── phone: 390x844 with touch, ${base}`);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error (phone)', String(e).slice(0, 200)));
  await p.goto(FR, { waitUntil: 'load' });
  await p.waitForSelector('.pn-field', { timeout: 15000 });
  await p.waitForTimeout(900);
  const m = await p.evaluate(() => {
    const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const h = (s) => [...document.querySelectorAll(s)].filter(vis).map((e) => Math.round(e.getBoundingClientRect().height));
    return {
      tabs: document.querySelectorAll('.ws-panel [role="tab"]').length,
      launchUnderWheel: vis(document.querySelector('.ws-launch-mobile .btn-launch')),
      launchH: h('.ws-launch-mobile .btn-launch')[0],
      tiles: h('.ws-acts-mobile .ws-act'),
      foot: vis(document.querySelector('.ws-panel-foot')),
      field: parseFloat(getComputedStyle(document.querySelector('.pn-field')).fontSize),
      targets: [...h('.pn-tools > button'), ...h('.pn-import'), ...h('.pn-more-btn'), ...h('.pn-switch')],
      results: vis(document.querySelector('.pn-results')),
      board: vis(document.querySelector('.home-board')),
    };
  });
  ok(m.tabs === 0, 'no tab in the panel (phone)');
  ok(m.launchUnderWheel && m.launchH >= 48, 'the launch button under the wheel, 48 px or more', String(m.launchH));
  ok(m.tiles.length === 6 && m.tiles.every((x) => x >= 44), 'the six tiles under the wheel, 44 px or more', m.tiles.join());
  ok(!m.foot, 'the panel\'s foot is not drawn twice on a phone');
  ok(m.field >= 16, 'the list field at 16 px (no zoom on iOS)', String(m.field));
  ok(m.targets.every((x) => x >= 44), 'the panel\'s buttons 44 px high or more', m.targets.join());
  ok(!m.results && !m.board, 'before the first draw: no results yet');
  await p.click('.ws-launch-mobile .btn-launch');
  await p.waitForSelector('.ws-result .ticket-name', { timeout: 20000 });
  const winner = await text(p, '.ws-result .ticket-name');
  await p.click('.ws-result-close');
  await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    const sec = document.querySelector('.pn-results');
    const vis = (e) => !!e && e.getClientRects().length > 0;
    return {
      shown: vis(sec), inPanel: !!sec?.closest('.ws-panel'),
      first: sec?.querySelector('.ws-draw-name')?.textContent.trim(),
      tools: [...(sec?.querySelectorAll('.pn-results-tools button') ?? [])].map((b) => `${b.textContent.trim()}:${Math.round(b.getBoundingClientRect().height)}`),
    };
  });
  ok(r.shown && r.inPanel && r.first === winner, 'after a draw: the results under the list, newest first', JSON.stringify(r));
  ok(r.tools.length === 3 && r.tools.every((x) => Number(x.split(':')[1]) >= 44), 'Copy, CSV, Clear for the results, 44 px or more', r.tools.join(' '));
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
