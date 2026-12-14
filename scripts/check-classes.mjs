// Proof of the classes remembered on this device (components/ClassLists.tsx)
// on the name pages that open the feature, in a real browser: SimpleWheelIsland
// (/roue-des-noms, /rueda-de-la-suerte, /roleta-de-nomes, /namenrad,
// /ruota-dei-nomi) and SEOPageIsland (/wheel-of-names, /classroom-picker).
//
//   node scripts/check-classes.mjs <base url> [--pages=/roue-des-noms,/wheel-of-names,/classroom-picker,/namenrad]
//   e.g. PLAYWRIGHT=/opt/npm-tools/node_modules/playwright/index.mjs node scripts/check-classes.mjs http://127.0.0.1:8835
//
// Needs Playwright and Chrome (set PLAYWRIGHT to the module's path if it is not
// installed in the project). Each page, in fresh browser profiles at 1470x830
// with reduced motion (a spin takes 1.2 s):
//  classes   two classes: a typed list saved as a class, a new empty class
//            filled in, a switch back; the menu lists the last used first
//  round     a full round on a class of 6: each name drawn exactly once, the
//            counter going 6 → 1, then the round restarts by itself (6 / 6)
//  absent    a name marked away today: never drawn in the next round of the
//            five others; the counter says 5 and "1 absent"
//  reload    the class open again, its names, its round, the absence, its log
//            on the board
//  rename    rename; delete, then Undo (no confirm window)
//  export    all classes (.json), the names (.csv), the log (.csv with the
//            class, the name, the date and the time)
//  import    the .json in a clean browser profile: the same classes, names,
//            rounds and logs; a link whose # carries a class adds it there
//  keyboard  the menu opens on Enter and ArrowDown, arrows move, Escape closes
//            it back to its button; a class saved, attendance taken with Space,
//            a rename cancelled with Escape, a delete undone, all from the keyboard
//  carry     (pages with their own "Remove each winner" switch) a list whose
//            round took two names out of the box, saved as a class: the class
//            has all six names, the two count as picked (4 / 6)
//  privacy   no request leaves the page with a name of a class in it
// Exit code 1 when a check fails.
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8835').replace(/\/$/, '');
const flag = (n, d) => { const f = args.find((x) => x.startsWith(`--${n}=`)); return f ? f.slice(n.length + 3) : d; };
const pages = flag('pages', '/roue-des-noms,/wheel-of-names,/classroom-picker,/namenrad').split(',').filter(Boolean);

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: exe });

let failed = 0;
const ok = (cond, label, detail = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!cond) failed++; };

const SIX = ['Adam', 'Béa', 'Chloé', 'David', 'Emma', 'Farid'];
const THREE = ['Zoé', 'Yanis', 'Xavier'];
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();

