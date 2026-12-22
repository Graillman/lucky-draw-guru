// Proof of the home tool's panel (HomepageIsland: the home in 22 languages
// and the elimination pages), in a real browser.
//
//   node scripts/check-home-panel.mjs <base url> [--only=frame,links,flow,new,phone,wake,words] [--langs=fr,en,de,ru,ar,ja]
//        [--sizes=1470x830,1440x900,1366x768,1024x700]
//   e.g. PLAYWRIGHT=/opt/npm-tools/node_modules/playwright/index.mjs node scripts/check-home-panel.mjs http://127.0.0.1:8833
//
// Needs Playwright and Chrome (set PLAYWRIGHT to the module's path if it is
// not installed in the project). Three parts:
//  frame  the first screen on a computer: the wheel dead centre between the
//         two columns and between the bar and the bottom of the window; the
//         panel inside the window; the ad's column (shown with ?pub=demo) at
//         least 120 px from the wheel, inside the window; nothing wider than
//         the page. In every language and window size asked; prints a table.
//  flow   the panel itself, in French at 1470x830: at rest, two views (the list, the
//         options), at most eight controls, one filled button; names typed and pasted
//         (new lines, commas, semicolons, tabs), a tick of its slice's paint beside
//         each; Clear, then Undo (no confirm window); the switch "remove the winner
//         after each draw" over three spins; the results' tab, which comes with the
//         first result; every option, and what is changed said on the closed tab;
//         a slider per name for unequal chances; a second wheel; ten draws at once;
//         Import opens the file chooser; the ticket: four controls, one Share, whose
//         menu saves, copies, closes with Escape; the share window and its other ways;
//         Skip during a spin, with its bar; the keyboard path; a pin of the wheel
//         pulled, and the way back to equal chances.
//  new    chances written in the list ("Alice 30 %"), pasted or typed, which leave
//         with their list; the last three lists of a returning visitor; the ticket
//         a beat after the wheel stops; the test of the section on the draw
//         (FairTest): the visitor's own list, 10,000 draws counted.
//  links  the link of the line of trust, on the 22 homes and the 6 elimination
//         pages: the method page in English, the page's own section on the
//         draw in the other languages (its id exists).
//  phone  390x844 with touch: the list on the first screen, one Share under it;
//         the ticket hands the result to the phone's own share sheet; the results in
//         their tab after a draw; targets of 44 px.
//  wake   the page before its code has come: the tool already in place, nothing that
//         moves when the code wakes, a launch tapped too early kept, and no example
//         shown to someone who has a list of their own.
//  words  the 22 languages, ten widths from 320 to 1920 px, every view of the panel, the
//         ticket, its menu and the share window: no word cut or out of its button, no two
//         controls on top of each other, nothing wider than its box.
// Exit code 1 when a check fails.
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8833').replace(/\/$/, '');
const flag = (n, d) => { const f = args.find((x) => x.startsWith(`--${n}=`)); return f ? f.slice(n.length + 3) : d; };
const only = flag('only', 'frame,links,flow,new,phone,wake,words').split(',');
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

// ── frame ───────────────────────────────────────────────────────────────────
async function frameOf(p) {
  return p.evaluate(() => {
    const box = (s) => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; };
    const wheel = box('.home-ws .wheel-box'), panel = box('.home-ws > .ws-panel'), ad = box('.ad-rail-box');
    if (!wheel || !panel) return null;
    const r = (v) => Math.round(v * 10) / 10;
    const page = document.documentElement.clientWidth;
    const cx = wheel.left + wheel.width / 2, cy = wheel.top + wheel.height / 2;
    let gap = null;
    if (ad) {
      const nx = Math.max(ad.left, Math.min(cx, ad.right)), ny = Math.max(ad.top, Math.min(cy, ad.bottom));
      gap = r(Math.hypot(nx - cx, ny - cy) - wheel.width / 2);
    }
    return {
      wheel: r(wheel.width), dx: r(cx - page / 2), dy: r(cy - (panel.top + panel.height / 2)),
      ad: ad ? `${r(ad.width)}x${r(ad.height)}` : null, gap,
      inside: panel.bottom <= innerHeight + 0.5 && (!ad || (ad.bottom <= innerHeight && ad.left >= 0 && ad.right <= page + 0.5)),
      wide: document.documentElement.scrollWidth > page,
      panel: r(panel.width),
    };
  });
}

