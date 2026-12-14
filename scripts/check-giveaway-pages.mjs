// Proof of the giveaway pages that run on SEOPageIsland with the giveaway hub's
// engine (components/GiveawayEntries.tsx, GiveawayResults.tsx), in a real browser.
//
//   node scripts/check-giveaway-pages.mjs <base url> [route…]
//   e.g. node scripts/check-giveaway-pages.mjs http://127.0.0.1:8837
//   (default routes: /twitter-giveaway-picker /instagram-giveaway-picker /tirage-au-sort-instagram)
//
// Needs Playwright and Chrome (PLAYWRIGHT=/path/to/playwright/index.mjs, CHROME=…).
// For each page, with the paste its platform really gives (scripts/giveaway-fixtures.mjs:
// 30 comments, 3 duplicates, 6 that tag nobody, 2 bot-like names, 1 by the host):
//  1. arrival: the board's three steps name the platform; no funnel yet;
//  2. the paste: "30 comments → 24 on the wheel", the reasons (3 duplicates, 2
//     suspected bots, the host), the panel's head counts 24;
//  3. Put back (a suspected bot), the tag rule (6 tagged no one), Exclude (1
//     excluded by you), Undo (the list before the paste comes back), the paste again;
//  4. two draws (2 winners + 2 backups, then 1 + 1): the ticket, the board's
//     results newest first, the winners' comments, the backups, the stamp;
//  5. Disqualify: the backup moves up (no spin); again with no backup left: the
//     wheel draws a replacement from the 22 entries left, written on the stamp;
//  6. Copy announcement (read back from the clipboard), CSV (one line per
//     account drawn, no formula), Clear and Undo;
//  7. the keyboard: Ctrl+Enter from the list spins, Tab reaches the launch
//     button, "See who" and Disqualify work with Enter;
//  8. short windows (1366x768, 1024x700): after the paste the funnel's line
//     and Undo are in view in the panel, and the wheel has not moved;
//  9. a phone (390x844, touch): paste, the funnel, a draw, the results card
//     under the wheel, Disqualify, no sideways scroll;
// 10. no script error.
import fs from 'node:fs';
import { xReplies, igCopy } from './giveaway-fixtures.mjs';

const args = process.argv.slice(2);
const base = (args[0] || 'http://127.0.0.1:8837').replace(/\/$/, '');
const routes = args.slice(1).length ? args.slice(1) : ['/twitter-giveaway-picker', '/instagram-giveaway-picker', '/tirage-au-sort-instagram'];
let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: exe, ignoreDefaultArgs: ['--hide-scrollbars'] });
let failed = 0;
const ok = (cond, label, detail = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!cond) failed++; };

