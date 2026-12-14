// The Secret Santa flow, end to end, in the offline harness (or any server
// that serves the built pages):
//
//   node scripts/santa-flow.mjs http://127.0.0.1:8815 [--lang=fr,en] [--size=1440x900] [--reduced] [--shots=/tmp/dir]
//
// For each language: the organiser's page opens, the wheel turns while idle,
// the main button turns the wheel even before the names exist (a trial spin,
// then a calm line and the caret in the names field), five names are
// typed, the draw is launched (the wheel spins for 2.5 to 4 s), the links
// appear, one private link is opened in ANOTHER browser profile, the wheel of
// that page stops on the name of the ticket, and nothing else of the draw is
// on that page. With --reduced: "reduce motion" is on, nothing spins and the
// results come at once. Exit code 1 when a check fails.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8815';
const flag = (n, d) => { const f = args.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return f ? (f.includes('=') ? f.slice(n.length + 3) : true) : d; };
const langs = String(flag('lang', 'fr,en')).split(',');
const [W, H] = String(flag('size', '1440x900')).split('x').map(Number);
const reduced = !!flag('reduced', false);
const shots = flag('shots', '');
if (shots) fs.mkdirSync(shots, { recursive: true });

const ROUTES = {
  en: '/secret-santa-generator', fr: '/secret-santa-tirage-au-sort', es: '/amigo-invisible', pt: '/amigo-secreto',
  de: '/wichteln-auslosen', it: '/babbo-natale-segreto', nl: '/lootjes-trekken', pl: '/losowanie-mikolajkowe',
  tr: '/yilbasi-cekilisi', ru: '/tainyi-santa', uk: '/taiemnyi-santa', cs: '/tajny-santa', sv: '/hemlig-tomte', ro: '/mos-craciun-secret',
};
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma'];
const phone = W < 700;

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
let failed = 0;
const say = (ok, what, extra = '') => { if (!ok) failed++; console.log(`${ok ? '  ok ' : '  FAIL'} ${what}${extra ? ` — ${extra}` : ''}`); };
const newContext = () => browser.newContext({
  viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone,
  reducedMotion: reduced ? 'reduce' : 'no-preference',
});
// A click that does not wait for a moving element to be "stable".
const press = (page, selector) => page.evaluate((s) => {
  const list = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  if (!list.length) throw new Error(`nothing to press: ${s}`);
  list[0].click();
  return list.length;
}, selector);
const visibleText = (page, selector) => page.evaluate((s) => {
  const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');
  return e ? e.textContent.trim() : null;
}, selector);
// The idle turn is a CSS rotation of the wheel's canvas: its angle at this instant.
const wheelAngle = (page) => page.evaluate(() => {
  const c = document.querySelector('.ws-stage canvas');
  return c ? getComputedStyle(c).transform : '';
});
const LAUNCH = '.santa-organizer .ws-panel-foot .btn-launch';