if (only.includes('frame')) {
  console.log(`\n── frame: the first screen, ${base}`);
  const rows = [];
  for (const lang of langs) {
    const ctx = await browser.newContext({ viewport: { width: sizes[0][0], height: sizes[0][1] } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => ok(false, `no script error (${lang})`, String(e).slice(0, 160)));
    await p.goto(`${base}${HOMES[lang]}?idle=1&pub=demo`, { waitUntil: 'load' });
    await p.waitForSelector('.home-ws > .ws-panel', { timeout: 15000 });
    await p.waitForTimeout(900);
    for (const [w, h] of sizes) {
      await p.setViewportSize({ width: w, height: h });
      await settle(p);
      await p.waitForTimeout(350);
      const m = await frameOf(p);
      const wantsAd = w >= 1180 && h >= 600;
      const good = !!m && Math.abs(m.dx) <= 0.6 && Math.abs(m.dy) <= 0.6 && m.inside && !m.wide && (wantsAd ? m.gap >= 120 : m.ad === null);
      rows.push({ lang, size: `${w}x${h}`, good, ...m });
      if (!good) ok(false, `frame ${lang} ${w}x${h}`, JSON.stringify(m));
    }
    await ctx.close();
  }
  console.log('lang  size        wheel     Δx     Δy  panel  ad         from the wheel');
  for (const r of rows) console.log(`${r.lang.padEnd(5)} ${r.size.padEnd(10)} ${String(r.wheel).padStart(6)} ${String(r.dx).padStart(6)} ${String(r.dy).padStart(6)} ${String(r.panel).padStart(6)}  ${(r.ad ?? '—').padEnd(9)} ${r.gap ?? ''}`);
  const bad = rows.filter((r) => !r.good);
  ok(bad.length === 0, `the frame holds in ${rows.length} cases (wheel centred, panel and ad inside the window, ad 120 px or more from the wheel)`, bad.length ? `${bad.length} off` : '');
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
    await p.waitForSelector('.pn-trust a', { state: 'attached', timeout: 15000 }).catch(() => {});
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
  const ctx = await browser.newContext({ viewport: { width: 1470, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'], ...opts });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error', String(e).slice(0, 200)));
  // a confirm window would be a failure: Clear acts at once and offers Undo
  p.on('dialog', async (d) => { ok(false, 'no confirm window', `${d.type()}: ${d.message()}`); await d.dismiss(); });
  await p.goto(opts.url || FR, { waitUntil: 'load' });
  await p.waitForSelector('.pn-field', { timeout: 15000 });
  await p.waitForTimeout(900);
  return { ctx, p };
}
// (a list with unequal chances is seen as sliders: its names are read there)
const names = (p) => p.evaluate(() => {
  const field = document.querySelector('.pn-field');
  return (field ? field.value.split('\n') : [...document.querySelectorAll('.pn-odds-name')].map((e) => e.textContent)).map((s) => s.trim()).filter(Boolean);
});
/** Opens a view of the panel: list, options, results. */
async function view(p, v) {
  if ((await p.getAttribute(`#home-tab-${v}`, 'aria-selected')) !== 'true') { await p.click(`#home-tab-${v}`); await p.waitForTimeout(300); }
}
/** The list's own field on show. */
async function field(p) {
  await view(p, 'list');
  if (await p.locator('.pn-odds').count()) { await p.click('.pn-label-row [role="radio"]:nth-child(1)'); await p.waitForTimeout(200); }
}
/** What the options change in the draw, as their tab says it. */
const summary = (p) => p.evaluate(() => (/\(([^]*)\)$/.exec(document.getElementById('home-tab-options')?.getAttribute('aria-label') ?? '')?.[1] ?? '').replace(/[\u2066-\u2069]/g, '').trim());
const count = (p) => p.evaluate(() => Number(document.querySelector('.pn-count').textContent.replace(/\D/g, '')));
const visible = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'), sel);
const text = (p, sel) => p.evaluate((s) => document.querySelector(s)?.textContent.trim() ?? null, sel);
const launch = '.ws-launch-desk .btn-launch';
async function setList(p, list) {
  await field(p);
  await p.click('.pn-field');
  await p.keyboard.press('Control+A');
  await p.keyboard.press('Delete');
  await p.keyboard.type(list.join('\n'));
  await p.waitForTimeout(150);
}
async function paste(p, clip) {
  await field(p);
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
if (only.includes('flow')) {
  console.log(`\n── flow: the panel in French, 1470x900, ${base}`);
  const { ctx, p } = await page({ reducedMotion: 'reduce' });

  // anatomy, at rest
  const shape = await p.evaluate(() => {
    const panel = document.querySelector('.home-ws > .ws-panel');
    const label = panel.querySelector('label.pn-label');
    const seen = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const field = panel.querySelector('.pn-field');
    return {
      parts: [...panel.children].map((c) => c.className.split(' ')[0]),
      tabs: [...panel.querySelectorAll('[role="tab"]')].map((t) => `${t.textContent.trim()}${t.getAttribute('aria-selected') === 'true' ? '*' : ''}`).join(' | '),
      controls: [...panel.querySelectorAll('button, a, input, select, summary')].filter(seen).map((e) => e.getAttribute('aria-label') || e.textContent.trim() || e.closest('label')?.textContent.trim()),
      importText: panel.querySelector('.pn-label-row .pn-import')?.textContent.trim(),
      labelText: label?.textContent.trim(),
      labelBold: label?.querySelector('b')?.textContent,
      labelFor: !!label && document.getElementById(label.htmlFor) === field,
      count: panel.querySelector('.pn-count')?.textContent,
      ticks: (decodeURIComponent(getComputedStyle(field).backgroundImage).match(/<rect /g) ?? []).length,
      filled: [...panel.querySelectorAll('button, a')].filter((b) => seen(b) && getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)' && /btn-launch/.test(b.className)).length,
      voices: [...new Set([...panel.querySelectorAll('*')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).map((e) => getComputedStyle(e).fontSize))].sort(),
      trustHref: panel.querySelector('.pn-trust a')?.getAttribute('href'),
      left: [...document.querySelectorAll('.home-ws > :not(.ws-stage, .ws-panel)')].filter((e) => e.getClientRects().length).map((e) => `${e.className}:${e.textContent.trim()}`).join(' '),
      trustOnce: [...document.querySelectorAll('.pn-trust, .home-proof')].filter((t) => t.getClientRects().length && getComputedStyle(t).visibility !== 'hidden').length,
      anchor: !!document.getElementById('how-the-draw-works'),
      corners: [...document.querySelectorAll('.ws-corner')].filter(seen).map((c) => `${c.textContent.trim()}:${Math.round(c.getBoundingClientRect().height)}`),
    };
  });
  ok(shape.parts.join() === 'ws-panel-head,ws-panel-body,ws-panel-foot', 'the panel keeps three parts: head, body, foot', shape.parts.join());
  ok(shape.tabs === 'Entrées* | Options', 'before the first draw: two views, the list on show', shape.tabs);
  ok(shape.controls.length <= 8, 'at rest, eight controls in the panel or fewer', `${shape.controls.length}: ${shape.controls.join(' | ')}`);
  ok(shape.voices.length <= 4, 'four sizes of writing or fewer in the panel (12, 14, 16, and the launch button)', shape.voices.join(' '));
  ok(shape.left === 'ad-rail:', 'left of the wheel: the ad\'s column, and no word in it', shape.left);
  ok(shape.count === '8' && shape.ticks === 8, 'the live count, and a tick of its slice\'s paint beside each name', `${shape.count}, ${shape.ticks} ticks`);
  ok(shape.importText === 'Importer', 'over the list: Import is a word with its icon', shape.importText);
  ok(shape.labelText === 'Noms — un par ligne' && shape.labelBold === 'Noms' && shape.labelFor, 'the list has a real label above it, its key word in bold, tied to the field', shape.labelText);
  ok(shape.filled === 1, 'one filled button in the panel (the launch button)', String(shape.filled));
  ok(shape.trustHref === '#how-the-draw-works' && shape.anchor, 'the line of trust leads to the section on the draw, in French', shape.trustHref);
  ok(shape.trustOnce === 1, 'the line of trust is said once on the screen (under the wheel on a computer)', String(shape.trustOnce));
  ok(shape.corners.length === 2 && shape.corners.every((c) => Number(c.split(':')[1]) >= 40), 'Sound and Full screen at the wheel\'s corners', shape.corners.join(' '));

  // The example list gives way to the visitor's: the first click selects it whole
  await p.click('.pn-field', { position: { x: 120, y: 60 } });
  const sel = await p.evaluate(() => { const t = document.querySelector('.pn-field'); return t.selectionStart === 0 && t.selectionEnd === t.value.length && t.value.length > 0; });
  ok(sel, 'the first click in the example list selects all of it');
  await p.evaluate(() => navigator.clipboard.writeText('Alice\nBob\nChloé'));
  await p.keyboard.press('Control+V');
  await p.waitForTimeout(200);
  ok(JSON.stringify(await names(p)) === JSON.stringify(['Alice', 'Bob', 'Chloé']), 'a pasted list takes the place of the example', JSON.stringify(await names(p)));
  await p.click('.pn-field', { position: { x: 120, y: 20 } });
  ok(await p.evaluate(() => { const t = document.querySelector('.pn-field'); return t.selectionStart === t.selectionEnd; }), 'a click in one\'s own list places the caret, as anywhere');

  // typing and pasting
  await setList(p, ['Alice', 'Bob', 'Chloé']);
  ok((await count(p)) === 3, 'typed names: the count follows', String(await count(p)));
  await paste(p, 'Ana, Ben, Cléo');
  ok((await count(p)) === 3, 'pasted with commas: three names', String(await count(p)));
  await paste(p, 'Dan; Eve; Fay; Gil');
  ok((await count(p)) === 4, 'pasted with semicolons: four names', String(await count(p)));
  await paste(p, 'Gus\t12\nHal\t7\nIda\t3');
  ok(JSON.stringify(await names(p)) === JSON.stringify(['Gus', 'Hal', 'Ida']), 'pasted spreadsheet cells (tabs): one name per row', JSON.stringify(await names(p)));
  ok((await summary(p)) === 'Chances inégales', 'and their numbers are the chances: the closed Options tab says so', await summary(p));
  ok((await p.locator('.pn-odds input[type="range"]').count()) === 3 && !(await visible(p, '.pn-field')), 'seen as a slider per name: one list on the screen, not two');
  await paste(p, 'Jo\nKim\nLou\nMax\n\n');
  ok((await count(p)) === 4, 'pasted with new lines: four names, blank lines ignored', String(await count(p)));
  ok((await summary(p)) === '', 'and equal chances again', await summary(p));

  // Names written twice
  ok(!(await visible(p, '.pn-list > .pn-link')), 'no name twice: nothing offered');
  await paste(p, 'Léa\nMax\nléa\nNoé\nMax\nMAX');
  ok((await text(p, '.pn-list > .pn-link')) === 'Supprimer les doublons (2)', 'names written twice: their removal is offered, with their number', await text(p, '.pn-list > .pn-link'));
  await p.click('.pn-list > .pn-link');
  await p.waitForTimeout(150);
  ok(JSON.stringify(await names(p)) === JSON.stringify(['Léa', 'Max', 'Noé']), 'and leaves one of each', JSON.stringify(await names(p)));

  // Shuffle, Sort (in the options)
  const listed = async () => { await view(p, 'list'); const l = await names(p); await view(p, 'options'); return l; };
  const tool = (n) => p.click(`.pn-group.is-tools > .pn-tool:nth-child(${n})`);
  await setList(p, EIGHT);
  const before = await names(p);
  await view(p, 'options');
  let changed = false;
  for (let i = 0; i < 4 && !changed; i++) { await tool(1); await p.waitForTimeout(80); changed = JSON.stringify(await listed()) !== JSON.stringify(before); }
  const after = await listed();
  ok(changed && [...after].sort().join() === [...before].sort().join(), 'Shuffle: the same names in another order');
  const coll = new Intl.Collator('fr');
  await tool(2); await p.waitForTimeout(80);
  const az = await listed();
  ok(JSON.stringify(az) === JSON.stringify([...EIGHT].sort(coll.compare)), 'Sort: A to Z', az.join(' '));
  ok((await p.getAttribute('.pn-group.is-tools > .pn-tool:nth-child(2)', 'title')) === 'Trier Z → A', 'Sort says the order it will apply next');
  await tool(2); await p.waitForTimeout(80);
  const za = await listed();
  ok(JSON.stringify(za) === JSON.stringify([...EIGHT].sort(coll.compare).reverse()), 'Sort again: Z to A', za.join(' '));

  // The cross empties the list, then Undo
  await setList(p, EIGHT);
  await p.click('.pn-clear');
  await p.waitForTimeout(150);
  ok((await count(p)) === 0 && (await names(p)).length === 0, 'the cross empties the list at once');
  ok(await visible(p, '.pn-toast'), 'then Undo is offered in the field', await text(p, '.pn-toast'));
  await p.click('.pn-toast button');
  await p.waitForTimeout(150);
  ok(JSON.stringify(await names(p)) === JSON.stringify(EIGHT), 'Undo brings the list back, in its order');
  ok(!(await visible(p, '.pn-toast')) && (await visible(p, '.pn-clear')), 'and the cross comes back');
  await p.click('.pn-clear');
  await p.waitForTimeout(8600);
  ok(!(await visible(p, '.pn-toast')) && !(await visible(p, '.pn-clear')), 'Undo goes away by itself after a few seconds; an empty list has no cross');
  await setList(p, EIGHT);

  // "Remove the winner after each draw": three spins
  const often = '.pn-group.is-often';
  const sw = `${often} .pn-switch input[role="switch"]`;
  ok((await text(p, `${often} .pn-opt-label`)) === 'Retirer le gagnant après chaque tirage' && (await text(p, `${often} .pn-opt-label b`)) === 'Retirer le gagnant', 'the one option under the list says what it does, in the visitor\'s words', await text(p, `${often} .pn-opt-label`));
  await p.click(`${often} .pn-switch`);
  await p.waitForTimeout(150);
  ok(await p.isChecked(sw), 'the switch turns on');
  const gone = [];
  for (let i = 0; i < 3; i++) {
    const n = await spin(p);
    gone.push(n);
    const left = await names(p);
    ok(left.length === 7 - i && !left.includes(n), `spin ${i + 1}: ${n} leaves the list`, `${left.length} left`);
  }
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.pn-tabs [role="tab"]')].map((t) => `${t.textContent.trim()}${t.getAttribute('aria-selected') === 'true' ? '*' : ''}`).join(' | '));
  ok(tabs === 'Entrées* | Résultats3 | Options', 'from the first result on: a third view, the list still on show', tabs);
  await view(p, 'results');
  const drawn = await p.evaluate(() => [...document.querySelectorAll('.pn-draws .ws-draw')].map((r) => ({ name: r.querySelector('.ws-draw-name').textContent.trim(), dot: getComputedStyle(r.querySelector('i')).backgroundColor, size: parseFloat(getComputedStyle(r.querySelector('.ws-draw-name')).fontSize) })));
  ok(drawn.map((d) => d.name).join() === [...gone].reverse().join(), 'the results, newest first', drawn.map((d) => d.name).join(' '));
  ok(drawn[0].size > drawn[1].size, 'the last winner is written larger than the others', drawn.map((d) => d.size).join(' '));
  // (two draws may share a colour: the slices are painted again when a name leaves; grey is the fallback)
  const grey = (c) => { const v = c.match(/\d+/g).slice(0, 3).map(Number); return Math.max(...v) - Math.min(...v) < 30; };
  ok(drawn.every((d) => !grey(d.dot)), 'each with the colour of its slice', drawn.map((d) => d.dot).join(' '));
  await p.click('.pn-results-tools button:nth-child(1)');
  await p.waitForTimeout(150);
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  ok(gone.every((n) => clip.includes(n)), 'Copy copies them', JSON.stringify(clip).slice(0, 90));
  await p.focus('#home-tab-results');
  await p.keyboard.press('ArrowLeft');
  await p.waitForTimeout(120);
  ok(await p.evaluate(() => document.activeElement?.id === 'home-tab-list' && !!document.querySelector('.pn-field')), 'the arrow keys go from one view to the other');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('rwp:elim:home') || '{}').on === true), 'the mode is kept on this device, as before');
  ok(await visible(p, `${often} .pn-link`), 'the way back for the names out is offered', await text(p, `${often} .pn-link`));
  await p.click(`${often} .pn-link`);
  await p.waitForTimeout(200);
  ok((await names(p)).length === 8, 'the names out come back');
  await p.click(`${often} .pn-switch`);
  await p.waitForTimeout(150);
  ok(!(await p.isChecked(sw)), 'the switch turns off');

  // The options: what each does, and what their tab says once they are out of sight
  ok((await summary(p)) === '', 'everything at its default: the Options tab says nothing more', await summary(p));
  await view(p, 'options');
  const rows = await p.evaluate(() => [...document.querySelectorAll('.pn-options .pn-row')].map((r) => ({ word: r.querySelector('.pn-opt-label').textContent.trim(), icon: !!r.querySelector('.pn-chip svg'), h: Math.round(r.getBoundingClientRect().height) })));
  ok(rows.map((r) => r.word).join(' | ') === "Animation | Chances inégales | Nombre de tirages | Titre du tirage | Personnaliser la roue | Ajouter une roue", 'the options: six rows, a word and an icon each', rows.map((r) => r.word).join(' | '));
  ok(rows.every((r) => r.icon && r.h >= 44), 'each 44 px high or more', rows.map((r) => r.h).join());
  // Animation
  const animation = (n) => p.click(`[aria-labelledby="home-anim-label"] [role="radio"]:nth-child(${n})`);
  await animation(2);
  await p.waitForTimeout(300);
  ok(/roulette/i.test(await text(p, launch)), 'Animation: Roulette, and the launch button says so', await text(p, launch));
  await p.click('.pn-options .stepper button:last-child');
  await p.waitForTimeout(120);
  await view(p, 'list');
  ok((await summary(p)) === 'Roulette · 2 gagnants', 'back on the list: the Options tab says Roulette and two winners', await summary(p));
  ok((await text(p, '#home-tab-options .pn-tab-n')) === '1', 'and counts what is changed', await text(p, '#home-tab-options .pn-tab-n'));
  await view(p, 'options');
  await animation(1);
  await p.waitForTimeout(250);
  // Unequal chances: a switch, then a slider per name in the list
  await p.click('.pn-options .pn-switch');
  await p.waitForTimeout(250);
  await p.click('.pn-options .is-door.is-sub');
  await p.waitForTimeout(300);
  const odds = await p.evaluate(() => [...document.querySelectorAll('.pn-odds li')].map((l) => ({ name: l.querySelector('.pn-odds-name').textContent, share: l.querySelector('.pn-odds-share').textContent.replace(/\s/g, ' '), at: Number(l.querySelector('input').value) })));
  ok(odds.length === 8 && odds.every((o) => o.share === '12,5 %' && o.at === 50), 'Unequal chances: a slider per name, all in the middle, 12,5 % each', odds.map((o) => `${o.name} ${o.share} ${o.at}`).join(', '));
  await p.focus('.pn-odds li:nth-child(1) input');
  for (let i = 0; i < 3; i++) await p.keyboard.press('PageUp');
  await p.waitForTimeout(200);
  const pulled = await p.evaluate(() => [...document.querySelectorAll('.pn-odds li')].map((l) => ({ share: parseFloat(l.querySelector('.pn-odds-share').textContent.replace(',', '.')), at: Number(l.querySelector('input').value) })));
  ok(pulled[0].at > 50 && pulled[0].share > 40 && pulled.slice(1).every((o) => o.at === 50 && o.share < 9) && Math.abs(pulled.reduce((n, o) => n + o.share, 0) - 100) < 0.6, 'a slider moved: its name goes up, the others keep their knob, the total is 100 %', pulled.map((o) => `${o.share}@${o.at}`).join(' '));
  const drawnFrom = await p.evaluate(() => { let l = null; window.dispatchEvent(new CustomEvent('rwp:list', { detail: { reply: (x) => { l = x; } } })); const all = l.reduce((n, e) => n + e.weight, 0); return l.map((e) => Math.round((e.weight / all) * 1000) / 10); });
  ok(drawnFrom.every((v, i) => Math.abs(v - pulled[i].share) < 0.11), 'the draw uses the same shares', drawnFrom.join(' '));
  ok((await summary(p)) === 'Chances inégales', 'the Options tab says it', await summary(p));
  await p.click('.pn-label-row [role="radio"]:nth-child(1)');
  await p.waitForTimeout(200);
  ok((await visible(p, '.pn-field')) && !(await visible(p, '.pn-odds')), 'Names shows the same list as names');
  await view(p, 'options');
  await p.click('.pn-options .pn-switch');
  await p.waitForTimeout(250);
  // Number of draws: ten at once
  ok(await p.evaluate(() => document.querySelector('label[for="home-draws"]')?.textContent.trim() === 'Nombre de tirages'), 'Number of draws has a real label');
  await p.selectOption('#home-draws', '1');
  await p.waitForTimeout(150);
  ok(/×10\b/.test(await text(p, launch)), 'x10: the launch button says how many', await text(p, launch));
  ok((await summary(p)) === '×10', 'and so does the Options tab', await summary(p));
  await p.click(launch);
  const asked = Date.now();
  await p.waitForSelector('.many-bar', { timeout: 15000 });
  const bars = await p.evaluate(() => document.querySelectorAll('.many-bar').length);
  ok(Date.now() - asked < 1200, 'several draws: no made-up wait', `${Date.now() - asked} ms`);
  ok(bars === 8, 'ten draws at once: the results of the eight names, with their expected share', String(bars));
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);
  ok(!(await visible(p, '.many-bar')) && (await p.evaluate(() => document.activeElement?.matches('.btn-launch'))), 'the results of the ten draws close with Escape, the focus back on the launch button');
  await view(p, 'options');
  await p.selectOption('#home-draws', '0');
  await p.waitForTimeout(150);
  // A title
  await p.fill('#home-title', 'Tombola de Noël');
  await p.waitForTimeout(150);
  ok((await text(p, '.home-title span')) === 'Tombola de Noël', 'the title is written under the wheel', await text(p, '.home-title span'));
  await p.fill('#home-title', '');
  // Personalize
  await p.click('.pn-options .pn-group:nth-child(2) .is-door:nth-of-type(1)');
  await p.waitForTimeout(400);
  ok(await visible(p, '[role="dialog"][aria-labelledby="customize-title"]'), 'Personalize opens its window');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // Add a wheel
  await p.click('.pn-options .pn-group:nth-child(2) .is-door:nth-of-type(2)');
  await p.waitForTimeout(500);
  await view(p, 'list');
  const multi = await p.evaluate(() => ({
    wheels: document.querySelectorAll('.ws-stage .wheel-box').length,
    choice: [...document.querySelectorAll('.pn-wheels [role="radio"]')].map((b) => `${b.textContent.trim()}${b.getAttribute('aria-checked') === 'true' ? '*' : ''}`).join(' '),
  }));
  ok(multi.wheels === 2 && multi.choice === '1 2*', 'Add a wheel: two wheels on the stage, the panel shows the new one\'s list', JSON.stringify(multi));
  ok((await summary(p)) === '2 roues', 'the Options tab says two wheels', await summary(p));
  await p.click(launch);
  await p.waitForSelector('.win-ticket', { timeout: 20000 });
  await p.waitForTimeout(400);
  const both = await p.evaluate(() => [...document.querySelectorAll('.win-ticket .ticket-names li')].map((l) => l.textContent.trim()));
  ok(both.length === 2, 'one press spins both: a ticket with two names', both.join(', ') || (await text(p, '.win-ticket .ticket-name')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await p.click('.pn-wheels .pn-link');
  await p.waitForTimeout(400);
  ok((await p.evaluate(() => document.querySelectorAll('.ws-stage .wheel-box').length)) === 1 && (await summary(p)) === '', 'the second wheel can be taken off again');
  // The examples
  await view(p, 'options');
  const examples = await p.evaluate(() => [...document.querySelectorAll('.pn-examples button')].map((b) => b.textContent.replace(/[\u2066-\u2069]/g, '').trim()).join(' | '));
  ok(examples === 'Prénoms | Oui / Non | 1–10', 'the examples are with the options', examples);
  await p.click('.pn-examples button:nth-of-type(3)');
  await p.waitForTimeout(250);
  await view(p, 'list');
  ok((await names(p)).join() === '1,2,3,4,5,6,7,8,9,10', 'one of them fills the list', (await names(p)).join());

  // Import opens the file chooser and fills the list
  const [chooser] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }), p.click('.pn-import')]);
  ok(!!chooser, 'Import opens the file chooser');
  await chooser.setFiles({ name: 'liste.csv', mimeType: 'text/csv', buffer: Buffer.from('nom\nZoé\nYann\nXavier\n') });
  await p.waitForTimeout(400);
  ok(JSON.stringify(await names(p)) === JSON.stringify(['Zoé', 'Yann', 'Xavier']), 'the file\'s names fill the list', JSON.stringify(await names(p)));
  ok((await text(p, '.pn-label-row .import-list-note')) === '+3', 'and the button says how many were read', await text(p, '.pn-label-row .import-list-note'));
  await setList(p, EIGHT);

  // One way to send the wheel, its other ways inside
  ok((await p.locator('.ws-panel .pn-share').count()) === 1 && (await text(p, '.ws-panel .pn-share')) === 'Partager la roue', 'one Share under the launch button', await text(p, '.ws-panel .pn-share'));
  await p.click('.ws-panel .pn-share');
  await p.waitForTimeout(500);
  const dlg = await p.evaluate(() => {
    const d = document.querySelector('dialog.share-dlg[open]');
    return d && {
      apps: [...d.querySelectorAll('.share-dlg-app')].map((a) => a.textContent.trim()).join(' | '),
      doors: [...d.querySelectorAll('.share-dlg-door')].map((a) => `${a.dataset.act}:${a.querySelector('b').textContent}`).join(' | '),
      video: !d.querySelector('[data-act="video"]')?.disabled,
      embed: /^\/spin-wheel-widget\?/.test(d.querySelector('.share-dlg-door[data-act="embed"]')?.getAttribute('href') ?? ''),
    };
  });
  ok(!!dlg, 'Share opens its window');
  ok(!!dlg && dlg.apps.split(' | ').length === 5 && /Plus$/.test(dlg.apps), 'four apps, then "Plus"', dlg?.apps);
  ok(!!dlg && /^video:Vidéo \| embed:Intégrer/.test(dlg.doors) && dlg.video && dlg.embed, 'Video and Embed are there, each a line that says what it does', dlg?.doors);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  ok(!(await visible(p, 'dialog.share-dlg[open]')), 'and closes with Escape');
  // Sound, Full screen
  const sound = '.ws-corners .ws-corner:nth-child(1)', full = '.ws-corners .ws-corner[data-act="fullscreen"]';
  const s0 = await p.getAttribute(sound, 'aria-pressed');
  await p.click(sound);
  const s1 = await p.getAttribute(sound, 'aria-pressed');
  await p.click(sound);
  ok(s0 !== s1, 'Sound switches the sound off and on', `${s0} → ${s1}`);
  await p.click(full);
  await p.waitForTimeout(400);
  const fs = await p.evaluate(() => !!document.fullscreenElement);
  if (fs) { await p.evaluate(() => document.exitFullscreen()); await p.waitForTimeout(300); }
  ok(fs, 'Full screen goes full screen');

  // The ticket: four controls, one way out
  await p.click(launch);
  await p.waitForSelector('.ws-result .ticket-name', { timeout: 20000 });
  await p.waitForTimeout(300);
  const ticket = await p.evaluate(() => [...document.querySelectorAll('.ws-result button, .ws-result a')].filter((b) => b.getClientRects().length).map((b) => b.getAttribute('aria-label') || b.textContent.trim()));
  ok(ticket.length === 4 && ticket.includes('Partager') && ticket.some((x) => /^Relancer/.test(x)) && !ticket.some((x) => /copier|image|^x$/i.test(x)), 'the ticket: four controls, one Share', ticket.join(' | '));
  await p.click('.tkshare-btn');
  await p.waitForTimeout(300);
  const menu = await p.evaluate(() => [...document.querySelectorAll('.tkshare-menu [role="menuitem"]')].map((b) => b.textContent.trim()).join(' | '));
  ok(/^Enregistrer l’image \| Copier le texte/.test(menu), 'on a computer Share unfolds a short menu', menu);
  await p.keyboard.press('ArrowDown');
  ok(await p.evaluate(() => document.activeElement?.dataset.act === 'copy'), 'the arrow keys go through it');
  await p.keyboard.press('Escape');
  await p.waitForTimeout(250);
  ok(!(await visible(p, '.tkshare-menu')) && (await visible(p, '.ws-result')) && (await p.evaluate(() => document.activeElement?.matches('.tkshare-btn'))), 'Escape closes the menu, not the ticket');
  await p.click('.tkshare-btn');
  await p.waitForTimeout(250);
  await p.click('.tkshare-menu [data-act="copy"]');
  await p.waitForTimeout(250);
  const said = await text(p, '.tkshare-btn');
  const winner = await text(p, '.ws-result .ticket-name');
  ok(/copié/i.test(said) && (await p.evaluate(() => navigator.clipboard.readText())).includes(winner), 'Copy the text: the result is in the clipboard, and the button says so', said);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(300);

  // The keyboard path through the panel
  await setList(p, ['Alice', 'Bob', 'Chloé', 'David', 'Eva', 'Farid', 'Gina', 'Hugo']);
  await p.focus('#home-tab-list');
  const path = [];
  for (let i = 0; i < 9; i++) {
    path.push(await p.evaluate(() => {
      const e = document.activeElement;
      return e.id?.startsWith('home-tab') ? 'tabs' : e.matches('.pn-field') ? 'list' : e.matches('.pn-import') ? 'import' : e.matches('.pn-clear') ? 'clear' : e.matches('.pn-switch input') ? 'switch'
        : e.closest('.pn-trust') ? 'trust' : e.matches('.btn-launch') ? 'launch' : e.matches('.pn-share') ? 'share' : (e.className || e.tagName);
    }));
    await p.keyboard.press('Tab');
  }
  const want = ['tabs', 'import', 'list', 'clear', 'switch', 'launch', 'share'];
  ok(want.every((w, i) => path[i] === w), 'Tab goes through the panel in reading order, in seven stops', path.join(' → '));
  // The cross and Undo with the keyboard: the focus lands on Undo, then back on the cross
  await p.focus('.pn-clear');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.activeElement?.closest('.pn-toast') !== null), 'the cross with the keyboard: the focus goes to Undo');
  await p.keyboard.press('Enter');
  await p.waitForTimeout(150);
  ok((await names(p)).length === 8 && (await p.evaluate(() => document.activeElement?.matches('.pn-clear'))), 'Undo with the keyboard: the list is back, the focus on the cross');
  // The options with the keyboard: an arrow opens them, their first control is next
  await p.focus('#home-tab-list');
  await p.keyboard.press('ArrowLeft');
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => document.activeElement?.id === 'home-tab-options' && !!document.querySelector('.pn-options')), 'the options open with an arrow key');
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => !!document.activeElement?.closest('.pn-options')), 'and their first control is next');
  await ctx.close();

  // A pin of the wheel, pulled with the mouse
  {
    const { ctx, p } = await page({ reducedMotion: 'reduce' });
    const w = await p.evaluate(() => { const r = document.querySelector('.home-ws .wheel-box').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; });
    const at = (a, k = 0.955) => [w.x + Math.cos(a) * w.r * k, w.y + Math.sin(a) * w.r * k];
    await p.mouse.move(w.x, w.y - w.r * 0.6);
    await p.waitForTimeout(200);
    ok(await visible(p, '.wheel-knob'), 'the mouse over the wheel: its pins come forward');
    let a = null;
    for (let d = 0; d < 360 && a === null; d += 2) {
      const t = (d * Math.PI) / 180;
      await p.mouse.move(...at(t));
      if (await p.evaluate(() => document.querySelector('.wheel-box')?.dataset.weigh === 'near')) a = t + 0.03;
    }
    ok(a !== null, 'near a pin: a handle');
    ok((await text(p, '.wheel-tip')) === 'Tirez pour changer les chances', 'which says what pulling it does', await text(p, '.wheel-tip'));
    await p.mouse.move(...at(a));
    await p.mouse.down();
    for (let i = 1; i <= 12; i++) { await p.mouse.move(...at(a + (0.32 * i) / 12)); await p.waitForTimeout(16); }
    await p.mouse.up();
    await p.waitForTimeout(500);
    const list = await p.evaluate(() => JSON.parse(localStorage.getItem('realwheelpicker_participants_v3') || '[]'));
    const sum = list.reduce((n, q) => n + q.weight, 0), odd = list.filter((q) => Math.abs(q.weight - 100 / 8) > 0.01);
    ok(list.length === 8 && Math.abs(sum - 100) < 0.05 && odd.length === 2, 'pulled: one slice took from its neighbour, the total is still 100 %', odd.map((q) => `${q.pseudo} ${q.weight}`).join(', '));
    ok(!(await visible(p, '.ws-result')), 'and the wheel did not spin');
    await view(p, 'list');
    ok((await p.locator('.pn-odds input').count()) === 8, 'the panel shows the same chances, a slider per name');
    await p.click('.home-even');
    await p.waitForTimeout(300);
    ok(!(await visible(p, '.pn-odds')) && !(await visible(p, '.home-even')), 'and one button under the wheel makes them equal again');
    await ctx.close();
  }

  // On a touch screen a swipe across a bare pin changes nobody's chances
  {
    const { ctx, p } = await page({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
    const moved = await p.evaluate(async () => {
      const box = document.querySelector('.home-ws .wheel-box'), face = document.querySelector('.home-ws .wheel-face') ?? box;
      const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = (r.width / 2) * 0.955;
      const ev = (type, a) => face.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: cx + Math.cos(a) * R, clientY: cy + Math.sin(a) * R }));
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; ev('pointerdown', a); for (let i = 1; i <= 6; i++) ev('pointermove', a + i * 0.05); ev('pointerup', a + 0.3); await new Promise((t) => setTimeout(t, 20)); }
      return localStorage.getItem('realwheelpicker_participants_v3');
    });
    ok(!moved && !(await visible(p, '.pn-odds')), 'a finger across the bare pins (phone): the chances stay equal', String(moved).slice(0, 80));
    await ctx.close();
  }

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
    const bar = await p.evaluate((s) => { const b = document.querySelector(s); return { on: b.classList.contains('is-filling'), at: new DOMMatrix(getComputedStyle(b, '::before').transform).a }; }, launch);
    ok(bar.on && bar.at > 0.05 && bar.at < 0.6, 'and its own bar, filling as the wheel turns', bar.at.toFixed(2));
    const t0 = Date.now();
    await p.click(launch);
    await p.waitForSelector('.ws-result .ticket-name', { timeout: 3000 }).catch(() => {});
    const dt = Date.now() - t0;
    const winner = await text(p, '.ws-result .ticket-name');
    ok(!!winner && EIGHT.includes(winner) && dt < 1500, 'Skip: the winner at once, one of the names', `${winner} after ${dt} ms`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    ok(/lancer/i.test(await text(p, launch)), 'then the launch button is itself again', await text(p, launch));
    // the roulette skips too
    await view(p, 'options');
    await p.click('[aria-labelledby="home-anim-label"] [role="radio"]:nth-child(2)');
    await p.waitForTimeout(300);
    await p.click(launch);
    await p.waitForTimeout(1100);
    const t1 = Date.now();
    await p.click(launch);
    await p.waitForSelector('.ws-result .ticket-name', { timeout: 3000 }).catch(() => {});
    ok(await visible(p, '.ws-result'), 'the roulette skips too', `${Date.now() - t1} ms`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.click('[aria-labelledby="home-anim-label"] [role="radio"]:nth-child(1)');
    await ctx.close();
  }
}