// What each page shows, by its language; the paste its platform gives.
const WORDS = {
  en: {
    unit: '30 comments', on: (n) => `${n} on the wheel`, dupes: '3 duplicates merged', bots: (n) => `${n} suspected bot${n > 1 ? 's' : ''}`,
    host: '1 from @giftshop_fr, the account that posted', untagged: (n) => `${n} tagged no one`, excluded: (n) => `${n} excluded by you`,
    seeWho: 'See who was set aside', winner: 'Winner', winnersN: (n) => `${n} winners`, used: 'moved up', replaces: 'Replaces',
    cleared: 'Results cleared.', results: 'Results', draw: (n) => `Draw ${n}`, fromBackup: 'backup 1', redraw: (n) => `drawn from the ${n} remaining entries`,
    csvHead: ['Draw', 'Date', 'Time', 'Account', 'Comment', 'Role', 'Note', 'Entries on the wheel'], sep: ',', csvOut: 'disqualified', csvReplaces: 'replaces',
    announce: 'Congratulations to our winners', backupsLine: 'Backups, in order', rulesOn: '1 on',
    plusOwn: (n) => `+ ${n} from your list`, byHand: (n) => `${n} removed by hand`,
  },
  fr: {
    unit: '30 commentaires', on: (n) => `${n} sur la roue`, dupes: '3 doublons fusionnés', bots: (n) => (n > 1 ? `${n} ressemblent à des robots` : `${n} ressemble à un robot`),
    host: '1 de @giftshop_fr, le compte qui a publié', untagged: (n) => `${n} n’${n > 1 ? 'identifient' : 'identifie'} personne`, excluded: (n) => `${n} ${n > 1 ? 'exclus' : 'exclu'} par vous`,
    seeWho: 'Voir qui a été mis de côté', winner: 'Gagnant', winnersN: (n) => `${n} gagnants`, used: 'promu', replaces: 'Remplace',
    cleared: 'Résultats effacés.', results: 'Résultats', draw: (n) => `Tirage ${n}`, fromBackup: 'suppléant 1', redraw: (n) => `tiré parmi les ${n} participations restantes`,
    csvHead: ['Tirage', 'Date', 'Heure', 'Compte', 'Commentaire', 'Rôle', 'Note', 'Participations sur la roue'], sep: ';', csvOut: 'disqualifié', csvReplaces: 'remplace',
    announce: 'Félicitations à nos gagnants', backupsLine: 'Suppléants, dans l’ordre', rulesOn: '1 active',
    plusOwn: (n) => `+ ${n} de votre liste`, byHand: (n) => `${n} ${n > 1 ? 'retirés' : 'retiré'} à la main`,
  },
};
const PAGE = {
  '/twitter-giveaway-picker': { lang: 'en', paste: () => xReplies(), step1: /x\.com/ },
  '/instagram-giveaway-picker': { lang: 'en', paste: () => igCopy('en'), step1: /bookmark/ },
  '/tirage-au-sort-instagram': { lang: 'fr', paste: () => igCopy('fr'), step1: /favori/ },
};
// The first comment of each account in the fixtures, as the board quotes it.
const { COMMENTS } = await import('./giveaway-fixtures.mjs');
const SAID = {};
for (const [a, t] of COMMENTS) if (!(a in SAID)) SAID[a] = t;

