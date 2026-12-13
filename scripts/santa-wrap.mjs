// Which words wrap, get cut or push something off the screen on the Secret
// Santa pages, per language and per window size: one table instead of dozens
// of screenshots.
//
//   node scripts/santa-wrap.mjs http://127.0.0.1:8815 [--lang=fr,en,…|all] [--sizes=1440x900,1024x700,390x844] [--all-rows]
//
// Three screens per language and size: the organiser's first screen, the list
// of links after a draw, a participant's page. Reported:
//   CUT     a label wider than its box (clipped or spilling);
//   LINES   a label on more lines than it should take (launch button > 2,
//           a step of the panel's head > 2, a small button > 2, title > 3);
//   HSCROLL the page scrolls sideways;
//   BELOW   on a phone, the main button ends under the bottom of the window;
//   OVER    on a computer, the left column (title + how it works) is taller
//           than the box, or the panel's button is out of the box.
// Exit code 1 when something is reported (lines marked "note" do not count).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8815';
const flag = (n, d) => { const f = args.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return f ? (f.includes('=') ? f.slice(n.length + 3) : true) : d; };
const ROUTES = {
  en: '/secret-santa-generator', fr: '/secret-santa-tirage-au-sort', es: '/amigo-invisible', pt: '/amigo-secreto',
  de: '/wichteln-auslosen', it: '/babbo-natale-segreto', nl: '/lootjes-trekken', pl: '/losowanie-mikolajkowe',
  tr: '/yilbasi-cekilisi', ru: '/tainyi-santa', uk: '/taiemnyi-santa', cs: '/tajny-santa', sv: '/hemlig-tomte', ro: '/mos-craciun-secret',
};
const langArg = String(flag('lang', 'fr,en'));
const langs = langArg === 'all' ? Object.keys(ROUTES) : langArg.split(',');
const sizes = String(flag('sizes', '1440x900,1366x768,1024x700,390x844')).split(',').map((s) => s.split('x').map(Number));
const allRows = !!flag('all-rows', false);
const NAMES = ['Alexandrine', 'Bruno', 'Chloé', 'Jean-Baptiste', 'Emma', 'Maximilienne'];

// Runs in the page: what is wrong with the labels of `groups` ([selector, max lines, name]).
const probe = ([groups, phone, screen]) => {
  const out = [];
  const vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const text = (e) => e.textContent.replace(/\s+/g, ' ').trim().slice(0, 34);
  const doc = document.documentElement;
  if (doc.scrollWidth > doc.clientWidth + 1) out.push(['HSCROLL', `page ${doc.scrollWidth} > ${doc.clientWidth}`]);
  for (const [sel, max, name] of groups) {
    for (const e of document.querySelectorAll(sel)) {
      if (!vis(e)) continue;
      const cs = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 1 && cs.overflowX !== 'auto' && cs.overflowX !== 'scroll') out.push(['CUT', `${name} "${text(e)}" ${e.scrollWidth} > ${e.clientWidth}`]);
      // lines: from the boxes of the text itself
      const range = document.createRange();
      range.selectNodeContents(e);
      // (boxes that overlap in height are one line: a larger first letter, a small star, an icon)
      const boxes = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 6).sort((a, b) => a.top - b.top);
      const rows = [];
      for (const r of boxes) {
        const last = rows[rows.length - 1];
        const mid = (r.top + r.bottom) / 2;
        if (last && mid < last.bottom && mid > last.top - 2) { last.bottom = Math.max(last.bottom, r.bottom); last.top = Math.min(last.top, r.top); }
        else rows.push({ top: r.top, bottom: r.bottom });
      }
      const tops = { size: rows.length };
      if (tops.size > max) out.push(['LINES', `${name} "${text(e)}" on ${tops.size} lines`]);
      else if (tops.size > 1 && max >= 2) out.push(['note', `${name} "${text(e)}" on ${tops.size} lines`]);
      // a word wider than the box that holds it
      const r = e.getBoundingClientRect();
      const p = e.parentElement && e.parentElement.getBoundingClientRect();
      if (p && (r.right > p.right + 1.5 || r.left < p.left - 1.5) && cs.position !== 'absolute') out.push(['CUT', `${name} "${text(e)}" spills out of its box by ${Math.round(Math.max(r.right - p.right, p.left - r.left))} px`]);
    }
  }
  if (screen === 'first') {
    const btn = [...document.querySelectorAll('.santa-organizer .ws-panel-foot .btn-launch')].find(vis);
    if (btn) {
      const b = btn.getBoundingClientRect();
      if (phone && b.bottom > window.innerHeight) out.push(['BELOW', `main button ends at ${Math.round(b.bottom)} of ${window.innerHeight}`]);
      if (phone) out.push(['note', `main button ${Math.round(b.top)}–${Math.round(b.bottom)} of ${window.innerHeight}`]);
      const first = document.querySelector('.santa-first').getBoundingClientRect();
      if (!phone && b.bottom > first.bottom) out.push(['OVER', `main button ends ${Math.round(b.bottom - first.bottom)} px under the box`]);
    }
    const how = document.querySelector('.santa-how3');
    const first = document.querySelector('.santa-first');
    if (!phone && how && vis(how)) {
      const h = how.getBoundingClientRect();
      const f = first.getBoundingClientRect();
      const bank = document.querySelector('.santa-ground').getBoundingClientRect();
      if (h.bottom > bank.top - 2) out.push(['OVER', `left column ends ${Math.round(h.bottom - bank.top + 2)} px too low`]);
      else out.push(['note', `left column ends ${Math.round(f.bottom - h.bottom)} px above the bottom`]);
      const wheel = document.querySelector('.santa-organizer .wheel-box').getBoundingClientRect();
      const hero = document.querySelector('.santa-hero').getBoundingClientRect();
      const ring = wheel.left - wheel.width * 0.09;
      if (Math.max(h.right, hero.right) > ring + 2) out.push(['OVER', `left column runs ${Math.round(Math.max(h.right, hero.right) - ring)} px under the wheel's ring`]);
    }
  }
  return out;
};