/** A fresh browser profile: nothing kept from another test. */
async function profile() {
  const ctx = await browser.newContext({ viewport: { width: 1470, height: 830 }, reducedMotion: 'reduce', acceptDownloads: true });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  const p = await ctx.newPage();
  const errors = [];
  const leaks = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|supabase|ERR_TUNNEL|403/i.test(m.text())) errors.push(m.text()); });
  // Every request the page makes: none may carry a name of a class (fragments are never sent).
  p.on('request', (r) => {
    const sent = `${r.url()} ${r.postData() ?? ''}`;
    if ([...SIX, ...THREE].some((n) => sent.includes(n) || sent.includes(encodeURIComponent(n))) || /[#&]class=/.test(r.url())) leaks.push(r.url().slice(0, 120));
  });
  return { ctx, p, errors, leaks };
}
async function open(p, route) {
  await p.goto(base + route + (route.includes('?') ? '&' : '?') + 'idle=1', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 10000 }).catch(() => {});
  await p.waitForSelector('.cl-switch', { timeout: 10000 });
  await p.waitForTimeout(300);
}
const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('rwp:classes') || '{"classes":[]}').classes);
const byName = async (p, name) => (await store(p)).find((c) => c.name === name);
const switchName = (p) => p.locator('.cl-switch-name').textContent();
/** The line under the row: "Not picked yet: 4 / 6 · 1 absent", as numbers. */
const status = (p) => p.evaluate(() => {
  const s = document.querySelector('.cl-status');
  if (!s) return null;
  const spans = s.querySelectorAll('span');
  const m = /(\d+)\s*\/\s*(\d+)/.exec(spans[0]?.textContent || '');
  const away = spans.length > 1 ? Number((/(\d+)/.exec(spans[1].textContent || '') || [])[1]) : 0;
  return { left: m ? Number(m[1]) : null, total: m ? Number(m[2]) : null, away, text: (s.textContent || '').trim() };
});
async function waitStatus(p) {
  await p.waitForSelector('.cl-status', { timeout: 7000 }).catch(() => {});
  return status(p);
}
async function menu(p, act, name) {
  await p.click('.cl-switch');
  await p.waitForSelector('.cl-menu');
  const item = name ? p.locator(`.cl-menu [data-cl="${act}"]`, { hasText: name }) : p.locator(`.cl-menu [data-cl="${act}"]`);
  await item.click();
}
async function nameIt(p, name) {
  await p.waitForSelector('.cl-input');
  await p.fill('.cl-input', name);
  await p.press('.cl-input', 'Enter');
  await p.waitForSelector('.cl-switch');
}
async function typeList(p, names) {
  await p.locator('.ws-panel textarea').first().fill(names.join('\n'));
  await p.waitForTimeout(200);
}
const boxNames = (p) => p.locator('.ws-panel textarea').first().inputValue().then((v) => v.split('\n').map((s) => s.trim()).filter(Boolean));
/** One spin: the hub of the wheel, the ticket, Escape. Returns the name the class logged. */
async function spin(p, className) {
  const before = (await byName(p, className))?.log.length ?? 0;
  await p.click('.btn-spin-center');
  await p.waitForSelector('.ws-result', { timeout: 9000 });
  await p.waitForTimeout(120);
  await p.keyboard.press('Escape');
  await p.waitForSelector('.ws-result', { state: 'detached', timeout: 5000 });
  const c = await byName(p, className);
  return c && c.log.length === before + 1 ? c.log[c.log.length - 1].name : null;
}
const read = async (download) => fs.readFileSync(await download.path(), 'utf8');
const csvRows = (text) => {
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n/).filter(Boolean);
  const sep = lines[0].includes(';') ? ';' : ',';
  return lines.map((l) => l.split(sep).map((c) => c.replace(/^"|"$/g, '')));
};