const text = (p, sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, sel);
const click = (p, sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (!e) throw new Error('no visible ' + s); e.click(); }, sel);
const shown = (p, sel) => p.evaluate((s) => [...document.querySelectorAll(s)].some((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden'), sel);
const headCount = (p) => p.evaluate(() => Number([...document.querySelectorAll('.ws-panel-head .panel-tab-count')].find((x) => x.getClientRects().length)?.textContent ?? NaN));
const funnel = async (p) => ({ line: await text(p, '.gwp-funnel-line'), why: (await text(p, '.gwp-funnel-why')) ?? '' });
async function paste(p, value) {
  await p.evaluate((t) => navigator.clipboard.writeText(t), value);
  const box = p.locator('.ws-panel section.ws-fill textarea').first();
  await box.click();
  await p.keyboard.press('ControlOrMeta+A');
  await p.keyboard.press('ControlOrMeta+V');
  await p.waitForTimeout(300);
}
const launchSel = (phone) => (phone ? '.ws-launch-mobile .btn-launch' : '.ws-launch-desk .btn-launch');
async function spin(p, phone = false) {
  await click(p, launchSel(phone));
  return p.waitForSelector('.ticket-main', { timeout: 15000 }).then(() => true, () => false);
}
const closeTicket = async (p) => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
const ticketNames = (p) => p.evaluate(() => {
  const list = document.querySelector('.ticket-names');
  return list ? [...list.querySelectorAll('li')].map((li) => li.textContent.replace(/^\s*\d+\s*/, '').trim()) : [document.querySelector('.ticket-name')?.textContent.trim()];
});
const ticketBackups = (p) => p.evaluate(() => [...document.querySelectorAll('.ticket-alts li')].map((li) => li.textContent.replace(/^\s*\d+[.)]?\s*/, '').trim()));
const boardWinners = (p, where = '.ws-board') => p.evaluate((w) => [...document.querySelectorAll(`${w} .gwp-res .gw-win-name`)].map((e) => e.textContent.trim()), where);
const boardBackups = (p, where = '.ws-board') => p.evaluate((w) => [...document.querySelectorAll(`${w} .gwp-backups li`)].map((li) => [li.querySelector('.gwp-backup-name').textContent.trim(), li.classList.contains('is-used')]), where);
const stampOf = (p, where = '.ws-board') => text(p, `${where} .gwp-res .gw-stamp`);
const key = (n) => n.replace(/^@/, '').toLowerCase();
// The wheel's box on the screen: it must not move when the list, the funnel or the results change.
const wheelBox = (p) => p.evaluate(() => { const r = [...document.querySelectorAll('.ws-stage .wheel-root')].find((e) => e.getClientRects().length)?.getBoundingClientRect(); return r ? [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10).join(',') : null; });
// A CSV file read back: quoted cells may hold the separator, quotes doubled.
function readCsv(textIn, sep) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < textIn.length; i++) {
    const c = textIn[i];
    if (quoted) {
      if (c === '"' && textIn[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\r') { /* the \n ends the line */ }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

async function context(phone = false, dark = false) {
  const ctx = await browser.newContext({
    viewport: phone ? { width: 390, height: 844 } : { width: 1470, height: 830 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    colorScheme: dark ? 'dark' : 'light',
    acceptDownloads: true,
    ...(phone ? { hasTouch: true, isMobile: true } : {}),
  });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
  return ctx;
}
async function open(ctx, route) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error', String(e).slice(0, 200)));
  await p.goto(base + route + '?idle=1', { waitUntil: 'load' });
  await p.waitForSelector('.ws-panel section.ws-fill textarea', { timeout: 15000 });
  await p.waitForFunction(() => window.__islandsAwake !== false, null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(900);
  return p;
}

for (const route of routes) {
  const page = PAGE[route];
  if (!page) { ok(false, `${route}: no fixture for this page`); continue; }
  const W = WORDS[page.lang];
  console.log(`\n══ ${route} (${page.lang})`);

  // ── 1–7 on a computer ──
  {
    const ctx = await context();
    const p = await open(ctx, route);
    console.log('1. Arrival');
    const steps = await p.evaluate(() => [...document.querySelectorAll('.ws-board .ws-steps li')].map((li) => li.textContent.trim()));
    ok(steps.length === 3 && page.step1.test(steps[0]), 'the board\'s first step names the platform', steps[0]);
    ok(!(await shown(p, '.gwp-funnel')), 'no funnel before a paste');
    const wheel0 = await wheelBox(p);

    console.log('2. The paste');
    await paste(p, page.paste());
    let f = await funnel(p);
    ok(f.line === `${W.unit} → : ${W.on(24)}` || f.line === `${W.unit} → ${W.on(24)}` || f.line?.replace(/\s*:\s*/, ' ') === `${W.unit} → ${W.on(24)}`, `"${W.unit} → ${W.on(24)}"`, f.line);
    ok(f.why.includes(W.dupes) && f.why.includes(W.bots(2)) && f.why.includes(W.host), 'the reasons: 3 duplicates, 2 suspected bots, the host', f.why);
    ok((await headCount(p)) === 24, 'the panel\'s head counts 24', String(await headCount(p)));
    ok((await wheelBox(p)) === wheel0, 'the wheel has not moved', `${wheel0} → ${await wheelBox(p)}`);
    const boxLines = await p.evaluate(() => document.querySelector('.ws-panel section.ws-fill textarea').value.split('\n').filter(Boolean));
    ok(boxLines.length === 24 && !boxLines.some((l) => /giftshop_fr|user84736251|emily\.rose/.test(l)) && new Set(boxLines.map(key)).size === 24, 'the list holds the 24 accounts, without the host or the bots', boxLines.slice(0, 4).join(' '));

    console.log('3. Put back, the tag rule, Exclude, Undo');
    await click(p, '.gwp-aside > summary');
    const aside = await p.evaluate(() => [...document.querySelectorAll('.gwp-aside li .gwp-aside-name')].map((e) => e.textContent.trim()));
    ok(aside.includes('@giftshop_fr') && aside.includes('@user84736251') && aside.includes('@emily.rose_5551234'), '"See who": the host and the two suspected bots', aside.join(', '));
    await click(p, '.gwp-aside li:nth-child(2) > button');
    await p.waitForTimeout(250);
    f = await funnel(p);
    ok(f.line.endsWith(W.on(25)) && f.why.includes(W.bots(1)), 'Put back: 25 on the wheel, 1 suspected bot left', `${f.line} | ${f.why}`);
    ok((await headCount(p)) === 25, 'the head counts 25');
    await click(p, '.gwp-rules-toggle');
    ok(await shown(p, '.gwp-rules'), 'Entry rules opens');
    await click(p, '.gwp-rules .stepper button[aria-label="+1"]');
    await p.waitForTimeout(250);
    f = await funnel(p);
    // 30 − 1 host − 6 untagged − 1 bot (the other put back, it tags 2) − 3 duplicates = 19
    ok(f.line.endsWith(W.on(19)) && f.why.includes(W.untagged(6)), 'at least 1 tagged friend: 19 on the wheel, 6 tagged no one', `${f.line} | ${f.why}`);
    ok((await text(p, '.gwp-rules-toggle .gwp-badge')) === W.rulesOn, 'the folded rules say one is on', await text(p, '.gwp-rules-toggle .gwp-badge'));
    await click(p, '.gwp-rules .stepper button[aria-label="−1"]');
    await p.waitForTimeout(200);
    await p.fill('#exclude-accounts', '@peter');
    await p.waitForTimeout(250);
    f = await funnel(p);
    ok(f.line.endsWith(W.on(24)) && f.why.includes(W.excluded(1)), 'Exclude @peter: 24 on the wheel, 1 excluded by you', `${f.line} | ${f.why}`);
    await p.fill('#exclude-accounts', '');
    await p.waitForTimeout(200);
    await click(p, '.gwp-undo');
    await p.waitForTimeout(300);
    ok(!(await shown(p, '.gwp-funnel')) && (await headCount(p)) === 8, 'Undo: the list before the paste is back (the 8 example names), no funnel', String(await headCount(p)));
    await paste(p, page.paste());
    f = await funnel(p);
    ok(f.line.endsWith(W.on(24)) && f.why.includes(W.bots(2)), 'the paste again: 24 on the wheel (the bots set aside again)', f.line);
    // by hand: a name typed at the end stays where it was typed; a name deleted is counted
    const list = p.locator('.ws-panel section.ws-fill textarea').first();
    await list.click();
    await p.keyboard.press('ControlOrMeta+End');
    await p.keyboard.type('\n@newfan');
    await p.waitForTimeout(300);
    const typed = await p.evaluate(() => document.querySelector('.ws-panel section.ws-fill textarea').value.split('\n').filter(Boolean));
    f = await funnel(p);
    ok(typed[typed.length - 1] === '@newfan' && typed.length === 25 && f.line.includes(W.plusOwn(1)), 'a name typed after the paste stays at the end, and the line counts it', `${typed.slice(-2).join(' ')} | ${f.line}`);
    await list.fill(typed.filter((l) => l !== '@peter').join('\n'));
    await p.waitForTimeout(300);
    f = await funnel(p);
    ok(f.line.includes(W.on(23)) && f.why.includes(W.byHand(1)) && (await headCount(p)) === 24, 'a name deleted by hand: 23 from the paste on the wheel, "1 removed by hand"', `${f.line} | ${f.why}`);
    await paste(p, page.paste());
    f = await funnel(p);
    ok(f.line.endsWith(W.on(24)) && !f.why.includes(W.byHand(1)) && (await headCount(p)) === 24, 'a paste over the whole list starts again: 24', f.line);

    console.log('4. Two draws');
    await click(p, '[aria-labelledby="winners-count-label"] button:last-of-type');
    await click(p, '[aria-labelledby="backups-label"] button:last-of-type');
    await click(p, '[aria-labelledby="backups-label"] button:last-of-type');
    ok(await spin(p), 'draw 1: the ticket');
    const t1 = await ticketNames(p), b1 = await ticketBackups(p);
    ok(t1.length === 2 && b1.length === 2 && new Set([...t1, ...b1].map(key)).size === 4 && [...t1, ...b1].every((n) => boxLines.map(key).includes(key(n))), 'the ticket: 2 winners and 2 backups, 4 different accounts of the list', `${t1.join(', ')} / ${b1.join(', ')}`);
    await closeTicket(p);
    ok((await boardWinners(p)).join() === t1.join(), 'the board: the same winners, in order', (await boardWinners(p)).join(', '));
    // (with backups the roulette takes the draw: same box)
    ok((await wheelBox(p)) === wheel0, 'after the draw, the wheel has not moved either', `${wheel0} → ${await wheelBox(p)}`);
    ok((await boardBackups(p)).map((x) => x[0]).join() === b1.join(), 'the board: the backups, in order', (await boardBackups(p)).map((x) => x[0]).join(', '));
    const quotes = await p.evaluate(() => [...document.querySelectorAll('.ws-board .gw-win-quote')].map((e) => e.textContent.trim()));
    ok(quotes.length === 2 && t1.every((n, i) => quotes[i] === `“${SAID[key(n)]}”`), 'each winner with what they wrote', quotes.join(' | '));
    const st1 = await stampOf(p);
    ok(st1.includes(W.on(24)) && st1.includes(W.unit) && st1.includes(W.dupes) && /crypto\.getRandomValues/.test(st1), 'the stamp: 24 on the wheel, from 30 comments and the reasons, the generator', st1.slice(0, 160));
    ok((await text(p, '.ws-board .ws-board-title')) === `${W.results}1`.replace(/(\D)1$/, '$1 1') || (await text(p, '.ws-board .ws-board-title'))?.startsWith(W.results), 'the board turned into the results', await text(p, '.ws-board .ws-board-title'));
    await click(p, '[aria-labelledby="winners-count-label"] button:first-of-type');
    await click(p, '[aria-labelledby="backups-label"] button:first-of-type');
    ok(await spin(p), 'draw 2: the ticket');
    const t2 = await ticketNames(p), b2 = await ticketBackups(p);
    ok(t2.length === 1 && b2.length === 1 && key(t2[0]) !== key(b2[0]), 'draw 2: 1 winner, 1 backup', `${t2} / ${b2}`);
    await closeTicket(p);
    const past = await p.evaluate(() => [...document.querySelectorAll('.ws-board .gw-past .ws-draw')].map((e) => [e.querySelector('.ws-draw-n').textContent, e.querySelector('.ws-draw-name').textContent]));
    ok((await text(p, '.ws-board .gw-kicker-when'))?.startsWith(W.draw(2)) && past.length === 1 && past[0][0] === '1' && past[0][1] === t1.join(', '), 'newest first: draw 2 on top, draw 1 under it', JSON.stringify(past));

    console.log('5. Disqualify');
    await click(p, '.ws-board .gw-dq');
    await p.waitForTimeout(300);
    ok((await boardWinners(p)).join() === b2.join(), 'the backup takes the place, without a spin', (await boardWinners(p)).join());
    ok((await boardBackups(p))[0]?.[1] === true && (await text(p, '.ws-board .gw-win-note'))?.startsWith(`${W.replaces} ${t2[0]}`), `written: "${W.replaces} ${t2[0]}", the backup "${W.used}"`, await text(p, '.ws-board .gw-win-note'));
    ok((await stampOf(p)).includes(W.fromBackup), 'the stamp says it was backup 1', (await stampOf(p)).match(/.{0,60}→.{0,40}/)?.[0]);
    await click(p, '.ws-board .gw-dq');
    ok(await p.waitForFunction((s) => (document.querySelector('.ws-board .gw-stamp')?.textContent ?? '').includes(s), W.redraw(22), { timeout: 15000 }).then(() => true, () => false), `no backup left: the wheel draws a replacement "${W.redraw(22)}"`);
    const w3 = await boardWinners(p);
    ok(w3.length === 1 && ![t2[0], b2[0]].map(key).includes(key(w3[0])) && boxLines.map(key).includes(key(w3[0])), 'one new winner, neither of the two out', `${t2[0]}, ${b2[0]} → ${w3[0]}`);
    ok(!(await shown(p, '.ticket-main')), 'no ticket for a replacement: the results say it');
    const live = await p.evaluate(() => [...document.querySelectorAll('p.sr-only[aria-live]')].map((e) => e.textContent).join(' | '));
    ok(live.includes(w3[0]) && live.includes(b2[0]), 'the live region says who replaces whom', live);

    console.log('6. Copy, CSV, Clear');
    await click(p, '.ws-board .gw-tools button:first-child');
    await p.waitForTimeout(300);
    const clip = await p.evaluate(() => navigator.clipboard.readText()).catch((e) => `(${e})`);
    ok(clip.includes(w3[0]) && clip.includes('realwheelpicker.com'), 'Copy announcement: the post names the winner', clip.split('\n')[0]);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), click(p, '.ws-board .gw-tools button:nth-child(2)')]);
    const csv = fs.readFileSync(await dl.path(), 'utf8').replace(/^﻿/, '');
    const rows = readCsv(csv, W.sep);
    ok(rows[0].join() === W.csvHead.join(), 'CSV: the header', rows[0].join(W.sep));
    // draw 1: 2 winners + 2 backups; draw 2: the winner (disqualified), the backup (moved up, then disqualified), the replacement
    ok(rows.length === 1 + 4 + 3, 'CSV: one line per account drawn (4 + 3)', String(rows.length - 1));
    ok(!rows.slice(1).some((r) => r.some((c) => /^[=+\-@]/.test(c))), 'CSV: no cell a spreadsheet would run as a formula');
    ok(rows.some((r) => r[3] === key(w3[0]) && r[6].includes(`${W.csvReplaces} ${b2[0]}`)) && rows.filter((r) => r[6].includes(W.csvOut)).length === 2, 'CSV: the replacement and the two disqualified, noted', rows.slice(5).map((r) => `${r[3]}:${r[6]}`).join(' | '));
    await click(p, '.ws-board .gw-tools button:nth-child(3)');
    await p.waitForTimeout(200);
    ok((await text(p, '.ws-board .gw-cleared'))?.startsWith(W.cleared), `Clear: "${W.cleared}" with Undo`, await text(p, '.ws-board .gw-cleared'));
    await click(p, '.ws-board .gw-cleared button');
    await p.waitForTimeout(200);
    ok((await boardWinners(p)).join() === w3.join() && (await p.evaluate(() => document.querySelector('.ws-board .ws-count')?.textContent)) === '2', 'Undo: both draws are back', (await boardWinners(p)).join());

    console.log('7. The keyboard');
    await p.locator('.ws-panel section.ws-fill textarea').first().focus();
    await p.keyboard.press('ControlOrMeta+Enter');
    ok(await p.waitForSelector('.ticket-main', { timeout: 15000 }).then(() => true, () => false), 'Ctrl+Enter in the list spins');
    await closeTicket(p);
    await p.waitForTimeout(300);
    const reached = await p.evaluate(async () => {
      // Tab from the last option of the panel: the next stop is the launch button
      const opts = [...document.querySelectorAll('.ws-panel .opt-list input, .ws-panel .opt-list button, .ws-panel .opt-list select')].filter((e) => e.getClientRects().length && !e.disabled);
      opts[opts.length - 1].focus();
      return opts.length;
    });
    await p.keyboard.press('Tab');
    const focused = await p.evaluate(() => document.activeElement?.className ?? '');
    ok(/btn-launch/.test(focused), 'Tab from the last option reaches the launch button', `${reached} options; focus on .${focused.split(' ')[0]}`);
    await p.keyboard.press('Enter');
    ok(await p.waitForSelector('.ticket-main', { timeout: 15000 }).then(() => true, () => false), 'Enter on it spins');
    await closeTicket(p);
    await p.locator('.gwp-aside > summary').focus();
    await p.keyboard.press('Enter');
    ok(await p.evaluate(() => document.querySelector('.gwp-aside').open), '"See who" opens with Enter');
    await p.locator('.ws-board .gw-dq').first().focus();
    const before = await boardWinners(p);
    await p.keyboard.press('Enter');
    await p.waitForFunction((b) => {
      const now = [...document.querySelectorAll('.ws-board .gwp-res .gw-win-name')].map((e) => e.textContent.trim()).join();
      return now !== b && !document.querySelector('.btn-launch .animate-spin');
    }, before.join(), { timeout: 15000 }).catch(() => {});
    ok((await boardWinners(p)).join() !== before.join(), 'Disqualify works with Enter', `${before} → ${await boardWinners(p)}`);
    await ctx.close();
  }

  // ── 8. Short windows: the funnel in view after the paste, the wheel still ──
  {
    console.log('8. Short windows (1366x768, 1024x700)');
    for (const [w, h] of [[1366, 768], [1024, 700]]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
      const p = await open(ctx, route);
      const before = await wheelBox(p);
      await paste(p, page.paste());
      await p.waitForTimeout(300);
      const inView = await p.evaluate(() => {
        const r = document.querySelector('.gwp-funnel').getBoundingClientRect();
        const body = document.querySelector('.ws-panel .ws-panel-body').getBoundingClientRect();
        return r.top >= body.top - 1 && r.bottom <= body.bottom + 1;
      });
      ok(inView && (await wheelBox(p)) === before, `${w}x${h}: the funnel's line and Undo in view, the wheel still`, `${before} → ${await wheelBox(p)}`);
      await ctx.close();
    }
  }

  // ── 9. A phone ──
  {
    console.log('9. A phone (390x844, touch)');
    const ctx = await context(true);
    const p = await open(ctx, route);
    ok(!(await shown(p, '.ws-board')), 'no board on a phone');
    await paste(p, page.paste());
    const f = await funnel(p);
    ok(f.line?.endsWith(W.on(24)), 'the funnel under the list', f.line);
    const tapLaunch = await p.locator(launchSel(true)).boundingBox();
    ok(tapLaunch && tapLaunch.height >= 44, 'the launch button is at least 44 px high', String(tapLaunch?.height));
    await click(p, '[aria-labelledby="backups-label"] button:last-of-type');
    await p.locator(launchSel(true)).tap();
    ok(await p.waitForSelector('.ticket-main', { timeout: 15000 }).then(() => true, () => false), 'a tap on the launch button draws');
    await p.locator('.ws-result-close').tap();
    await p.waitForTimeout(300);
    const order = await p.evaluate(() => ['.ws-stage', '.gwp-phone', '.ws-panel'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top + scrollY)));
    ok(order[0] < order[1] && order[1] < order[2], 'the wheel, then the results card, then the list', order.join(' < '));
    ok((await boardWinners(p, '.gwp-phone')).length === 1 && (await boardBackups(p, '.gwp-phone')).length === 1, 'the card: the winner and the backup');
    const dq = p.locator('.gwp-phone .gw-dq').first();
    const dqBox = await dq.boundingBox();
    ok(dqBox && dqBox.height >= 44, 'Disqualify is at least 44 px high for a finger', String(dqBox?.height));
    const bk = (await boardBackups(p, '.gwp-phone'))[0][0];
    await dq.tap();
    await p.waitForTimeout(300);
    ok((await boardWinners(p, '.gwp-phone')).join() === bk, 'a tap on Disqualify: the backup takes the place', (await boardWinners(p, '.gwp-phone')).join());
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scroll');
    await ctx.close();
  }
}
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