// ── new: chances in the list, the last lists, the beat, the test ─────────────
if (only.includes('new')) {
  console.log(`\n── new: chances in the list, last lists, the ticket's beat, the test, ${base}`);
  const { ctx, p } = await page();
  const chances = () => p.evaluate(() => [...document.querySelectorAll('.wheel-box svg text, .wheel-box text')].map((t) => t.textContent.trim()).filter((t) => /%/.test(t)).map((t) => t.replace(/\s/g, ' ')).join(' | '));
  await paste(p, 'Alice 30 %\nBob 45 %\nChloé 25 %');
  ok((await names(p)).join() === 'Alice,Bob,Chloé' && (await summary(p)) === 'Chances inégales', '"Alice 30 %" pasted: the name in the list, 30 % on the wheel', `${(await names(p)).join()} ${await chances()}`);
  await field(p); await p.click('.pn-clear'); await p.waitForTimeout(250);
  ok((await summary(p)) === '', 'emptied: the chances leave with their list');
  await p.click('.pn-toast button'); await p.waitForTimeout(250);
  ok((await names(p)).join() === 'Alice,Bob,Chloé' && (await summary(p)) === 'Chances inégales', 'Undo brings the list back with its chances', await summary(p));
  await field(p); await p.click('.pn-clear'); await p.waitForTimeout(200);
  await p.fill('.pn-field', 'Dana 40 %\nEli\nFlo'); await p.waitForTimeout(350);
  ok((await p.locator('.pn-link').count()) === 1 && (await names(p))[0] === 'Dana 40 %', 'typed by hand: nothing changes by itself, a link offers it', await p.locator('.pn-link').first().textContent().catch(() => ''));
  await p.click('.pn-link'); await p.waitForTimeout(300);
  ok((await names(p)).join() === 'Dana,Eli,Flo' && (await summary(p)) === 'Chances inégales', 'one click: 40 % for Dana, the rest shared', `${(await names(p)).join()} ${await chances()}`);

  await setList(p, ['Uma', 'Vic', 'Wes', 'Xia']);
  await spin(p);
  await setList(p, ['Rouge', 'Vert', 'Bleu']);
  await p.reload({ waitUntil: 'load' }); await p.waitForSelector('.pn-field'); await p.waitForTimeout(900);
  const lists = await p.evaluate(() => [...document.querySelectorAll('.pn-lists button')].map((b) => b.textContent.trim()));
  ok(lists.length >= 1 && lists.length <= 3 && lists.some((l) => /^Uma/.test(l)), 'back on the page: the last lists, by name', lists.join(' | '));
  await p.locator('.pn-lists button', { hasText: 'Uma' }).click(); await p.waitForTimeout(300);
  ok((await names(p)).join() === 'Uma,Vic,Wes,Xia', 'one click brings one back', (await names(p)).join());
  await view(p, 'options'); await p.click('.pn-group.is-tools > .pn-tool.is-danger'); await p.waitForTimeout(250);
  ok(await visible(p, '.pn-options .pn-toast'), 'Forget offers Undo', await text(p, '.pn-options .pn-toast'));
  await view(p, 'list');
  ok(!(await visible(p, '.pn-lists')) && !(await p.evaluate(() => localStorage.getItem('rwp:home-lists') ?? '').then((v) => /Uma/.test(v))), 'Forget erases them from the device');

  await p.locator('.fair-test').scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  const before = await p.evaluate(() => [...document.querySelectorAll('.ft-name')].map((e) => e.textContent).join());
  ok(before === 'Uma,Vic,Wes,Xia', 'the test shows the visitor\'s own list', before);
  await p.click('.ft-go'); await p.waitForSelector('.fair-test.is-done', { timeout: 8000 }).catch(() => {});
  const shares = await p.evaluate(() => [...document.querySelectorAll('.ft-pct')].map((e) => parseFloat(e.textContent.replace(',', '.'))));
  ok(shares.length === 4 && Math.abs(shares.reduce((a, b) => a + b, 0) - 100) < 0.3 && shares.every((x) => x > 22 && x < 28) && new Set(shares).size > 1, '10,000 draws: four shares close to 25 %, none written in advance', shares.join(' '));
  await ctx.close();

  // The wheel stops, then the ticket a beat later. On a phone each is felt: a tap
  // when it stops, a pattern with the ticket (lib/haptics.ts).
  const ph = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const q = await ph.newPage();
  await q.addInitScript(() => { window.__taps = []; navigator.vibrate = (v) => { window.__taps.push([performance.now(), Array.isArray(v)]); return true; }; });
  await q.goto(FR, { waitUntil: 'load' }); await q.waitForSelector('.pn-field'); await q.waitForTimeout(900);
  await q.click('.ws-launch-mobile .btn-launch');
  await q.waitForSelector('.ws-result .ticket-name', { timeout: 20000 }); await q.waitForTimeout(200);
  const beat = await q.evaluate(() => { const win = window.__taps.findIndex((t) => t[1]); return win > 0 ? Math.round(window.__taps[win][0] - window.__taps[win - 1][0]) : -1; });
  ok(beat >= 350 && beat <= 700, 'the ticket comes a beat after the wheel stops', `${beat} ms`);
  await ph.close();
}