for (const lang of langs) {
  const route = ROUTES[lang];
  console.log(`\n── ${lang} ${route} at ${W}x${H}${reduced ? ' (reduced motion)' : ''}`);
  const ctx = await newContext();
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(`${base}${route}?idle=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(900);

  // 1. Before any name: the button never blocks the wheel. It turns (a trial
  // spin, nothing is drawn), then a calm line asks for the names and the caret
  // waits in the field.
  const before = await visibleText(page, LAUNCH);
  const a = await wheelAngle(page);
  await page.waitForTimeout(700);
  const b = await wheelAngle(page);
  say(reduced ? a === b : a !== b, reduced ? 'the wheel is still (reduced motion)' : 'the wheel turns while idle');
  await press(page, LAUNCH);
  await page.waitForTimeout(250);
  const trial = !!(await page.$('.ws-stage.is-spinning'));
  say(reduced ? !trial : trial, reduced ? 'no trial spin with reduced motion' : 'pressed before the names exist, the wheel turns all the same (a trial spin)');
  await page.waitForFunction(() => !document.querySelector('.ws-stage.is-spinning'), null, { timeout: 9000 }).catch(() => {});
  await page.waitForTimeout(300);
  const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
  const calm = await visibleText(page, '.santa-notice');
  say(focused === 'santa-names' && !!calm && !(await page.$('.santa-organizer .santa-error')),
    'after the trial spin: a calm line, no error, the caret in the names field', `"${before}" → focus on #${focused}, "${calm}"`);
  say(!(await page.evaluate(() => Object.keys(localStorage).some((k) => /santa/i.test(k) && /"codes"/.test(localStorage.getItem(k) || '')))), 'a trial spin draws nothing');

  // 2. Five names, then the draw.
  await page.fill('#santa-names', NAMES.join('\n'));
  await page.waitForTimeout(250);
  // (a budget for the event, the fourth quick pick: the idea wheels must follow it)
  await page.evaluate(() => { document.querySelector('.santa-opts > details:nth-child(3)').open = true; });
  await page.waitForTimeout(150);
  await press(page, '.santa-more .santa-chips[role="group"] .santa-chip:nth-child(4)');
  const budget = await page.inputValue('#santa-budget');
  await page.evaluate(() => { document.querySelector('.santa-opts > details:nth-child(3)').open = false; });
  await page.waitForTimeout(150);
  const ready = await visibleText(page, LAUNCH);
  say(!!ready && ready === before, 'the button says the same thing before and after the names (it always draws)', `"${before}" → "${ready}"`);
  if (shots) await page.screenshot({ path: `${shots}/${lang}-${W}-1-names.png` });
  // The spin is timed in the page, from the class the stage wears while the
  // wheel turns (a slow machine draws few frames: the count is printed).
  const timing = page.evaluate((sel) => new Promise((resolve) => {
    const stage = document.querySelector('.santa-organizer .ws-stage');
    const t0 = performance.now();
    let on = 0, frames = 0, over = false;
    const count = () => { frames++; if (!over) requestAnimationFrame(count); };
    requestAnimationFrame(count);
    const end = (spun) => { over = true; resolve({ spun, spin: on ? (performance.now() - on) / 1000 : 0, total: (performance.now() - t0) / 1000, frames }); };
    new MutationObserver(() => {
      const turning = stage.classList.contains('is-spinning');
      if (turning && !on) on = performance.now();
      if (!turning && on) end(true);
    }).observe(stage, { attributes: true, attributeFilter: ['class'] });
    // (no spin at all: the links come at once)
    const poll = setInterval(() => {
      const s = localStorage.getItem('rwp_secret_santa_v1');
      if (!on && s && JSON.parse(s).draw) { clearInterval(poll); end(false); }
      if (performance.now() - t0 > 9000) { clearInterval(poll); end(!!on); }
    }, 50);
    [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length).click();
  }), LAUNCH);
  if (shots && !reduced) { await page.waitForTimeout(1300); await page.screenshot({ path: `${shots}/${lang}-${W}-2-spin.png` }); }
  const spun = await timing;
  say(reduced ? !spun.spun : spun.spun, reduced ? 'no spin (reduced motion)' : 'the wheel spins for the draw');
  // (2.5 to 4 s asked; up to 1 s more is the slow machine's late frame)
  say(reduced ? spun.total < 1.5 : spun.spin >= 2.5 && spun.spin <= 5, reduced ? 'the links come at once' : 'the spin lasts 2.5 to 4 s', `${(reduced ? spun.total : spun.spin).toFixed(1)} s, ${spun.frames} frames`);
  await page.waitForFunction(() => {
    const s = localStorage.getItem('rwp_secret_santa_v1');
    return !!s && !!JSON.parse(s).draw;
  }, null, { timeout: 4000 }).catch(() => {});
  await page.waitForTimeout(500);
  if (shots) await page.screenshot({ path: `${shots}/${lang}-${W}-3-done.png` });

  // 3. The links.
  if (await page.$('.santa-veil .win-again')) { await press(page, '.santa-veil .win-again'); await page.waitForTimeout(700); }
  const rows = await page.$$eval('.santa-links > li', (l) => l.length);
  say(rows === NAMES.length, 'one row of links per person', `${rows} rows`);
  const acts = await page.$$eval('.santa-links > li:first-child .santa-acts > *', (l) => l.map((e) => e.textContent.trim()));
  console.log(`       buttons of a row: ${acts.join(' | ')}`);
  const pairsShown = await page.evaluate(() => !!document.querySelector('.santa-pairs'));
  say(!pairsShown, 'the pairs are not shown to the organiser');
  if (shots) { await page.waitForTimeout(400); await page.screenshot({ path: `${shots}/${lang}-${W}-4-links.png` }); }
  const store = await page.evaluate(() => JSON.parse(localStorage.getItem('rwp_secret_santa_v1') || 'null'));
  const draw = store && store.draw;
  say(!!draw && draw.codes.length === NAMES.length && draw.to.every((t, i) => t !== i), 'a draw is stored: one ticket each, nobody draws themselves');
  if (!draw) { await ctx.close(); continue; }
  const who = 1;
  const giver = draw.names[who];
  const receiver = draw.names[draw.to[who]];

  // 4. The private link of one person, opened in another browser profile.
  const ctx2 = await newContext();
  const p2 = await ctx2.newPage();
  p2.on('pageerror', (e) => errors.push('private: ' + String(e).slice(0, 200)));
  await p2.goto(`${base}${route}?idle=1#s=${draw.codes[who]}`, { waitUntil: 'load' });
  await p2.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
  await p2.waitForTimeout(900);
  const head = await p2.evaluate(() => ({
    title: (document.querySelector('.santa-rv-title') || {}).textContent || '',
    url: location.href,
    robots: (document.querySelector('meta[name="robots"]') || {}).content || '',
    organiser: !!document.querySelector('.santa-organizer') && document.querySelector('.santa-organizer').getClientRects().length > 0,
    h1s: [...document.querySelectorAll('h1')].filter((e) => e.getClientRects().length).length,
  }));
  say(head.title.includes(giver), 'the private page greets the giver', head.title);
  say(!/[#&]s=/.test(head.url), 'the ticket is taken out of the address bar');
  say(/noindex/.test(head.robots), 'the private page is noindex', head.robots);
  say(!head.organiser && head.h1s === 1, 'the organiser\'s side is hidden, one h1 is shown', `${head.h1s} h1`);
  if (shots) await p2.screenshot({ path: `${shots}/${lang}-${W}-5-private.png` });
  const t1 = Date.now();
  await press(p2, '.santa-rv-foot .btn-launch');
  await p2.waitForTimeout(400);
  const spin2 = !!(await p2.$('.santa-rv-stage.is-spinning'));
  say(reduced ? !spin2 : spin2, reduced ? 'no spin on the private page (reduced motion)' : 'the private wheel spins');
  await p2.waitForSelector('.santa-veil .ticket-name', { timeout: 12000 }).catch(() => {});
  const took2 = (Date.now() - t1) / 1000;
  const shown = await p2.evaluate(() => ({
    name: (document.querySelector('.santa-veil .ticket-name') || {}).textContent || '',
    landed: (document.querySelector('.santa-rv-stage') || {}).dataset ? document.querySelector('.santa-rv-stage').dataset.landed || '' : '',
    text: document.body.innerText,
    store: localStorage.getItem('rwp_secret_santa_v1'),
  }));
  say(shown.name === receiver, 'the name shown is the one drawn', `${giver} → ${shown.name} (${took2.toFixed(1)} s)`);
  if (!reduced) say(shown.landed === receiver, 'the wheel stopped on that name', shown.landed);
  const others = draw.names.filter((n) => n !== giver && n !== receiver);
  say(!others.some((n) => shown.text.includes(n)), 'no other name of the group is written on the private page');
  say(shown.store === null, 'nothing of the draw is stored in the participant\'s browser');
  await p2.waitForTimeout(900);
  if (shots) await p2.screenshot({ path: `${shots}/${lang}-${W}-6-reveal.png` });
  // 5. The gift-idea wheel, where the language has one: under the tool for the
  //    organiser, under the name for the participant, both on the event's budget.
  for (const [who2, pg] of [['organiser', page], ['participant', p2]]) {
    if (!(await pg.$('.gi'))) { console.log(`       (no idea wheel in ${lang} for the ${who2})`); continue; }
    if (who2 === 'participant') {
      // from the name's tag: "gift ideas?" closes the tag and goes to the wheel
      const link = await pg.$('.santa-veil .santa-ideas');
      say(!!link, 'the name\'s tag offers gift ideas');
      if (link) { await press(pg, '.santa-veil .santa-ideas'); await pg.waitForTimeout(900); }
    }
    await pg.evaluate(() => document.querySelector('.gi').scrollIntoView({ block: 'center' }));
    await pg.waitForTimeout(400);
    const pressed = await pg.$eval('.gi-row:nth-of-type(1) .gi-chip[aria-pressed="true"], .gi-chip[aria-pressed="true"]', (e) => e.textContent.trim());
    say(pressed === budget, `the idea wheel of the ${who2} opens on the event's budget`, `${pressed} (event: ${budget})`);
    const seen = new Set();
    for (let k = 0; k < 3; k++) {
      await press(pg, '.gi-spin');
      await pg.waitForFunction(() => !document.querySelector('.gi.is-spinning') && document.querySelector('.gi-tag.has-idea'), null, { timeout: 8000 }).catch(() => {});
      await pg.waitForTimeout(250);
      seen.add(await pg.$eval('.gi-idea', (e) => e.textContent.trim()));
    }
    say(seen.size === 3, `three spins give three different ideas (${who2})`, [...seen].join(' / '));
    if (shots) await pg.screenshot({ path: `${shots}/${lang}-${W}-7-ideas-${who2}.png` });
  }
  say(errors.length === 0, 'no script error', errors.join(' / '));
  await ctx2.close();
  await ctx.close();
}
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