const FIRST = [
  ['.santa-organizer .btn-launch', 2, 'launch'], ['.santa-flow-label', 2, 'step'], ['.santa-h1-main', 3, 'title'], ['.santa-h1-sub', 3, 'subtitle'],
  ['.santa-countdown', 2, 'countdown'], ['.santa-how3-title', 1, 'how-title'], ['.santa-how3-steps > li', 3, 'how-step'],
  ['.santa-opts > details > summary', 2, 'option'], ['.santa-label', 2, 'label'], ['.santa-count', 2, 'hint'], ['.entry-tool.has-label', 1, 'import'],
];
const LINKS = [
  ['.santa-flow-label', 2, 'step'], ['.santa-links .santa-btn', 2, 'row-button'], ['.santa-links .santa-here', 2, 'show-here'], ['.santa-who-name', 2, 'name'],
  ['.santa-group', 2, 'group-message'], ['.santa-keep .santa-btn', 2, 'keep-button'], ['.santa-after .santa-btn', 2, 'redraw'], ['.santa-links-head > *', 2, 'head'],
];
const PRIVATE = [
  ['.santa-rv-title', 3, 'private-title'], ['.santa-rv-foot .btn-launch', 2, 'private-launch'], ['.santa-rv-foot .santa-link', 2, 'private-link'],
  ['.santa-ticket .win-again', 2, 'tag-button'], ['.santa-ticket .ticket-name', 2, 'tag-name'], ['.santa-ticket .santa-link', 2, 'tag-link'], ['.santa-banner', 2, 'tag-banner'],
];

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
let problems = 0;
async function one(lang, w, h) {
  const phone = w < 700;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const lines = [];
  const add = (screen, list) => { for (const [kind, what] of list) { if (kind !== 'note') problems++; if (kind !== 'note' || allRows) lines.push(`   ${kind.padEnd(7)} ${screen.padEnd(7)} ${what}`); } };
  try {
    await page.goto(`${base}${ROUTES[lang]}?idle=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(700);
    add('first', await page.evaluate(probe, [FIRST, phone, 'first']));
    // with names: the launch label
    await page.fill('#santa-names', NAMES.join('\n'));
    await page.waitForTimeout(150);
    add('ready', await page.evaluate(probe, [[['.santa-organizer .btn-launch', 2, 'launch'], ['.santa-flow-label', 2, 'step'], ['.santa-count', 2, 'hint']], phone, 'ready']));
    await page.evaluate(() => [...document.querySelectorAll('.santa-organizer .ws-panel-foot .btn-launch')].find((e) => e.getClientRects().length).click());
    await page.waitForTimeout(450);
    add('done', await page.evaluate(probe, [[['.santa-organizer .santa-veil .win-again', 2, 'done-button'], ['.santa-done-count', 2, 'done-count'], ['.santa-organizer .santa-banner', 2, 'done-banner']], phone, 'done']));
    const code = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('rwp_secret_santa_v1') || 'null'); return s && s.draw ? s.draw.codes[0] : ''; });
    await page.evaluate(() => { const b = document.querySelector('.santa-organizer .santa-veil .win-again'); if (b) b.click(); });
    await page.waitForTimeout(350);
    add('links', await page.evaluate(probe, [LINKS, phone, 'links']));
    if (code) {
      const p2 = await ctx.newPage();
      await p2.goto(`${base}${ROUTES[lang]}?idle=1#s=${code}`, { waitUntil: 'load' });
      await p2.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
      await p2.waitForTimeout(600);
      add('private', await p2.evaluate(probe, [PRIVATE, phone, 'private']));
      await p2.evaluate(() => { const b = document.querySelector('.santa-rv-foot .btn-launch'); if (b) b.click(); });
      await p2.waitForTimeout(700);
      add('reveal', await p2.evaluate(probe, [PRIVATE, phone, 'reveal']));
    } else { problems++; lines.push('   no draw was stored'); }
  } catch (e) { problems++; lines.push('   ERROR ' + String(e).slice(0, 160)); }
  await ctx.close();
  return `${lang} ${w}x${h}${lines.length ? '' : '  ok'}${lines.length ? '\n' + lines.join('\n') : ''}`;
}
// four pages at a time, printed in order
const jobs = langs.flatMap((lang) => sizes.map(([w, h]) => [lang, w, h]));
const results = new Array(jobs.length);
let next = 0;
await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
  while (next < jobs.length) { const k = next++; results[k] = await one(...jobs[k]); }
}));
console.log(results.join('\n'));
await browser.close();
console.log(problems ? `\n${problems} thing(s) to look at` : '\nnothing wraps too far, nothing is cut');
process.exit(problems ? 1 : 0);
