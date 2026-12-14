// The Secret Santa's line for the day of the exchange ("On the day: who opens
// their present first?"), in the offline harness or on any server that serves
// the built pages:
//
//   node scripts/santa-day-wheel.mjs http://127.0.0.1:8817 [--lang=fr,en] [--size=1440x900] [--shots=/tmp/dir]
//
// For each language that has the Secret Santa: the organiser writes six first
// names and draws; under the links, one line is a link. The script checks that
//  - there is no such line before the draw;
//  - the link goes to the home page of the language, which answers;
//  - what follows "#" holds the first names, in the order they were written,
//    and a title, and NOTHING else (no ticket, no pair: nothing of who gives
//    to whom);
//  - opened, the home wheel carries exactly those names, and the title.
// Exit code 1 when a check fails.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8817';
const flag = (n, d) => { const f = args.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return f ? (f.includes('=') ? f.slice(n.length + 3) : true) : d; };
const ROUTES = {
  en: ['/secret-santa-generator', '/'], fr: ['/secret-santa-tirage-au-sort', '/tirage-au-sort'], es: ['/amigo-invisible', '/sorteo-online'],
  pt: ['/amigo-secreto', '/sorteio-online'], de: ['/wichteln-auslosen', '/zufallsgenerator'], it: ['/babbo-natale-segreto', '/sorteggio-online'],
  nl: ['/lootjes-trekken', '/nl'], pl: ['/losowanie-mikolajkowe', '/pl'], tr: ['/yilbasi-cekilisi', '/tr'], ru: ['/tainyi-santa', '/ru'],
  uk: ['/taiemnyi-santa', '/uk'], cs: ['/tajny-santa', '/cs'], sv: ['/hemlig-tomte', '/sv'], ro: ['/mos-craciun-secret', '/ro'],
};
const langs = String(flag('lang', Object.keys(ROUTES).join(','))).split(',');
const [W, H] = String(flag('size', '1440x900')).split('x').map(Number);
const shots = flag('shots', '');
if (shots) fs.mkdirSync(shots, { recursive: true });
// (an accent, a hyphen, an apostrophe, an ampersand, another alphabet)
const NAMES = ['Chloé', 'Anne-Marie', 'O’Neil', 'Tom & Léa', 'Оля', 'Bo'];
const phone = W < 700;

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
let failed = 0;
const say = (ok, what, extra = '') => { if (!ok) failed++; console.log(`${ok ? '  ok ' : '  FAIL'} ${what}${extra ? ` — ${extra}` : ''}`); };
const press = (page, selector) => page.evaluate((s) => {
  const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');
  if (!e) throw new Error(`nothing to press: ${s}`);
  e.click();
}, selector);

for (const lang of langs) {
  const [route, home] = ROUTES[lang];
  console.log(`\n── ${lang} ${route} at ${W}x${H}`);
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(`${base}${route}?idle=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(900);

  await page.fill('#santa-names', NAMES.join('\n'));
  await page.waitForTimeout(250);
  say(!(await page.$('.santa-day')), 'no line before the draw');
  await press(page, '.santa-organizer .ws-panel-foot .btn-launch');
  await page.waitForFunction(() => { try { return !!JSON.parse(localStorage.getItem('rwp_secret_santa_v1') || '{}').draw; } catch { return false; } }, null, { timeout: 15000 });
  // (the result of the draw may lie over the panel: the links are behind the third step)
  await page.waitForTimeout(600);
  if (!(await page.$('#santa-pane-links'))) { await press(page, '#santa-tab-links'); await page.waitForTimeout(300); }
  const line = await page.evaluate(() => {
    const a = document.querySelector('#santa-pane-links a.santa-day');
    if (!a) return null;
    const r = a.getBoundingClientRect();
    const keep = document.querySelector('#santa-pane-links .santa-keep')?.getBoundingClientRect();
    return { text: a.textContent.trim(), href: a.getAttribute('href'), target: a.target, rel: a.rel, height: r.height, afterKeep: keep ? r.top >= keep.bottom : false, links: document.querySelectorAll('#santa-pane-links .santa-links > li').length };
  });
  if (!line) { say(false, 'after the draw: a line under the links'); await ctx.close(); continue; }
  say(line.text.length > 8 && line.links === NAMES.length && line.afterKeep, 'after the draw: one line under the links and the copy to keep', `“${line.text}”`);
  say(line.height >= 44 && line.target === '_blank' && /noopener/.test(line.rel), 'it is a link 44 px tall or more, which opens in another tab', `${Math.round(line.height)} px`);
  const [path, hash = ''] = line.href.split('#');
  const params = new URLSearchParams(hash);
  const keys = [...params.keys()];
  const entries = (params.get('entries') ?? '').split(',');
  say(path === home, 'it goes to the home page of the language', path);
  say(keys.length === 2 && keys.includes('entries') && keys.includes('title'), 'after "#": the names and a title, nothing else', keys.join(', '));
  say(JSON.stringify(entries) === JSON.stringify(NAMES), 'the first names, in the order they were written', entries.join(' · '));
  // nothing of the draw: none of the tickets, none of the pairs
  const leak = await page.evaluate((href) => {
    const d = JSON.parse(localStorage.getItem('rwp_secret_santa_v1')).draw;
    const text = decodeURIComponent(href);
    const pairs = d.names.map((g, i) => `${g},${d.names[d.to[i]]}`);
    // (two names that follow each other in the written order are not a pair of the draw unless the draw happened to make them one:
    //  what must never be there is a ticket, or the order of the draw itself)
    return { ticket: d.codes.some((c) => text.includes(c)), drawOrder: JSON.stringify(d.to) !== JSON.stringify(d.names.map((_, i) => i)) && text.includes(d.to.map((k) => d.names[k]).join(',')), pairs: pairs.length };
  }, line.href);
  say(!leak.ticket && !leak.drawOrder, 'no ticket and no order of the draw in the link');
  say(!!params.get('title'), 'the wheel has a title', params.get('title') ?? '');

  // the link, opened: the home wheel with these names
  const wheel = await ctx.newPage();
  wheel.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  const res = await wheel.goto(`${base}${path}?idle=1#${hash}`, { waitUntil: 'load' });
  await wheel.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
  await wheel.waitForTimeout(1500);
  const got = await wheel.evaluate(() => ({
    list: (document.querySelector('.ws-panel textarea')?.value ?? '').split('\n').map((s) => s.trim()).filter(Boolean),
    title: document.querySelector('.home-title.has-title')?.textContent.trim() ?? document.querySelector('.tool-title')?.textContent.trim() ?? null,
    wheel: !!document.querySelector('.ws-stage canvas'),
  }));
  say(res?.status() === 200 && got.wheel, 'the home page answers and shows a wheel');
  say(JSON.stringify(got.list) === JSON.stringify(NAMES), 'its list holds exactly the group\'s first names', got.list.join(' · '));
  say(got.title === params.get('title'), 'and it carries the title', got.title ?? '(none)');
  if (shots) {
    await page.evaluate(() => document.querySelector('.santa-day')?.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${shots}/${lang}-${W}-line.png` });
    await wheel.screenshot({ path: `${shots}/${lang}-${W}-wheel.png` });
  }
  say(errors.length === 0, 'no script error', errors.join(' | '));
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