// ── phone ───────────────────────────────────────────────────────────────────
if (only.includes('phone')) {
  console.log(`\n── phone: 390x844 with touch, ${base}`);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error (phone)', String(e).slice(0, 200)));
  // (the phone's own share sheet, noted instead of shown)
  await p.addInitScript(() => { window.__shared = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__shared.push({ files: (d.files ?? []).map((f) => f.type).join(), text: d.text ?? '', url: d.url ?? '' }); }; });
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
      share: h('.ws-acts-mobile .pn-share'),
      foot: vis(document.querySelector('.ws-panel-foot')),
      field: parseFloat(getComputedStyle(document.querySelector('.pn-field')).fontSize),
      targets: [...h('.pn-tab'), ...h('.pn-import'), ...h('.pn-clear'), ...h('.pn-switch'), ...h('.ws-corner')],
      listY: document.querySelector('.pn-field').getBoundingClientRect().top,
      tilesY: document.querySelector('.ws-acts-mobile').getBoundingClientRect().top,
      listEnd: document.querySelector('.home-ws > .ws-panel').getBoundingClientRect().bottom,
      ad: vis(document.querySelector('.ad-rail')),
    };
  });
  ok(m.tabs === 2, 'before the first draw: the list and the options (phone)', String(m.tabs));
  ok(m.listY <= 660, 'the list begins on the first screen', `${Math.round(m.listY)} px of 844`);
  ok(!m.ad, 'no ad column on a phone');
  ok(m.launchUnderWheel && m.launchH >= 48, 'the launch button under the wheel, 48 px or more', String(m.launchH));
  ok(m.share.length === 1 && m.share[0] >= 44, 'one Share, 44 px or more', m.share.join());
  ok(m.tilesY >= m.listEnd - 1, 'after the list');
  ok(!m.foot, 'the panel\'s foot is not drawn twice on a phone');
  ok(m.field >= 16, 'the list field at 16 px (no zoom on iOS)', String(m.field));
  ok(m.targets.every((x) => x >= 44), 'the panel\'s buttons 44 px high or more', m.targets.join());
  await p.click('.ws-launch-mobile .btn-launch');
  await p.waitForSelector('.ws-result .ticket-name', { timeout: 20000 });
  const winner = await text(p, '.ws-result .ticket-name');
  const stub = await p.evaluate(() => {
    const t = document.querySelector('.ws-result .ticket'), r = t.getBoundingClientRect();
    const hit = (s) => { const b = t.querySelector(s).getBoundingClientRect(); const grow = parseFloat(getComputedStyle(t.querySelector(s), '::before').inset) || 0; return [b.width - 2 * grow, b.height - 2 * grow].map(Math.round).join('x'); };
    return { h: Math.round(r.height), buttons: [...t.querySelectorAll('button')].filter((b) => b.getClientRects().length).map((b) => b.getAttribute('aria-label') || b.textContent.trim()), close: hit('.ws-result-close') };
  });
  ok(stub.buttons.length === 4 && stub.h <= 420, 'the ticket: four controls, under half the screen', `${stub.h} px: ${stub.buttons.join(' | ')}`);
  ok(stub.close.split('x').every((v) => Number(v) >= 44), 'its cross takes a finger on 44 px', stub.close);
  await p.tap('.tkshare-btn');
  await p.waitForFunction(() => window.__shared.length > 0, null, { timeout: 8000 }).catch(() => {});
  const sent = await p.evaluate(() => window.__shared[0] ?? null);
  ok(!!sent && /image\/png/.test(sent.files) && sent.text.includes(winner) && !(await visible(p, '.tkshare-menu')), 'Share on the ticket: the phone\'s own share sheet, with the picture and the text, no menu before it', JSON.stringify(sent).slice(0, 140));
  await p.waitForTimeout(300);
  await p.click('.ws-result-close');
  await p.waitForTimeout(400);
  await p.click('#home-tab-results');
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    const sec = document.querySelector('.pn-body');
    const vis = (e) => !!e && e.getClientRects().length > 0;
    return {
      shown: vis(sec), inPanel: !!sec?.closest('.ws-panel'),
      first: sec?.querySelector('.ws-draw-name')?.textContent.trim(),
      tools: [...(sec?.querySelectorAll('.pn-results-tools button') ?? [])].map((b) => `${b.textContent.trim()}:${Math.round(b.getBoundingClientRect().height)}`),
    };
  });
  ok(r.shown && r.inPanel && r.first === winner, 'after a draw: the results in their tab, newest first', JSON.stringify(r));
  ok(r.tools.length === 3 && r.tools.every((x) => Number(x.split(':')[1]) >= 44), 'Copy, CSV, Clear for the results, 44 px or more', r.tools.join(' '));
  await ctx.close();
}

