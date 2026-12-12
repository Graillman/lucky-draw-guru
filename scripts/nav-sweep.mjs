// Sweep of the top bar on a served copy of the site (the offline harness, or a preview):
// the 22 languages × the widths of a computer and of a phone.
//   node scripts/nav-sweep.mjs <base url> [--langs=fr,de] [--date=2027-02-10] [--menu] [--quiet]
// For every case it checks:
//   - the bar is 49 px high (48 + its border) and nothing sticks out of the window;
//   - the logo, the middle group and the end group do not touch; pills on one line, none cut,
//     no label wrapped; "More tools" (a word) is there; the middle group's offset from the page's centre;
//   - nothing moves when the island wakes (the same boxes with and without scripts);
//   - phones: the button says "Tools", targets are 44 px high, the Secret Santa keeps a name or folds to its hat;
//   - with --menu: the open panel fits in the window, no tile's text is cut, tiles of a phone are ≥ 56 px.
// --date sets the visitor's day (the Secret Santa season is read in the browser).
// Playwright: the project's, or the one named by PLAYWRIGHT; Chrome: CHROME or /usr/bin/google-chrome.
import { loadNav, LANGS } from './nav-load.mjs';

const base = process.argv[2];
if (!base) { console.error('usage: node scripts/nav-sweep.mjs <base url> [--langs=..] [--date=YYYY-MM-DD] [--menu]'); process.exit(2); }
const arg = (n, d) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const has = (n) => process.argv.includes(`--${n}`);
let pw;
try { pw = await import('playwright'); } catch { pw = await import(process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright/index.mjs'); }
const nav = await loadNav();
const langs = arg('langs', '') ? arg('langs', '').split(',') : LANGS;
const DESK = [1024, 1100, 1180, 1280, 1366, 1440, 1920];
const PHONE = [360, 390, 430];
const date = arg('date', '');
const wantMenu = has('menu');

// real scrollbars, as in a visitor's Chrome on Windows: the page's centre is the centre of what is left
const browser = await pw.chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', ignoreDefaultArgs: ['--hide-scrollbars'] });
const fails = [];
const rows = [];

const stubDate = (iso) => {
  const fixed = new Date(iso + 'T12:00:00').getTime();
  const Real = Date;
  class Fixed extends Real { constructor(...a) { if (a.length) super(...a); else super(fixed); } static now() { return fixed; } }
  window.Date = Fixed;
};

// what stands in the bar, as boxes
const readBar = () => {
  const box = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, r: Math.round(r.right * 10) / 10 }; };
  const shown = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const header = document.querySelector('header.site-bar');
  if (!header) return { error: 'no bar' };
  const bar = header.querySelector('.bar');
  const fit = header.querySelector('.bar-fit');
  const fitBox = fit.getBoundingClientRect();
  const items = [...fit.querySelectorAll('a')].filter(shown).map((el) => {
    const b = box(el);
    const label = [...el.querySelectorAll('.pill-label')].find(shown) || el;
    const lb = label.getBoundingClientRect();
    // on the line the bar shows, or folded to the hidden second line
    const onLine = lb.top >= fitBox.top - 1 && lb.bottom <= fitBox.bottom + 1 && b.y < fitBox.top + 30;
    return { cls: el.className.replace(/\s+/g, '.'), text: (label.textContent || '').trim(), ...b, onLine, labelShown: el === label ? true : (lb.top < fitBox.bottom - 4 && lb.bottom > fitBox.top + 4 && lb.top - b.y < 30), lines: el === label ? 1 : Math.max(1, Math.round(lb.height / (parseFloat(getComputedStyle(label).lineHeight) || 17))), folded: el.getAttribute('aria-hidden') === 'true' };
  });
  const more = header.querySelector('.bar-more');
  const moreLabel = [...more.querySelectorAll('.bar-more-label')].find(shown);
  const logo = header.querySelector('.bar-logo');
  const end = header.querySelector('.bar-end');
  const endItems = [...end.querySelectorAll('button')].filter(shown).map((el) => ({ cls: el.className.split(' ')[0], ...box(el) }));
  const visible = items.filter((i) => i.onLine);
  const mb = more.getBoundingClientRect();
  const left = Math.min(...visible.map((i) => i.x), mb.left);
  const right = Math.max(...visible.map((i) => i.r), mb.right);
  // the middle of the bar as the server sends it and as the island leaves it: the same markup?
  const strip = (h) => h.replace(/ (tabindex|aria-hidden|aria-current|style)="[^"]*"/g, '');
  const markup = strip(logo.outerHTML + header.querySelector('.bar-nav').outerHTML);
  return {
    barH: Math.round(header.getBoundingClientRect().height * 10) / 10,
    docW: document.documentElement.scrollWidth, winW: document.documentElement.clientWidth,
    logo: box(logo), more: { ...box(more), text: moreLabel ? moreLabel.textContent.trim() : '' }, end: box(end), endItems,
    items, group: { x: left, r: right, centre: (left + right) / 2 }, barBox: box(bar), markup,
    hydration: (window.__hydrationErrors || []).slice(0, 2), season: document.documentElement.getAttribute('data-season') || '',
  };
};

