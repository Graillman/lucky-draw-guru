// What the Secret Santa already did, checked after every change:
// exclusions, wishes, event details (with the budget quick picks), the update
// after a change of the group, the organiser's copy for another device, the
// pairs of the previous draw, "show here", the printed gift tag.
//
//   node scripts/santa-features.mjs http://127.0.0.1:8815 [--lang=fr] [--size=1440x900] [--shots=/tmp/dir]
//
// "Reduce motion" is on, so that every draw is immediate. Exit code 1 when a
// check fails.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8815';
const flag = (n, d) => { const f = args.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return f ? (f.includes('=') ? f.slice(n.length + 3) : true) : d; };
const lang = String(flag('lang', 'fr'));
const [W, H] = String(flag('size', '1440x900')).split('x').map(Number);
const shots = flag('shots', '');
if (shots) fs.mkdirSync(shots, { recursive: true });
const ROUTES = {
  en: '/secret-santa-generator', fr: '/secret-santa-tirage-au-sort', es: '/amigo-invisible', pt: '/amigo-secreto',
  de: '/wichteln-auslosen', it: '/babbo-natale-segreto', nl: '/lootjes-trekken', pl: '/losowanie-mikolajkowe',
  tr: '/yilbasi-cekilisi', ru: '/tainyi-santa', uk: '/taiemnyi-santa', cs: '/tajny-santa', sv: '/hemlig-tomte', ro: '/mos-craciun-secret',
};
const route = ROUTES[lang];
const NAMES = ['Alice', 'Bruno', 'Chloé', 'David', 'Emma'];
const phone = W < 700;
const KEY = 'rwp_secret_santa_v1';

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
let failed = 0;
const say = (ok, what, extra = '') => { if (!ok) failed++; console.log(`${ok ? '  ok ' : '  FAIL'} ${what}${extra ? ` — ${extra}` : ''}`); };
const newContext = () => browser.newContext({
  viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce',
  permissions: ['clipboard-read', 'clipboard-write'],
});
const open = async (ctx, hash = '') => {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { failed++; console.log('  FAIL script error — ' + String(e).slice(0, 200)); });
  await page.goto(`${base}${route}?idle=1${hash}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__islandsAwake === true, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(700);
  return page;
};
const press = (page, selector, nth = 0) => page.evaluate(([s, n]) => {
  const list = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length);
  if (!list[n]) throw new Error(`nothing to press: ${s} [${n}]`);
  list[n].click();
}, [selector, nth]);
const store = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
const pairs = (d) => d.names.map((g, i) => `${g}>${d.names[d.to[i]]}`);
const shot = async (page, name) => { if (shots) { await page.waitForTimeout(350); await page.screenshot({ path: `${shots}/${lang}-${W}-${name}.png` }); } };
const LAUNCH = '.santa-organizer .ws-panel-foot .btn-launch';
const tab = (page, which) => press(page, `#santa-tab-${which}`);
const closeTicket = async (page) => { if (await page.$('.santa-organizer .santa-veil .win-again')) { await press(page, '.santa-organizer .santa-veil .win-again'); await page.waitForTimeout(250); } };
// "Draw again" asks nothing: the draw happens at once ("Undo" takes it back).
// Once links of the draw went out, the new one avoids its pairs by itself.
const redraw = async (page) => {
  await tab(page, 'links');
  await page.waitForTimeout(150);
  await press(page, '.santa-after .santa-btn');
  await page.waitForTimeout(350);
  await closeTicket(page);
};

console.log(`── ${lang} ${route} at ${W}x${H}`);
const ctx = await newContext();
const page = await open(ctx);

// ── 1. Exclusions ──
await page.fill('#santa-names', NAMES.join('\n'));
await press(page, '.santa-opts > details:nth-child(1) > summary');
await page.waitForTimeout(200);
await page.selectOption('.santa-rule-add select:nth-of-type(1)', 'Alice');
await page.waitForTimeout(100);
await page.selectOption('.santa-rule-add select:nth-of-type(2)', 'Bruno');
await press(page, '.santa-rule-add > .santa-btn');
await page.waitForTimeout(200);
const chips = await page.$$eval('.santa-rules li', (l) => l.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
say(chips.length === 1 && /Alice/.test(chips[0]) && /Bruno/.test(chips[0]), 'a rule is added between two people', chips.join(' | '));
await shot(page, 'f1-rules');

// ── 2. Wishes and event details ──
await press(page, '.santa-opts > details:nth-child(2) > summary');
await page.waitForTimeout(200);
await page.fill('#santa-wish-2', 'Un roman policier');
await press(page, '.santa-opts > details:nth-child(3) > summary');
await page.waitForTimeout(200);
await page.fill('#santa-title', 'Noël des cousins');
const picks = await page.$$eval('.santa-more .santa-chips[role="group"] .santa-chip', (l) => l.map((e) => e.textContent.trim()));
say(picks.length >= 4, 'budget quick picks are offered', picks.join(' · '));
await press(page, '.santa-more .santa-chips[role="group"] .santa-chip', 1);
await page.fill('#santa-date', '2026-12-24');
await page.fill('#santa-note', 'Rendez-vous à 19 h');
await page.waitForTimeout(150);
const budget = await page.inputValue('#santa-budget');
say(budget === picks[1], 'a quick pick fills the budget', budget);
await shot(page, 'f2-details');

// ── 3. The draw respects the rule, eight times ──
await press(page, LAUNCH);
await page.waitForTimeout(400);
await closeTicket(page);
let d = (await store(page)).draw;
let bad = 0;
for (let k = 0; k < 8; k++) {
  d = (await store(page)).draw;
  const p = pairs(d);
  if (p.includes('Alice>Bruno') || p.includes('Bruno>Alice') || d.to.some((t, i) => t === i)) bad++;
  if (k < 7) await redraw(page);
}
say(bad === 0, 'the rule holds over eight draws, nobody draws themselves');

// ── 3b. "Draw again" asks nothing; "Undo" brings the draw it replaced back ──
const beforeRedraw = (await store(page)).draw;
await redraw(page);
const redrawn = (await store(page)).draw;
say(!(await page.$('.santa-ask')) && redrawn.at !== beforeRedraw.at && !!(await page.$('.santa-undo .santa-link')), 'a new draw happens at once, no question asked, Undo offered');
await shot(page, 'f3-undo');
if (await page.$('.santa-undo .santa-link')) { await press(page, '.santa-undo .santa-link'); await page.waitForTimeout(300); }
const back = (await store(page)).draw;
say(back.at === beforeRedraw.at && JSON.stringify(back.codes) === JSON.stringify(beforeRedraw.codes) && !(await page.$('.santa-undo')), 'Undo brings the previous draw back, links included');

// ── 4. One private link shows the event and the wish of the person drawn ──
d = (await store(page)).draw;
const giverOfChloe = d.to.findIndex((t) => d.names[t] === 'Chloé');
const ctx2 = await newContext();
const p2 = await open(ctx2, `#s=${d.codes[giverOfChloe]}`);
await press(p2, '.santa-rv-foot .btn-launch');
await p2.waitForSelector('.santa-veil .ticket-name', { timeout: 5000 }).catch(() => {});
const ticket = await p2.evaluate(() => ({
  name: (document.querySelector('.santa-veil .ticket-name') || {}).textContent || '',
  kicker: (document.querySelector('.santa-veil .ticket-kicker') || {}).textContent || '',
  facts: (document.querySelector('.santa-veil .ticket-facts') || {}).textContent || '',
  wish: (document.querySelector('.santa-veil .santa-wish') || {}).textContent || '',
  notes: [...document.querySelectorAll('.santa-veil .santa-note')].map((e) => e.textContent).join(' | '),
}));
say(ticket.name === 'Chloé' && ticket.kicker === 'Noël des cousins', 'the private page shows the name and the event', `${ticket.name} · ${ticket.kicker}`);
say(ticket.facts.includes(budget) && /2026|24/.test(ticket.facts), 'the budget and the date are on the tag', ticket.facts.replace(/\s+/g, ' '));
say(ticket.wish.includes('Un roman policier') && ticket.notes.includes('Rendez-vous à 19 h'), 'the wish of the person drawn and the message are on the tag');
await shot(p2, 'f4-tag');
// the printed gift tag
if (await p2.$('.santa-tagopen')) {
  await press(p2, '.santa-tagopen');
  await p2.waitForTimeout(400);
  say(!!(await p2.$('.xm-tag')), 'the gift tag opens');
  await shot(p2, 'f4-gift-tag');
} else say(false, 'the gift tag is offered');
await ctx2.close();

// ── 5. The group changes after the draw: an update, not a new draw ──
const before = pairs(d);
await tab(page, 'group');
await page.waitForTimeout(150);
await page.fill('#santa-names', [...NAMES, 'Fanny'].join('\n'));
await page.waitForTimeout(200);
const label = await page.$eval(LAUNCH, (e) => e.textContent.trim());
await tab(page, 'links');
await page.waitForTimeout(200);
say(!!(await page.$('.santa-change')), 'the list of links says what changed', label);
await shot(page, 'f5-changed');
await press(page, '.santa-change .santa-btn.is-main');
await page.waitForTimeout(350);
d = (await store(page)).draw;
const after = pairs(d);
const kept = before.filter((p) => after.includes(p)).length;
say(d.names.length === 6 && d.to.every((t, i) => t !== i) && kept >= 4, 'the update adds the newcomer and keeps the other names', `${kept} of 5 pairs kept`);
say(!after.includes('Alice>Bruno') && !after.includes('Bruno>Alice'), 'the rule still holds after the update');
await shot(page, 'f5-updated');

// ── 6. "Show here": one person looks at their name on the organiser's device ──
await press(page, '.santa-links .santa-here', 0);
await page.waitForTimeout(400);
const solo = await page.evaluate(() => ({ cls: document.documentElement.classList.contains('santa-solo'), title: (document.querySelector('.santa-rv-title') || {}).textContent || '' }));
say(solo.cls && solo.title.includes(d.names[0]), '"show here" opens that person\'s wheel alone', solo.title);
await shot(page, 'f6-here');
await press(page, '.santa-rv-foot .btn-launch');
await page.waitForSelector('.santa-veil .ticket-name', { timeout: 5000 }).catch(() => {});
const hereName = await page.$eval('.santa-veil .ticket-name', (e) => e.textContent).catch(() => '');
say(hereName === d.names[d.to[0]], 'it shows the name that person drew', hereName);
await press(page, '.santa-veil .santa-hide');
await page.waitForTimeout(400);
d = (await store(page)).draw;
const backHome = await page.evaluate(() => !document.documentElement.classList.contains('santa-solo') && !!document.querySelector('.santa-links'));
say(backHome && d.sent[0] === true, 'back to the list, that link is marked as seen');

// ── 7. The pairs of the draw that went out are avoided in the next one ──
const used = pairs(d);
await redraw(page);
d = (await store(page)).draw;
const fresh = pairs(d);
say(!fresh.some((p) => used.includes(p)), 'a new draw avoids every pair of the previous one', fresh.join(' '));
const st = await store(page);
say(!!st.previous && st.avoidPrev === true, 'the previous draw is remembered');

// ── 8. The organiser's copy opens on another device ──
await tab(page, 'links');
await page.waitForTimeout(150);
await press(page, '.santa-keep .santa-btn:not(a)', (await page.$$('.santa-keep .santa-btn:not(a)')).length - 1);
await page.waitForTimeout(250);
const link = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
say(/#o=/.test(link), 'the copy is a link of the organiser\'s own', link.slice(0, 60) + '…');
if (/#o=/.test(link)) {
  const ctx3 = await newContext();
  const p3 = await open(ctx3, link.slice(link.indexOf('#')));
  const other = await store(p3);
  const rows = await p3.$$eval('.santa-links > li', (l) => l.length);
  say(!!other && !!other.draw && pairs(other.draw).join() === fresh.join() && rows === 6, 'another browser opens the same draw, with its links', `${rows} rows`);
  say(!/#o=/.test(p3.url()), 'the copy is taken out of the address bar');
  await shot(p3, 'f8-copy-opened');
  // …and asks before replacing a group that is already there
  await p3.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.draw = null; s.names = 'Un\nDeux\nTrois'; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  const p4 = await open(ctx3, link.slice(link.indexOf('#')));
  const asks = await p4.evaluate(() => ({ dialog: !!document.querySelector('.santa-restore'), solo: document.documentElement.classList.contains('santa-solo') }));
  say(asks.dialog && asks.solo, 'a copy asks before it replaces another group');
  await shot(p4, 'f8-copy-asks');
  await ctx3.close();
}

// ── 9. Sending the links one by one, on a phone that has a share sheet ──
// (the sheet is replaced by a recorder: what would be sent, to nobody)
{
  const ctx5 = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce',
  });
  await ctx5.addInitScript(() => { window.__shared = []; navigator.share = async (data) => { window.__shared.push(String(data && data.text)); }; });
  const p5 = await open(ctx5);
  await p5.fill('#santa-names', NAMES.join('\n'));
  await p5.evaluate(() => { document.querySelector('.santa-opts > details:nth-child(3)').open = true; });
  await p5.waitForTimeout(150);
  await p5.fill('#santa-title', 'Noël des cousins');
  await press(p5, '.santa-more .santa-chips[role="group"] .santa-chip', 3);
  await p5.fill('#santa-date', '2026-12-24');
  await p5.waitForTimeout(150);
  const budget5 = await p5.inputValue('#santa-budget');
  await press(p5, LAUNCH);
  await p5.waitForTimeout(450);
  await closeTicket(p5);
  await p5.waitForTimeout(300);
  const first = await p5.$eval('.santa-next .btn-launch', (e) => e.textContent.replace(/\s+/g, ' ').trim()).catch(() => '');
  say(first.includes(NAMES[0]), 'the main button of the list holds the first person to send to', first);
  await shot(p5, 'f9-queue');
  for (let k = 0; k < 3; k++) { await press(p5, '.santa-next .btn-launch'); await p5.waitForTimeout(250); }
  const sentState = await p5.evaluate((k) => ({
    shared: window.__shared,
    sent: JSON.parse(localStorage.getItem(k)).draw.sent,
    count: (document.querySelector('.santa-links-head .santa-count') || {}).textContent || '',
    next: (document.querySelector('.santa-next .btn-launch') || {}).textContent || '',
    bar: (document.querySelector('.santa-progress > i') || { style: {} }).style.width,
  }), KEY);
  const d5 = (await store(p5)).draw;
  const okMessages = sentState.shared.length === 3 && sentState.shared.every((m, k) => (
    m.includes(NAMES[k]) && m.includes(`#s=${d5.codes[k]}`) && m.includes(budget5) && /2026|24/.test(m) && m.includes('Noël des cousins')
    && !NAMES.some((n, j) => j !== k && m.includes(n))
  ));
  say(okMessages, 'three presses send three messages: the first name, the event, that person\'s link, the budget and the date, no other name', (sentState.shared[0] || '').replace(/#s=[\w-]+/, '#s=…').replace(/\n/g, ' ⏎ '));
  say(sentState.sent.join() === 'true,true,true,false,false' && /3/.test(sentState.count) && sentState.next.includes(NAMES[3]), 'the three are marked sent, the count says so, the button moves to the fourth', `${sentState.count} · next: ${sentState.next.replace(/\s+/g, ' ').trim()} · bar ${sentState.bar}`);
  await shot(p5, 'f9-queue-3');
  // undo: the mark of the second person is taken off
  await press(p5, '.santa-links > li:nth-child(2) .santa-who input');
  await p5.waitForTimeout(250);
  const undone = await p5.evaluate((k) => ({ sent: JSON.parse(localStorage.getItem(k)).draw.sent, next: (document.querySelector('.santa-next .btn-launch') || {}).textContent || '', count: (document.querySelector('.santa-links-head .santa-count') || {}).textContent || '' }), KEY);
  say(undone.sent[1] === false && undone.next.includes(NAMES[1]) && /2/.test(undone.count), 'a mark can be taken off: that person is the next again', `${undone.count} · next: ${undone.next.replace(/\s+/g, ' ').trim()}`);
  // all sent: no main button left, the count is complete
  for (let k = 0; k < 3; k++) { await press(p5, '.santa-next .btn-launch'); await p5.waitForTimeout(250); }
  const all = await p5.evaluate(() => ({ next: !!document.querySelector('.santa-next'), count: (document.querySelector('.santa-links-head .santa-count') || {}).textContent || '', pairs: !!document.querySelector('.santa-pairs') }));
  say(!all.next && /5/.test(all.count) && !all.pairs, 'when every link is out the button goes, and the pairs were never shown', all.count);
  await shot(p5, 'f9-queue-done');
  await ctx5.close();
}

await ctx.close();
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