// ── wake: the page before its code has come ─────────────────────────────────
// The page is written with its tool in place: the code is held back, the boxes are
// measured, then the code comes and nothing may move.
if (only.includes('wake')) {
  console.log(`\n── wake: the page before its code, and when it comes, ${base}`);
  const open = async (path, w, h, touch, stored) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    if (stored) await ctx.addInitScript((v) => { try { localStorage.setItem('realwheelpicker_participants_v3', v); } catch { /* private mode */ } }, JSON.stringify(stored.map((pseudo) => ({ pseudo, weight: 1 }))));
    let come;
    const held = new Promise((r) => { come = r; });
    await p.route(/\.js(\?|$)/, async (r) => { await held; await r.continue(); });
    await p.goto(base + path, { waitUntil: 'commit' });
    await p.waitForSelector('.home-ws[data-waiting]');
    await p.waitForTimeout(700);
    return { ctx, p, come, awake: () => p.waitForFunction(() => !document.querySelector('.home-ws[data-waiting]'), null, { timeout: 20000 }) };
  };
  const boxes = (p) => p.evaluate(() => Object.fromEntries(['.home-h1-main', '.wheel-disc', '.btn-spin-center', '.ws-launch-desk .btn-launch', '.ws-launch-mobile .btn-launch', '.ws-panel', '.ws-panel textarea', '.pn-tabs', '.pn-label-row', '.pn-clear', '.pn-switch', '.home-proof', '.ws-corners', '.ws-panel .pn-share', '.ws-acts-mobile', '.page-body'].map((s) => {
    const e = document.querySelector(s), q = e?.getBoundingClientRect();
    return [s, q?.width ? [q.left, q.top, q.width, q.height].map((x) => Math.round(x)).join(' ') : null];
  })));
  const bad = [];
  let n = 0;
  for (const lang of langs) for (const [w, h, touch] of [[1440, 790, false], [390, 844, true]]) {
    const t = await open(HOMES[lang], w, h, touch);
    const before = await boxes(t.p);
    t.come();
    await t.awake();
    await t.p.waitForTimeout(700);
    const after = await boxes(t.p);
    n++;
    for (const k of Object.keys(before)) if (before[k] !== after[k]) bad.push(`${lang} ${w} ${k}: ${before[k]} -> ${after[k]}`);
    await t.ctx.close();
  }
  ok(!bad.length, `nothing moves when the code comes (${n} cases)`, bad.slice(0, 5).join(' | '));
  {
    const t = await open(HOMES.fr, 390, 844, true);
    await t.p.tap('.ws-launch-mobile .btn-launch');
    t.come();
    const won = await t.p.waitForSelector('.ws-result .ticket-name', { timeout: 20000 }).then(() => true, () => false);
    ok(won, 'a launch tapped before the code has come is kept, then made');
    await t.ctx.close();
  }
  {
    const mine = ['Zoé', 'Yanis', 'Xavier'];
    const t = await open(HOMES.fr, 1440, 790, false, mine);
    const look = () => t.p.evaluate(() => { const f = document.querySelector('.ws-panel textarea'); return { names: f.value.split('\n').join(), seen: getComputedStyle(f).color !== 'rgba(0, 0, 0, 0)' }; });
    const a1 = await look();
    t.come();
    await t.awake();
    await t.p.waitForTimeout(400);
    const a2 = await look();
    ok(!a1.seen && a2.seen && a2.names === mine.join(), 'someone who has a list of their own never sees the example', `${a1.seen ? a1.names : 'nothing'}, then ${a2.names}`);
    await t.ctx.close();
  }
}