async function desk(lang) {
  const route = nav.homePath(lang);
  const ctx = await browser.newContext({ viewport: { width: DESK[0], height: 800 }, deviceScaleFactor: 1 });
  if (date) await ctx.addInitScript(stubDate, date);
  const page = await ctx.newPage();
  const still = await ctx.newPage(); // the same page without scripts: the bar as the server sends it
  await page.goto(base + route + '?idle=1', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  // without the site's scripts the season attribute is not set either: set it the way the inline line does
  await still.goto(base + route + '?nojs=1', { waitUntil: 'load' });
  // (the harness's stand-in for the language menu sends a button in a button; the browser sets them side by side: drop the empty one)
  await still.evaluate(() => document.querySelectorAll('.bar-end [data-stub]').forEach((b) => { if (b.tagName === 'BUTTON' && !b.firstChild) b.remove(); }));
  const line = [];
  for (const w of DESK) {
    await page.setViewportSize({ width: w, height: 800 });
    await still.setViewportSize({ width: w, height: 800 });
    // (a page behind another one is not laid out again at once: each is brought to the front before it is read)
    await still.bringToFront();
    await still.waitForTimeout(80);
    const b = await still.evaluate(readBar);
    await page.bringToFront();
    // two frames (the island reads the line again after a resize), then its new render
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 120)))));
    await page.waitForTimeout(150);
    const a = await page.evaluate(readBar);
    const tag = `${lang} ${w}`;
    if (a.error) { fails.push(`${tag}: ${a.error}`); continue; }
    if (a.barH !== 49) fails.push(`${tag}: bar is ${a.barH} px high`);
    if (a.docW > a.winW) fails.push(`${tag}: the page is ${a.docW - a.winW} px wider than the window`);
    const vis = a.items.filter((i) => i.onLine);
    // (in Arabic the logo is on the right and the end group on the left)
    const sides = [a.logo, ...a.endItems];
    const before = Math.max(...sides.filter((s) => s.x < a.group.centre).map((s) => s.r), 0);
    const after = Math.min(...sides.filter((s) => s.x > a.group.centre).map((s) => s.x), a.winW);
    if (before > a.group.x - 4 || after < a.group.r + 4) fails.push(`${tag}: the group touches a side (${before} | ${a.group.x}–${a.group.r} | ${after})`);
    if (Math.max(a.end.r, a.logo.r) > a.winW - 8 + 0.5 || Math.min(a.end.x, a.logo.x) < 8 - 0.5) fails.push(`${tag}: a side sticks out`);
    const firstEnd = after, groupEnd = a.group.r;
    for (const i of vis) {
      if (i.lines > 1) fails.push(`${tag}: "${i.text}" is on ${i.lines} lines`);
      if (i.h > 37 && !i.cls.includes('bar-fit')) fails.push(`${tag}: "${i.text}" is ${i.h} px high`);
      if (i.folded) fails.push(`${tag}: "${i.text}" is on the line but marked folded`);
    }
    for (const i of a.items.filter((x) => !x.onLine)) if (!i.folded) fails.push(`${tag}: "${i.text}" is folded but still in the keyboard's path`);
    if (!a.more.text || a.more.text.length < 2) fails.push(`${tag}: "More tools" has no word`);
    if (!vis.some((i) => i.cls.includes('tool-pill') && !i.cls.includes('nav-santa'))) fails.push(`${tag}: no tool pill on the bar`);
    // nothing moves when the island wakes: same markup, same boxes (the end group is left out: the
    // harness's stand-in for the language menu nests two buttons, which the browser undoes)
    if (w === DESK[0] && (b.error || a.markup !== b.markup)) fails.push(`${lang}: the island does not draw the markup the server sent`);
    const key = (r) => JSON.stringify([r.logo.x, r.more.x, r.more.w, r.items.map((i) => [i.x, i.y, i.w])]);
    if (b.error || key(a) !== key(b)) fails.push(`${tag}: the bar is not the same before and after the island wakes`);
    const off = Math.round((a.group.centre - a.winW / 2) * 10) / 10;
    line.push({ w, pills: vis.filter((i) => i.cls.includes('tool-pill')).length, home: vis.some((i) => i.cls.includes('bar-home')), off, room: Math.round(Math.min(a.group.x - before, firstEnd - groupEnd)), names: vis.map((i) => i.text) });
  }
  // the open panel
  let menu = '';
  if (wantMenu) {
    for (const w of [1440, 1024]) {
      await page.setViewportSize({ width: w, height: w === 1024 ? 700 : 900 });
      await page.click('.bar-more');
      await page.waitForSelector('.tools-panel');
      const m = await page.evaluate(() => {
        const p = document.querySelector('.tools-panel');
        const r = p.getBoundingClientRect();
        const tiles = [...p.querySelectorAll('.tool-tile')];
        const cut = tiles.filter((t) => [...t.querySelectorAll('.tool-tile-label, .tool-tile-sub')].some((e) => e.scrollWidth > e.clientWidth + 1)).map((t) => t.textContent.trim().slice(0, 30));
        const two = tiles.filter((t) => { const s = t.querySelector('.tool-tile-sub'); return s && s.getBoundingClientRect().height > parseFloat(getComputedStyle(s).lineHeight) * 1.5; }).map((t) => t.querySelector('.tool-tile-sub').textContent);
        const twoLabel = tiles.filter((t) => { const s = t.querySelector('.tool-tile-label'); return s.getBoundingClientRect().height > parseFloat(getComputedStyle(s).lineHeight) * 1.5; }).map((t) => t.querySelector('.tool-tile-label').textContent);
        return { x: r.left, r: r.right, y: r.top, b: r.bottom, h: r.height, scroll: p.scrollHeight > p.clientHeight + 1, tiles: tiles.length, cut, two, twoLabel, vw: document.documentElement.clientWidth, vh: window.innerHeight, expanded: document.querySelector('.bar-more').getAttribute('aria-expanded'), centre: (r.left + r.right) / 2 };
      });
      const tag = `${lang} ${w} menu`;
      if (m.x < 0 || m.r > m.vw || m.b > m.vh) fails.push(`${tag}: the panel leaves the window (${Math.round(m.x)}–${Math.round(m.r)} × ${Math.round(m.y)}–${Math.round(m.b)} in ${m.vw}×${m.vh})`);
      if (m.expanded !== 'true') fails.push(`${tag}: aria-expanded is ${m.expanded}`);
      if (m.cut.length) fails.push(`${tag}: text cut in ${m.cut.join(' | ')}`);
      if (Math.abs(m.centre - m.vw / 2) > 1) fails.push(`${tag}: the panel is ${Math.round(m.centre - m.vw / 2)} px off centre`);
      if (w === 1440) menu = `${m.tiles} tiles, ${Math.round(m.h)} px${m.scroll ? ' (scrolls)' : ''}${m.two.length ? `, subtitle on two lines: ${m.two.join(' | ')}` : ''}${m.twoLabel.length ? `, label on two lines: ${m.twoLabel.join(' | ')}` : ''}`;
      if (w === 1440) {
        // the keyboard: down from the button to the first tile, arrows among the tiles, Tab out closes
        await page.keyboard.press('Escape');
        await page.focus('.bar-more');
        await page.keyboard.press('ArrowDown');
        await page.waitForSelector('.tools-panel');
        await page.waitForTimeout(80);
        const spot = () => page.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); return { tile: e.classList.contains('tool-tile'), x: Math.round(r.left), y: Math.round(r.top), text: e.textContent.trim().slice(0, 20) }; });
        const k0 = await spot();
        await page.keyboard.press('ArrowDown'); const k1 = await spot();
        await page.keyboard.press('ArrowDown'); const k2 = await spot();
        await page.keyboard.press(lang === 'ar' ? 'ArrowLeft' : 'ArrowRight'); const k3 = await spot();
        await page.keyboard.press('End'); const k4 = await spot();
        if (!k0.tile) fails.push(`${tag}: ArrowDown on the button does not reach the first tile`);
        if (!(k1.y > k0.y) || !(k2.y > k1.y)) fails.push(`${tag}: ArrowDown does not go down (${k0.text} → ${k1.text} → ${k2.text})`);
        if (!(lang === 'ar' ? k3.x < k2.x : k3.x > k2.x)) fails.push(`${tag}: the side arrow does not change column (${k2.text} → ${k3.text})`);
        await page.keyboard.press('Tab');
        await page.waitForTimeout(80);
        if (await page.evaluate(() => !!document.querySelector('.tools-panel'))) fails.push(`${tag}: the panel stays open when the keyboard leaves it (after ${k4.text})`);
        if (!(await page.evaluate(() => !!document.querySelector('.tools-panel')))) await page.click('.bar-more');
        await page.waitForSelector('.tools-panel');
      }
      await page.keyboard.press('Escape');
      await page.waitForTimeout(60);
      const closed = await page.evaluate(() => ({ open: !!document.querySelector('.tools-panel'), focus: document.activeElement && document.activeElement.className }));
      if (closed.open || !String(closed.focus).includes('bar-more')) fails.push(`${tag}: Escape does not close the panel and give the focus back`);
    }
  }
  rows.push({ lang, line, menu });
  await ctx.close();
}