for (const route of pages) {
  console.log(`\n── ${route}`);
  const { ctx, p, errors, leaks } = await profile();
  await open(p, route);
  const lang = await p.evaluate(() => document.documentElement.lang || 'en');

  // ── classes ───────────────────────────────────────────────────────────────
  const quickLabel = (await switchName(p)).trim();
  await typeList(p, SIX);
  await menu(p, 'save');
  await nameIt(p, 'Classe A');
  ok((await switchName(p)) === 'Classe A', `[${lang}] a typed list saved as a class`, quickLabel + ' → Classe A');
  ok((await byName(p, 'Classe A'))?.names.join() === SIX.join(), `[${lang}] the class holds the six names`);
  await menu(p, 'new');
  await nameIt(p, 'Classe B');
  ok((await boxNames(p)).length === 0, `[${lang}] a new class starts empty, the box ready for a paste`);
  await typeList(p, THREE);
  ok((await byName(p, 'Classe B'))?.names.join() === THREE.join(), `[${lang}] the second class takes what is typed`);
  const order = await p.evaluate(async () => {
    document.querySelector('.cl-switch').click();
    await new Promise((r) => setTimeout(r, 250));
    const items = [...document.querySelectorAll('.cl-menu [data-cl="class"]')].map((e) => e.textContent.replace(/\d+$/, '').trim());
    document.querySelector('.cl-switch').click();
    return items;
  });
  ok(order.join() === 'Classe B,Classe A', `[${lang}] the menu lists the last used first`, order.join(', '));
  await p.waitForTimeout(200);
  await menu(p, 'class', 'Classe A');
  ok((await switchName(p)) === 'Classe A' && (await boxNames(p)).join() === SIX.join(), `[${lang}] one tap back to the first class, its names in the box`);

  // ── round ─────────────────────────────────────────────────────────────────
  const counters = [];
  const drawn = [];
  for (let i = 0; i < 6; i++) {
    const st = await waitStatus(p);
    counters.push(`${st?.left}/${st?.total}`);
    drawn.push(await spin(p, 'Classe A'));
  }
  ok(counters.join(' ') === '6/6 5/6 4/6 3/6 2/6 1/6', `[${lang}] the counter before each pick`, counters.join(' '));
  ok(new Set(drawn).size === 6 && drawn.every((n) => SIX.includes(n)), `[${lang}] six spins: each name exactly once`, drawn.join(', '));
  ok(await p.locator('.cl-toast').isVisible(), `[${lang}] the end of the round is said`, (await p.locator('.cl-toast').textContent().catch(() => ''))?.trim());
  const restarted = await waitStatus(p);
  const a1 = await byName(p, 'Classe A');
  ok(restarted?.left === 6 && restarted?.total === 6 && a1.round.length === 0, `[${lang}] then the round restarts by itself`, restarted?.text);

  // ── absent ────────────────────────────────────────────────────────────────
  await p.click('.cl-attend');
  await p.waitForSelector('.cl-roster');
  ok(await p.locator('.cl-roster .cl-chip').count() === 6, `[${lang}] attendance shows the class in place of the box`);
  await p.locator('.cl-chip', { hasText: 'Chloé' }).click();
  const st5 = await status(p);
  ok(st5?.left === 5 && st5?.total === 5 && st5?.away === 1, `[${lang}] Chloé away today: the counter says 5 and 1 absent`, st5?.text);
  await p.click('.cl-roster-foot .cl-btn');
  ok(await p.locator('.ws-panel textarea').count() > 0 && (await boxNames(p)).includes('Chloé'), `[${lang}] Done: the box is back, Chloé still in the list`);
  const five = [];
  for (let i = 0; i < 5; i++) five.push(await spin(p, 'Classe A'));
  ok(!five.includes('Chloé') && new Set(five).size === 5, `[${lang}] the next round draws the five others, once each`, five.join(', '));
  await waitStatus(p);
  const two = [await spin(p, 'Classe A'), await spin(p, 'Classe A')];
  const beforeReload = await status(p);
  const logLength = (await byName(p, 'Classe A')).log.length;

  // ── reload ────────────────────────────────────────────────────────────────
  await p.reload({ waitUntil: 'load' });
  await p.waitForSelector('.cl-switch');
  await p.waitForTimeout(500);
  const after = await status(p);
  const a2 = await byName(p, 'Classe A');
  ok((await switchName(p)) === 'Classe A', `[${lang}] reload: the class is open again`);
  ok((await boxNames(p)).join() === SIX.join(), `[${lang}] reload: its names in the box`);
  ok(after?.left === 3 && after?.total === 5 && after?.away === 1 && after?.text === beforeReload?.text, `[${lang}] reload: the round and the absence kept`, `${beforeReload?.text} → ${after?.text}`);
  ok(a2.round.join() === two.join(), `[${lang}] reload: the two drawn in this round`, a2.round.join(', '));
  const rows = await p.locator('.work-board .ws-draw').count();
  ok(rows === logLength && logLength === 13, `[${lang}] reload: the class's 13 picks on the board`, `${rows} rows`);
  ok((await p.locator('.work-board .cl-board-class').textContent())?.trim() === 'Classe A', `[${lang}] the board names the class`);

  // ── rename, delete, Undo ──────────────────────────────────────────────────
  await menu(p, 'rename');
  await nameIt(p, 'Classe A2');
  ok((await switchName(p)) === 'Classe A2' && !!(await byName(p, 'Classe A2')), `[${lang}] renamed`);
  await menu(p, 'delete');
  await p.waitForSelector('.cl-toast button');
  const gone = await store(p);
  ok(gone.length === 1 && (await switchName(p)).trim() === quickLabel, `[${lang}] deleted at once, no confirm window`, `${gone.length} class left`);
  ok(await p.evaluate(() => document.activeElement?.closest('.cl-toast') != null), `[${lang}] the focus is on Undo`);
  await p.click('.cl-toast button');
  const back = await byName(p, 'Classe A2');
  ok((await store(p)).length === 2 && back?.log.length === 13 && (await switchName(p)) === 'Classe A2', `[${lang}] Undo: the class is back with its log, open`);

  // ── export ────────────────────────────────────────────────────────────────
  const [dlJson] = await Promise.all([p.waitForEvent('download'), menu(p, 'json')]);
  const jsonText = await read(dlJson);
  const file = JSON.parse(jsonText);
  const jsonPath = `/tmp/check-classes-${lang}.json`;
  fs.writeFileSync(jsonPath, jsonText);
  ok(file.classes?.length === 2 && file.classes.some((c) => c.name === 'Classe A2' && c.names.join() === SIX.join() && c.log.length === 13), `[${lang}] .json: both classes, names and logs`, dlJson.suggestedFilename());
  const [dlNames] = await Promise.all([p.waitForEvent('download'), menu(p, 'names')]);
  const names = csvRows(await read(dlNames));
  ok(names.length === 7 && names.slice(1).map((r) => r[0]).join() === SIX.join(), `[${lang}] names .csv: a header and the six names`, `${dlNames.suggestedFilename()}: ${names[0][0]}, ${names[1][0]}…`);
  const [dlLog] = await Promise.all([p.waitForEvent('download'), p.locator('.work-board .ws-board-tools button').nth(1).click()]);
  const log = csvRows(await read(dlLog));
  const okRows = log.slice(1).every((r) => r.length === 5 && r[1] === 'Classe A2' && SIX.includes(r[2]) && r[3] === today && /^\d\d:\d\d$/.test(r[4]));
  ok(log.length === 14 && log[0].length === 5 && okRows, `[${lang}] log .csv: #, class, name, date, time, 13 rows`, `${dlLog.suggestedFilename()}: ${log[0].join(' | ')} / ${log[1].join(' | ')}`);
  ok(/classe-a2-\d{4}-\d\d-\d\d\.csv$/.test(dlLog.suggestedFilename()), `[${lang}] the log's file is named after the class and the day`);

  // ── link ──────────────────────────────────────────────────────────────────
  await menu(p, 'link');
  await p.waitForTimeout(300);
  const link = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  ok(/#class=[A-Za-z0-9_-]+$/.test(link) && !link.includes('Adam'), `[${lang}] a link carries the class after the #`, link.slice(0, 70) + '…');

  // ── import into a clean profile ───────────────────────────────────────────
  const clean = await profile();
  await open(clean.p, route);
  ok((await store(clean.p)).length === 0, `[${lang}] clean profile: no class`);
  await clean.p.click('.cl-switch');
  await clean.p.waitForSelector('.cl-menu');
  const [chooser] = await Promise.all([clean.p.waitForEvent('filechooser'), clean.p.click('.cl-menu [data-cl="import"]')]);
  await chooser.setFiles(jsonPath);
  await clean.p.waitForTimeout(600);
  const imported = await store(clean.p);
  const src = await store(p);
  const same = src.every((c) => imported.some((d) => d.name === c.name && d.names.join() === c.names.join() && d.round.join() === c.round.join() && d.log.length === c.log.length && d.log.every((x, i) => x.name === c.log[i].name && x.at === c.log[i].at)));
  ok(imported.length === 2 && same, `[${lang}] import: the same classes, names, rounds and logs`);
  ok(['Classe A2', 'Classe B'].includes(await switchName(clean.p)) && (await clean.p.locator('.cl-toast').count()) === 1, `[${lang}] import: a class opened, "2 classes added" with Undo`, (await clean.p.locator('.cl-toast').textContent())?.trim());
  // The link in a profile where the page has its own list: a new tab loads the page with it.
  const viaLink = await profile();
  const OWN = ['Quick One', 'Quick Two', 'Quick Three'];
  await open(viaLink.p, route);
  await typeList(viaLink.p, OWN);
  await viaLink.p.waitForTimeout(300);
  const tab = await viaLink.ctx.newPage();
  tab.on('pageerror', (e) => viaLink.errors.push(e.message));
  await tab.goto(link, { waitUntil: 'load' });
  await tab.waitForSelector('.cl-switch');
  await tab.waitForTimeout(600);
  const linked = await store(tab);
  ok(linked.length === 1 && linked[0].names.join() === SIX.join() && (await switchName(tab)) === 'Classe A2', `[${lang}] the link opened in a clean profile adds the class and opens it`);
  ok(!(await tab.evaluate(() => location.hash)).includes('class='), `[${lang}] then the address loses its #class=`);
  await menu(tab, 'quick');
  ok((await boxNames(tab)).join() === OWN.join(), `[${lang}] "Quick list" brings back the page's own list`, (await boxNames(tab)).join(', '));
  // The same link pasted over the page already open: only the # changes, no reload.
  await viaLink.p.evaluate((h) => { window.location.hash = h; }, new URL(link).hash);
  await viaLink.p.waitForTimeout(600);
  ok((await switchName(viaLink.p)) === 'Classe A2' && (await boxNames(viaLink.p)).join() === SIX.join(), `[${lang}] a link to the page already open: the class opens without a reload`);

  // ── keyboard ──────────────────────────────────────────────────────────────
  const kb = await profile();
  const k = kb.p;
  await open(k, route);
  await typeList(k, SIX);
  const focused = () => k.evaluate(() => {
    const a = document.activeElement;
    return a?.getAttribute('data-cl') || (a?.classList.contains('cl-switch') && 'switch') || (a?.classList.contains('cl-attend') && 'attend') || (a?.classList.contains('cl-input') && 'field') || (a?.closest('.cl-chip') && 'chip') || (a?.closest('.cl-toast') && 'undo') || a?.tagName.toLowerCase();
  });
  await k.focus('.cl-switch');
  await k.keyboard.press('Enter');
  await k.waitForSelector('.cl-menu');
  await k.waitForTimeout(100);
  const first = await focused();
  await k.keyboard.press('ArrowDown');
  const second = await focused();
  await k.keyboard.press('Escape');
  await k.waitForTimeout(100);
  ok(first === 'save' && second === 'import' && (await focused()) === 'switch' && (await k.locator('.cl-menu').count()) === 0, `[${lang}] keyboard: Enter opens the menu on its first item, ArrowDown moves, Escape closes back to the button`, `${first} → ${second}`);
  await k.keyboard.press('ArrowDown');
  await k.waitForSelector('.cl-menu');
  await k.waitForTimeout(100);
  await k.keyboard.press('Enter');
  await k.waitForTimeout(100);
  ok((await focused()) === 'field', `[${lang}] keyboard: ArrowDown opens it too; Enter on "save" puts the focus in the name field`);
  await k.keyboard.type('Clavier');
  await k.keyboard.press('Enter');
  await k.waitForTimeout(150);
  ok((await switchName(k)) === 'Clavier' && (await focused()) === 'switch', `[${lang}] keyboard: Enter saves the class, the focus back on its button`);
  await k.keyboard.press('Tab');
  const toAttend = await focused();
  await k.keyboard.press('Enter');
  await k.waitForTimeout(150);
  const inRoster = await focused();
  await k.keyboard.press('Space');
  await k.waitForTimeout(100);
  const stK = await status(k);
  ok(toAttend === 'attend' && inRoster === 'chip' && stK?.away === 1, `[${lang}] keyboard: Tab to attendance, Enter opens it on the first name, Space marks it away`, stK?.text);
  let reached = false;
  for (let i = 0; i < 12 && !reached; i++) {
    await k.keyboard.press('Tab');
    reached = await k.evaluate(() => document.activeElement?.matches('.cl-roster-foot .cl-btn') === true);
  }
  await k.keyboard.press('Enter');
  await k.waitForTimeout(150);
  ok(reached && (await focused()) === 'attend' && (await k.locator('.cl-roster').count()) === 0, `[${lang}] keyboard: Tab reaches Done; Enter closes attendance, the focus back on its button`);
  await k.focus('.cl-switch');
  await k.keyboard.press('Enter');
  await k.waitForSelector('.cl-menu');
  await k.waitForTimeout(100);
  for (let i = 0; i < 12 && (await focused()) !== 'rename'; i++) await k.keyboard.press('ArrowDown');
  await k.keyboard.press('Enter');
  await k.waitForTimeout(100);
  await k.keyboard.type('Autre nom');
  await k.keyboard.press('Escape');
  await k.waitForTimeout(150);
  ok((await switchName(k)) === 'Clavier' && (await focused()) === 'switch', `[${lang}] keyboard: Escape cancels a rename, the focus back on the button`);
  await k.keyboard.press('Enter');
  await k.waitForSelector('.cl-menu');
  await k.waitForTimeout(100);
  for (let i = 0; i < 12 && (await focused()) !== 'delete'; i++) await k.keyboard.press('ArrowDown');
  await k.keyboard.press('Enter');
  await k.waitForTimeout(200);
  const onUndo = (await focused()) === 'undo';
  await k.keyboard.press('Enter');
  await k.waitForTimeout(200);
  ok(onUndo && (await switchName(k)) === 'Clavier' && (await store(k)).length === 1, `[${lang}] keyboard: delete puts the focus on Undo; Enter brings the class back`);

  // ── carry: the page's own round, saved as a class ─────────────────────────
  const cr = await profile();
  const q = cr.p;
  await open(q, route);
  const own = q.locator('.ws-panel .opt-list label.opt-row input.switch').first();
  if (await own.count()) {
    if (!(await own.isChecked())) await own.check();
    await typeList(q, SIX);
    for (let i = 0; i < 2; i++) {
      await q.click('.btn-spin-center');
      await q.waitForSelector('.ws-result', { timeout: 9000 });
      await q.keyboard.press('Escape');
      await q.waitForSelector('.ws-result', { state: 'detached', timeout: 5000 });
    }
    const left = await boxNames(q);
    await menu(q, 'save');
    await nameIt(q, 'Classe C');
    const c = await byName(q, 'Classe C');
    const stC = await status(q);
    ok(left.length === 4 && c?.names.join() === SIX.join() && c?.round.length === 2 && (await boxNames(q)).join() === SIX.join(),
      `[${lang}] a list whose own round took 2 names out, saved as a class: all six names, the two already picked`, `box had ${left.length}; round ${c?.round.join(', ')}`);
    ok(stC?.left === 4 && stC?.total === 6, `[${lang}] its counter carries on`, stC?.text);
  }

  // ── privacy, errors ───────────────────────────────────────────────────────
  const allLeaks = [...leaks, ...clean.leaks, ...viaLink.leaks, ...kb.leaks, ...cr.leaks];
  ok(allLeaks.length === 0, `[${lang}] no request carries a name of a class`, allLeaks.slice(0, 3).join(' '));
  const allErrors = [...errors, ...clean.errors, ...viaLink.errors, ...kb.errors, ...cr.errors];
  ok(allErrors.length === 0, `[${lang}] no error in the page`, allErrors.slice(0, 3).join(' | '));
  for (const c of [ctx, clean.ctx, viaLink.ctx, kb.ctx, cr.ctx]) await c.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