// ── words: the 22 languages, every view, ten widths ─────────────────────────
if (only.includes('words')) {
  console.log(`\n── words: 22 languages, ten widths, ${base}`);
  // What does not fit, in the part of the page on show.
  const misfits = (p, root) => p.evaluate((sel) => {
    const out = [];
    const seen = (e) => { const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && Number(c.opacity) > 0.01 && !e.closest('.sr-only'); };
    const page = document.documentElement;
    if (page.scrollWidth > page.clientWidth) out.push(`page ${page.scrollWidth - page.clientWidth} px too wide`);
    for (const box of document.querySelectorAll(sel)) {
      if (!seen(box)) continue;
      for (const b of box.querySelectorAll('.pn-body, .pn-group, .pn-options, .pn-odds, .share-dlg-body')) if (b.scrollWidth > b.clientWidth + 1) out.push(`${b.className.split(' ')[0]} scrolls sideways by ${b.scrollWidth - b.clientWidth} px`);
      // words: inside the control that holds them
      const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const t = walk.currentNode, e = t.parentElement;
        if (!t.data.trim() || !e || !seen(e) || e.closest('textarea, select, .pn-odds-name, .pn-lists, .ws-draw-name, .ticket-name, svg')) continue;
        const range = document.createRange(); range.selectNodeContents(t);
        const r = range.getBoundingClientRect();
        const c = e.closest('button, a, label, p, .pn-row, .pn-label-row, dt, dd') ?? e;
        const h = c.getBoundingClientRect();
        if (r.left < h.left - 1 || r.right > h.right + 1 || r.top < h.top - 3 || r.bottom > h.bottom + 3) out.push(`"${t.data.trim().slice(0, 30)}" out of ${c.className?.split?.(' ')[0] || c.tagName}`);
        const cs = getComputedStyle(e);
        if (cs.overflowX !== 'visible' && e.scrollWidth > e.clientWidth + 1) out.push(`"${t.data.trim().slice(0, 30)}" cut`);
      }
      // controls: none on top of another (what a scrolled view hides is not on the screen)
      const shown = (e) => {
        const r = e.getBoundingClientRect(), q = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
          if (getComputedStyle(a).overflowY === 'visible') continue;
          const b = a.getBoundingClientRect();
          q.left = Math.max(q.left, b.left); q.right = Math.min(q.right, b.right); q.top = Math.max(q.top, b.top); q.bottom = Math.min(q.bottom, b.bottom);
        }
        return q;
      };
      const ctl = [...box.querySelectorAll('button, a, input, select')].filter((e) => seen(e) && !e.closest('.pn-odds, .pn-paper'));
      for (let i = 0; i < ctl.length; i++) for (let j = i + 1; j < ctl.length; j++) {
        if (ctl[i].contains(ctl[j]) || ctl[j].contains(ctl[i])) continue;
        const a = shown(ctl[i]), b = shown(ctl[j]);
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 2 && h > 2) out.push(`${(ctl[i].textContent || ctl[i].id).trim().slice(0, 20)} on ${(ctl[j].textContent || ctl[j].id).trim().slice(0, 20)}`);
      }
    }
    return [...new Set(out)];
  }, root);
  const bad = [];
  let looked = 0;
  const all = flag('langs', '') ? langs : Object.keys(HOMES);
  for (const lang of all) for (const touch of [false, true]) {
    const widths = touch ? [[320, 640], [360, 740], [390, 844], [768, 1024]] : [[1024, 700], [1180, 800], [1280, 720], [1366, 768], [1440, 790], [1920, 950]];
    const ctx = await browser.newContext({ viewport: { width: widths[0][0], height: widths[0][1] }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    await p.goto(`${base}${HOMES[lang]}?idle=1`, { waitUntil: 'load' });
    await p.waitForSelector('.pn-field', { timeout: 15000 });
    await p.waitForTimeout(700);
    const look = async (what, root) => {
      for (const [w, h] of widths) {
        await p.setViewportSize({ width: w, height: h });
        await settle(p); await p.waitForTimeout(60);
        looked++;
        for (const m of await misfits(p, root)) bad.push(`${lang} ${w} ${what}: ${m}`);
      }
    };
    const PANEL = '.home-ws > .ws-panel, .ws-corners, .ws-acts-mobile, .ws-launch-mobile';
    await look('list', PANEL);
    await view(p, 'options');
    await look('options', PANEL);
    await p.click('[aria-labelledby="home-anim-label"] [role="radio"]:nth-child(2)');
    await p.click('.pn-options .pn-switch');
    await p.waitForTimeout(200);
    await look('options, all on', PANEL);
    await p.click('[aria-labelledby="home-anim-label"] [role="radio"]:nth-child(1)');
    await view(p, 'list');
    await look('sliders', PANEL);
    await p.click('.pn-label-row [role="radio"]:nth-child(1)');
    await look('names of a weighted list', PANEL);
    await view(p, 'options');
    await p.click('.pn-options .pn-switch');
    await view(p, 'list');
    await p.click('.pn-group.is-often .pn-switch');
    await p.click(touch ? '.ws-launch-mobile .btn-launch' : launch);
    await p.waitForSelector('.ws-result .ticket-name', { timeout: 20000 });
    await p.waitForTimeout(300);
    await look('ticket, a name out', '.ws-result .ticket');
    await p.click('.ws-result-close'); await p.waitForTimeout(250);
    await look('list, a name out', PANEL);
    await p.click('.pn-group.is-often .pn-switch'); await p.waitForTimeout(150);
    await p.click(touch ? '.ws-launch-mobile .btn-launch' : launch);
    await p.waitForSelector('.ws-result .ticket-name', { timeout: 20000 });
    await p.waitForTimeout(300);
    await look('ticket', '.ws-result .ticket');
    if (!touch) { await p.click('.tkshare-btn'); await p.waitForTimeout(250); await look('ticket, menu', '.tkshare-menu'); await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
    await p.click('.ws-result-close'); await p.waitForTimeout(250);
    await view(p, 'results');
    await look('results', PANEL);
    await p.locator('.pn-share:visible').first().click(); await p.waitForTimeout(400);
    await look('share window', 'dialog.share-dlg[open]');
    await ctx.close();
  }
  ok(!bad.length, `no word cut, nothing on top of anything (${all.length} languages, ${looked} views looked at)`, bad.length ? `${bad.length}` : '');
  for (const b of bad.slice(0, Number(flag('show', '60')))) console.log(`      ${b}`);
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