async function phone(lang) {
  const route = nav.homePath(lang);
  const out = [];
  for (const w of PHONE) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    if (date) await ctx.addInitScript(stubDate, date);
    const page = await ctx.newPage();
    await page.goto(base + route + '?idle=1', { waitUntil: 'load' });
    await page.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(400);
    const a = await page.evaluate(readBar);
    const tag = `${lang} ${w}`;
    if (a.error) { fails.push(`${tag}: ${a.error}`); await ctx.close(); continue; }
    if (a.barH !== 49) fails.push(`${tag}: bar is ${a.barH} px high`);
    if (a.docW > a.winW) fails.push(`${tag}: the page is ${a.docW - a.winW} px wider than the window`);
    const want = nav.NAV_WORDS[lang].tools;
    if (a.more.text !== want) fails.push(`${tag}: the button says "${a.more.text}", not "${want}"`);
    if (a.more.h < 44) fails.push(`${tag}: the Tools button is ${a.more.h} px high`);
    const lang_ = await page.evaluate(() => { const b = document.querySelector('.bar-end .lang-trigger'); const r = b.getBoundingClientRect(); return { h: r.height, w: r.width, r: r.right }; });
    if (lang_.h < 44) fails.push(`${tag}: the language button is ${lang_.h} px high`);
    if (lang_.r > a.winW + 0.5) fails.push(`${tag}: the language button leaves the screen`);
    if (a.more.x < a.end.r - 0.5 && a.end.x < a.more.r - 0.5) fails.push(`${tag}: Tools touches the language button`);
    const santa = a.items.find((i) => i.cls.includes('nav-santa'));
    if (santa) {
      if (santa.h < 44) fails.push(`${tag}: the Secret Santa pill is ${santa.h} px high`);
      const hits = (o) => santa.x < o.r - 0.5 && o.x < santa.r - 0.5;
      if (hits(a.logo) || hits(a.more)) fails.push(`${tag}: the Secret Santa pill touches its neighbours`);
    }
    if (a.items.some((i) => i.cls.includes('tool-pill') && !i.cls.includes('nav-santa'))) fails.push(`${tag}: a tool pill shows on a phone`);
    out.push(`${w}:${santa ? (santa.labelShown ? `"${santa.text}"` : 'hat') : '—'}`);
    if (wantMenu) {
      await page.click('.bar-more');
      await page.waitForSelector('.tools-panel');
      const m = await page.evaluate(() => {
        const p = document.querySelector('.tools-panel');
        const r = p.getBoundingClientRect();
        const tiles = [...p.querySelectorAll('.tools-list .tool-tile')];
        const cut = tiles.filter((t) => { const e = t.querySelector('.tool-tile-label'); return e.scrollWidth > e.clientWidth + 1; }).map((t) => t.textContent.trim().slice(0, 30));
        const xs = new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().left)));
        return { x: r.left, r: r.right, b: r.bottom, vw: document.documentElement.clientWidth, vh: window.innerHeight, minH: Math.min(...tiles.map((t) => t.getBoundingClientRect().height)), cols: xs.size, cut, theme: !!p.querySelector('.tools-theme') && getComputedStyle(p.querySelector('.tools-theme')).display !== 'none', docW: document.documentElement.scrollWidth };
      });
      if (Math.round(m.x) !== 0 || Math.round(m.r) !== m.vw) fails.push(`${tag} sheet: not as wide as the screen (${m.x}–${m.r})`);
      if (m.b > m.vh + 0.5) fails.push(`${tag} sheet: taller than the screen`);
      if (m.minH < 56) fails.push(`${tag} sheet: a tile is ${m.minH} px high`);
      if (m.cols !== 2) fails.push(`${tag} sheet: ${m.cols} columns`);
      if (m.cut.length) fails.push(`${tag} sheet: text cut in ${m.cut.join(' | ')}`);
      if (!m.theme) fails.push(`${tag} sheet: no theme button`);
      if (m.docW > m.vw) fails.push(`${tag} sheet: the page became wider than the screen`);
    }
    await ctx.close();
  }
  rows.find((r) => r.lang === lang).phone = out.join(' ');
}

const queue = [...langs];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) { const l = queue.shift(); await desk(l); await phone(l); } }));
await browser.close();

rows.sort((a, b) => langs.indexOf(a.lang) - langs.indexOf(b.lang));
if (!has('quiet')) {
  console.log(`lang  pills on the bar at ${DESK.join(' / ')}   (h = home link shown; off = group centre − page centre at 1440)   phone: Secret Santa at ${PHONE.join(' / ')}`);
  for (const r of rows) {
    const l = r.line;
    const at1440 = l.find((x) => x.w === 1440) || {};
    console.log(`${r.lang}    ${l.map((x) => `${x.pills}${x.home ? 'h' : ''}`).join(' / ')}   off ${at1440.off}   ${at1440.names ? at1440.names.join(' · ') : ''}   | ${r.phone || ''}${r.menu ? `   | ${r.menu}` : ''}`);
  }
}
const worstOff = Math.max(...rows.flatMap((r) => r.line.filter((x) => x.w >= 1280).map((x) => Math.abs(x.off))));
console.log(`\n${rows.length} languages, ${DESK.length} computer widths, ${PHONE.length} phone widths${date ? `, day ${date}` : ''}; largest offset of the group from the page's centre at ≥ 1280 px: ${worstOff} px`);
if (fails.length) { console.log(`\n${fails.length} problem(s):`); for (const f of fails.slice(0, Number(arg('max', '30')))) console.log('  ' + f.slice(0, 220)); }
else console.log('no problem found');
process.exit(fails.length ? 1 : 0);
