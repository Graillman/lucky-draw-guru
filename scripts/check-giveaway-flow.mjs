// Proof of the giveaway picker (/giveaway-picker, SocialGiveawayIsland.tsx) in a real browser.
//
//   node scripts/check-giveaway-flow.mjs <base url> [route]
//   e.g. node scripts/check-giveaway-flow.mjs http://127.0.0.1:8832
//
// Needs Playwright and Chrome (set PLAYWRIGHT to the module's path if it is not
// installed in the project, CHROME to the browser). What it checks:
//  1. first load: the example list is on the wheel and said so under it; the
//     board shows the three steps; a draw on it is stamped "(example list)";
//  2. a paste of 30 comments ("@user: comment", 3 duplicates, 1 bot, tags):
//     30 detected, 26 on the wheel, the reasons, the bot listed with Put back;
//  3. two rules on (a keyword and 2 tagged friends): 13 on the wheel, the
//     reasons, "2 active rules"; the other rules too (Put back, several
//     entries per person, the Story whitelist) and the formats (a sheet's
//     tab-separated rows, "@user: comment", plain names, mixed);
//  4. two draws (2 winners, then 1): the board fills, newest first, numbered,
//     with the time, the winners' comments, the stamp; the wheel does not move;
//  5. a winner disqualified: one replacement drawn from the others, written
//     in its place, on the stamp, and "Spin again from full list" offered;
//     the next draw leaves the account out (and says so), "Spin again from
//     full list" brings it back; with nobody left, the board says so;
//  6. Copy (the announcement post, read back from the clipboard), CSV (one
//     line per account drawn, no cell that a spreadsheet would run as a
//     formula), Clear and Undo; the live announcements;
//  7. the keyboard: Tab from the list reaches the launch button, Enter spins;
//  8. a phone: wheel, launch button, the results, then the list; no board;
//     the list's own "Spin the wheel" brings the wheel into view;
//  9. confetti after a draw (motion allowed).
import fs from 'node:fs';

const [base = 'http://127.0.0.1:8832', route = '/giveaway-picker'] = process.argv.slice(2);
let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);

let failed = 0;
const ok = (cond, label, detail = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!cond) failed++; };
// (real scrollbars, as on Windows: the page's centre is the centre of what the scrollbar leaves)
const browser = await chromium.launch({ executablePath: exe, ignoreDefaultArgs: ['--hide-scrollbars'] });
const url = base + route + (route.includes('?') ? '&' : '?') + 'idle=1';

// 30 comments: duplicates (alice, bruno, emma), a bot (user84736251), tags, the keyword "entered" in 17.
const LIST = [
  '@alice: I love this! @bob @carol', '@bruno: Count me in @dan', '@clara: entered! @emma @fred @gina',
  '@david: Hope I win #giveaway', '@emma: me please @alice @bruno', '@fatima: entered @kim',
  '@gabriel: wow @lea @max', '@hannah: entered #giveaway @nina @omar', '@alice: again! @zoe',
  '@ivan: entered @pia @quinn', '@julia: love it', '@kevin: entered @rose @sam @tess', '@liam: yes! @uma',
  '@mia: entered @vic @wes', '@noah: count me in', '@olivia: entered @xan @yara', '@peter: hello',
  '@user84736251: entered @a @b', '@quentin: entered @zed @amy', '@rosa: entered', '@sami: entered @ben @cal',
  '@tara: entered @dee @eli', '@bruno: one more @dan @emma', '@umar: entered @fay', '@vera: entered @gus @hal',
  '@will: me!', '@xena: entered @ida @jon', '@yusuf: entered @kai @lou', '@zoe: entered @mae @ned', '@emma: again @x',
];
// Worked out by hand from the list: "entered" and at least 2 tags, no duplicate; the bot has been
// put back by then ("Put back" keeps an account in whatever the rules).
const KEPT = ['clara', 'hannah', 'ivan', 'kevin', 'mia', 'olivia', 'quentin', 'sami', 'tara', 'vera', 'xena', 'yusuf', 'zoe', 'user84736251'];
// (the first comment of each account is the one quoted)
const COMMENT = {};
for (const l of LIST) { const i = l.indexOf(':'); const k = l.slice(1, i); if (!(k in COMMENT)) COMMENT[k] = l.slice(i + 1).trim(); }

async function open(ctx, address = url) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => ok(false, 'no script error', String(e).slice(0, 200)));
  await p.goto(address, { waitUntil: 'load' });
  await p.waitForSelector('.gw-paste textarea', { timeout: 15000 });
  await p.waitForFunction(() => window.__islandsAwake !== false, null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(900);
  return p;
}
const text = (p, sel) => p.evaluate((s) => document.querySelector(s)?.textContent.replace(/\s+/g, ' ').trim() ?? null, sel);
const shown = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, sel);
const click = (p, sel) => p.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (!e) throw new Error('no ' + s); e.click(); }, sel);
const boardCount = (p) => p.evaluate(() => Number(document.querySelector('.gw-board .ws-board-title .ws-count')?.textContent ?? 0));
// the board's title, without its count
const boardTitle = (p) => p.evaluate(() => document.querySelector('.gw-board .ws-board-title').firstChild.textContent.trim());
const waitDraws = (p, n) => p.waitForFunction((n) => Number(document.querySelector('.gw-board .ws-board-title .ws-count, .gw-phone .ws-board-title .ws-count')?.textContent ?? 0) === n
  && !document.querySelector('.btn-launch:disabled .animate-spin'), n, { timeout: 15000 }).then(() => true, () => false);
const wheelBox = (p) => p.evaluate(() => { const r = [...document.querySelectorAll('.wheel-root')].find((e) => e.getClientRects().length).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10); });
const names = (p, where = '.gw-board') => p.evaluate((w) => [...document.querySelectorAll(`${w} .gw-win-name`)].map((e) => e.textContent.trim()), where);
const desk = (opts = {}) => browser.newContext({ viewport: { width: 1470, height: 830 }, reducedMotion: 'reduce', ...opts });

// ── 1. First load ───────────────────────────────────────────────────────────
console.log(`\n${url}\n\n1. First load: the example list`);
{
  const ctx = await desk();
  const p = await open(ctx);
  ok((await text(p, '.gw-caption')) === '8 entries on the wheel (example list)', 'the wheel holds the example list, and says so', await text(p, '.gw-caption'));
  ok((await boardTitle(p)) === 'How it works', 'the board: "How it works"');
  ok(await p.evaluate(() => document.querySelectorAll('.gw-board .ws-steps li').length === 3), 'three steps');
  ok((await text(p, '.gw-board .ws-board-wait small')) === 'No draws yet', 'where the results will be: "No draws yet"');
  const r = await p.evaluate(() => {
    const w = document.querySelector('.wheel-root').getBoundingClientRect();
    const bar = document.querySelector('body header').getBoundingClientRect().bottom;
    return { dx: w.left + w.width / 2 - document.documentElement.clientWidth / 2, dy: w.top + w.height / 2 - (bar + innerHeight) / 2 };
  });
  ok(Math.abs(r.dx) <= 1 && Math.abs(r.dy) <= 1, 'the wheel is at the centre of the first screen', `dx ${r.dx.toFixed(1)} dy ${r.dy.toFixed(1)}`);
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await waitDraws(p, 1), 'a draw on the example list');
  const stamp = await text(p, '.gw-board .gw-stamp');
  ok(/8 entries on the wheel \(example list\)/.test(stamp), 'its stamp says "(example list)"', stamp.slice(0, 90));
  ok(/^@(alice|bruno|clara|david|emma|fatima|gabriel|hannah)$/.test((await names(p))[0] ?? ''), 'the winner is one of the 8 examples', (await names(p)).join(', '));
  await ctx.close();
}

// ── 2–6. The flow ───────────────────────────────────────────────────────────
console.log('\n2. A paste of 30 comments');
{
  const ctx = await desk();
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
  const p = await open(ctx);
  await p.fill('.gw-paste textarea', LIST.join('\n'));
  await p.waitForTimeout(200);
  let funnel = await text(p, '.gw-funnel');
  ok(/^30 participants detected, 26 on the wheel after your rules/.test(funnel), '30 detected, 26 on the wheel', funnel);
  ok(/4 removed: 3 duplicates, 1 suspected bot/.test(funnel), 'the reasons: 3 duplicates, 1 suspected bot', funnel);
  ok((await text(p, '.gw-caption')) === '26 entries on the wheel', 'the wheel shows them at once', await text(p, '.gw-caption'));
  ok((await text(p, '.gw-panel .ws-panel-head .ws-count')) === '26', 'the panel\'s head counts 26');
  await click(p, '.gw-bots > summary');
  ok(/1 removed by the bot filter: see who/.test(await text(p, '.gw-bots > summary')) && /@user84736251/.test(await text(p, '.gw-bots ul')), 'the bot filter shows whom it set aside');
  await click(p, '.gw-bots ul button');
  await p.waitForTimeout(150);
  ok((await text(p, '.gw-caption')) === '27 entries on the wheel', '"Put back": the account is back on the wheel', await text(p, '.gw-caption'));

  console.log('\n3. Rules');
  await click(p, '.gw-rules-toggle');
  ok(await p.evaluate(() => document.querySelector('.gw-rules-toggle').getAttribute('aria-expanded') === 'true'), 'Entry rules & filters opens');
  // the other rules first, each back off after it
  await p.getByLabel('Allow multiple entries per user').check();
  await p.getByLabel('Max entries per user').selectOption('2');
  await p.waitForTimeout(150);
  ok((await text(p, '.gw-caption')) === '30 entries on the wheel', 'several entries per person (max 2): alice, bruno, emma twice, the bot put back', await text(p, '.gw-caption'));
  await p.getByLabel('Allow multiple entries per user').uncheck();
  await p.getByLabel('Story share whitelist (optional)').fill('clara\n@hannah\nIVAN');
  await p.waitForTimeout(150);
  ok((await text(p, '.gw-caption')) === '3 entries on the wheel', 'the Story whitelist keeps only clara, hannah, ivan', await text(p, '.gw-caption'));
  await p.getByLabel('Story share whitelist (optional)').fill('');
  await p.getByLabel(/^Exclude suspected bot accounts/).uncheck();
  await p.getByLabel(/^Exclude suspected bot accounts/).check();
  await p.getByLabel('Remove duplicate usernames').uncheck();
  await p.waitForTimeout(150);
  ok((await text(p, '.gw-caption')) === '30 entries on the wheel', 'duplicates kept when "Remove duplicate usernames" is off', await text(p, '.gw-caption'));
  await p.getByLabel('Remove duplicate usernames').check();
  // the two rules of the flow
  await p.getByLabel('Required keyword in comment').fill('entered');
  await p.getByLabel('Minimum friends tagged (@mentions)').selectOption('2');
  await p.waitForTimeout(200);
  funnel = await text(p, '.gw-funnel');
  ok(/30 participants detected, 14 on the wheel after your rules/.test(funnel), 'keyword "entered" + 2 tagged friends: 14 on the wheel (the bot put back stays in)', funnel);
  ok(/16 removed: 13 without the keyword, 3 with too few tags\)/.test(funnel), 'the reasons add up (13 + 3)', funnel);
  ok((await text(p, '.gw-caption')) === '14 entries on the wheel', 'the wheel shows the 14');
  ok((await text(p, '.gw-rules-toggle .gw-badge')) === '2 active rules', 'the folded group says "2 active rules"');
  await click(p, '.gw-rules-toggle');

  console.log('\n4. Two draws');
  const before = await wheelBox(p);
  await p.selectOption('.gw-opt.is-desk select', '2');
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await waitDraws(p, 1), 'draw 1 done');
  const w1 = await names(p);
  ok(w1.length === 2 && new Set(w1).size === 2 && w1.every((n) => KEPT.includes(n.slice(1))), 'draw 1: two different winners, both kept by the rules', w1.join(', '));
  ok((await boardTitle(p)) === 'Results' && (await boardCount(p)) === 1, 'the board turns into the results: "Results", 1');
  const quotes = await p.evaluate(() => [...document.querySelectorAll('.gw-board .gw-win-quote')].map((e) => e.textContent.trim()));
  ok(quotes.length === 2 && w1.every((n, i) => quotes[i] === `"${COMMENT[n.slice(1)]}"`), 'each winner with the comment they wrote', quotes.join(' | '));
  ok(/Draw 1 · \d{1,2}:\d{2}/.test(await text(p, '.gw-board .gw-kicker')), 'numbered, with the time', await text(p, '.gw-board .gw-kicker'));
  const live1 = await text(p, '.gw > p.sr-only[aria-live]');
  ok(live1 === `Winners: ${w1.join(', ')}`, 'the live region says the winners', live1);
  const stamp1 = await text(p, '.gw-board .gw-stamp');
  ok(/14 entries on the wheel \(30 raw, 16 filtered out\)/.test(stamp1) && /window\.crypto\.getRandomValues\(\)/.test(stamp1), 'the stamp: 14 on the wheel, 30 raw, 16 filtered out, the generator', stamp1.slice(0, 110));
  ok(JSON.stringify(await wheelBox(p)) === JSON.stringify(before), 'the wheel has not moved', `${before} → ${await wheelBox(p)}`);
  await p.selectOption('.gw-opt.is-desk select', '1');
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await waitDraws(p, 2), 'draw 2 done');
  const w2 = await names(p);
  ok(w2.length === 1 && KEPT.includes(w2[0].slice(1)), 'draw 2: one winner', w2.join(', '));
  const past = await p.evaluate(() => [...document.querySelectorAll('.gw-board .gw-past .ws-draw')].map((e) => [e.querySelector('.ws-draw-n').textContent, e.querySelector('.ws-draw-name').textContent, e.querySelector('time').textContent]));
  ok(/Draw 2 ·/.test(await text(p, '.gw-board .gw-kicker')) && past.length === 1 && past[0][0] === '1' && past[0][1] === w1.join(', ') && /\d:\d{2}/.test(past[0][2]),
    'newest first: draw 2 on top, draw 1 under it with its winners and time', JSON.stringify(past));
  ok((await boardCount(p)) === 2, 'the head counts 2 draws');

  console.log('\n5. Disqualify and redraw');
  const out = w2[0];
  await click(p, '.gw-board .gw-dq');
  ok(await p.waitForFunction(() => /Replaced at/.test(document.querySelector('.gw-board .gw-stamp')?.textContent ?? ''), null, { timeout: 15000 }).then(() => true, () => false), 'a replacement is drawn');
  await p.waitForTimeout(300);
  const w3 = await names(p);
  ok(w3.length === 1 && w3[0] !== out && KEPT.includes(w3[0].slice(1)), 'one new winner, not the disqualified one', `${out} → ${w3[0]}`);
  ok((await text(p, '.gw-board .gw-win-note'))?.startsWith(`Replaces ${out}`), 'written in its place: "Replaces …"', await text(p, '.gw-board .gw-win-note'));
  const stamp2 = await text(p, '.gw-board .gw-stamp');
  ok(new RegExp(`${out} disqualified → ${w3[0]} drawn from 13 remaining entries`).test(stamp2), 'the stamp: drawn from the 13 others', stamp2.match(/Replaced at.*?entries/)?.[0]);
  ok((await text(p, '.gw-caption')) === '13 entries on the wheel', 'the wheel turned without the disqualified account');
  ok(await shown(p, '.gw-board .gw-again'), '"Spin again from full list" is offered');
  const live2 = await text(p, '.gw > p.sr-only[aria-live]');
  ok(live2 === `${w3[0]} replaces ${out}. Winner: ${w3[0]}`, 'the live region says who replaces whom', live2);
  ok((await text(p, '.ws-launch-desk')).includes('Spin the Wheel') && !(await p.evaluate(() => document.querySelector('.ws-launch-desk .btn-launch').disabled)), 'the launch button is ready again');

  console.log('\n6. Copy, CSV, Clear');
  await click(p, '.gw-board .gw-tools button[aria-label="Copy announcement post"]');
  await p.waitForTimeout(200);
  const clip = await p.evaluate(() => navigator.clipboard.readText()).catch((e) => `(${e})`);
  ok(clip === `🎉 We have a winner! Congrats ${w3[0]} — DM me to claim your prize.\n\nThanks to everyone who entered 💖`, 'Copy: the announcement post with the current winner', clip.split('\n')[0]);
  ok(/Copied/.test(await text(p, '.gw-board .gw-tools button[aria-label="Copy announcement post"]')), 'the button says "Copied"');
  ok((await p.evaluate(() => [...document.querySelectorAll('.gw > p.sr-only[aria-live]')].map((e) => e.textContent).join(' | '))).includes('Announcement copied to the clipboard.'), 'and the live region too');
  const [dl] = await Promise.all([p.waitForEvent('download'), click(p, '.gw-board .gw-tools button[aria-label="Download the results (.csv)"]')]);
  const csv = fs.readFileSync(await dl.path(), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r\n/);
  ok(csv[0] === 'Draw,Date,Time,Account,Comment,Note,Entries on the wheel', 'CSV: its header', csv[0]);
  ok(csv.length === 1 + 2 + 1 + 1, 'CSV: one line per account drawn (2 + 1 + its replacement)', `${csv.length - 1} lines`);
  const cells = csv.slice(1).flatMap((l) => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '')));
  ok(!cells.some((c) => /^[=+\-@]/.test(c)), 'CSV: no cell starts like a formula');
  ok(csv.some((l) => l.includes(`replaces ${out.slice(1)}`)) && csv.some((l) => l.startsWith('2,') && l.includes('disqualified')), 'CSV: the replacement and the disqualified winner are written');
  await click(p, '.gw-board .gw-tools button[aria-label="Clear the results"]');
  await p.waitForTimeout(150);
  ok(/Results cleared/.test(await text(p, '.gw-board .ws-board-body')), 'Clear: the results go, with Undo');
  ok((await text(p, '.gw-caption')) === '14 entries on the wheel', 'and everyone is back on the wheel');
  await click(p, '.gw-board .gw-cleared button');
  await p.waitForTimeout(150);
  ok((await boardCount(p)) === 2 && (await names(p))[0] === w3[0], 'Undo: both draws are back');
  await ctx.close();
}

// ── 5b. The other ends of a disqualification ────────────────────────────────
console.log('\n5b. "Spin again from full list", and nobody left to replace');
{
  const ctx = await desk();
  const p = await open(ctx);
  await p.fill('.gw-paste textarea', '@ann\n@bob\n@cid');
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await waitDraws(p, 1), 'a draw among 3');
  const first = (await names(p))[0];
  await click(p, '.gw-board .gw-dq');
  await p.waitForFunction(() => /Replaced at/.test(document.querySelector('.gw-board .gw-stamp')?.textContent ?? ''), null, { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(300);
  ok((await text(p, '.gw-caption')) === '2 entries on the wheel', 'the replacement was drawn from the 2 others');
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await waitDraws(p, 2), 'the launch button: a new draw…');
  ok(new RegExp(`1 disqualified before this draw, left out: ${first}`).test(await text(p, '.gw-board .gw-stamp')), '…without the disqualified account, and its stamp says so', (await text(p, '.gw-board .gw-stamp')).match(/\d disqualified before[^·]*?@\w+/)?.[0]);
  await click(p, '.gw-board .gw-again');
  ok(await waitDraws(p, 3), '"Spin again from full list": another draw…');
  ok((await text(p, '.gw-caption')) === '3 entries on the wheel' && !/disqualified before/.test(await text(p, '.gw-board .gw-stamp')) && !(await shown(p, '.gw-board .gw-again')), '…with everyone back on the wheel');
  // two entries, two winners: a disqualified winner has nobody to replace them
  await p.fill('.gw-paste textarea', '@dan\n@eve');
  await p.selectOption('.gw-opt.is-desk select', '2');
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await waitDraws(p, 4), 'two winners among 2');
  await click(p, '.gw-board .gw-dq');
  await p.waitForTimeout(400);
  const notice = await text(p, '.gw-board .gw-notice');
  ok(/^@(dan|eve) is disqualified\. No eligible entry is left to replace them\.$/.test(notice ?? ''), 'nobody left: the board says so, the other winner keeps the prize', notice);
  ok((await names(p)).length === 1, 'one winner left on the board');
  ok(/disqualified\. No eligible entry left\./.test(await text(p, '.gw > p.sr-only[aria-live]')), 'and the live region too');
  await ctx.close();
}

// ── 6b. Comments that look like formulas ────────────────────────────────────
console.log('\n6b. A comment that looks like a formula stays text in the CSV');
{
  const ctx = await desk();
  const p = await open(ctx);
  await p.fill('.gw-paste textarea', '@ann: =HYPERLINK("http://example.com","win")\n@bob: @everyone +1\n@cid: -2+3');
  await p.selectOption('.gw-opt.is-desk select', '3');
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await waitDraws(p, 1), 'three winners drawn');
  const [dl] = await Promise.all([p.waitForEvent('download'), click(p, '.gw-board .gw-tools button[aria-label="Download the results (.csv)"]')]);
  const csv = fs.readFileSync(await dl.path(), 'utf8');
  ok(csv.includes(`"'=HYPERLINK(""http://example.com"",""win"")"`) && csv.includes(`'@everyone +1`) && csv.includes(`'-2+3`), 'each formula-like comment gets a quote first', csv.split('\r\n').slice(1, 4).join(' | '));
  await ctx.close();
}

// ── 7. The keyboard ─────────────────────────────────────────────────────────
console.log('\n7. The keyboard');
{
  const ctx = await desk();
  const p = await open(ctx);
  await p.focus('.gw-paste textarea');
  await p.keyboard.type('anna\tcomment with @x @y\n@ben: hi @z\ncarl\n@dora');
  await p.waitForTimeout(150);
  ok(/^4 participants detected, 4 on the wheel/.test(await text(p, '.gw-funnel')), 'typed: a sheet row (tab), "@user: comment", plain names, mixed: 4 participants', await text(p, '.gw-funnel'));
  let tabs = 0;
  for (; tabs < 25; tabs++) {
    await p.keyboard.press('Tab');
    if (await p.evaluate(() => document.activeElement === document.querySelector('.ws-launch-desk .btn-launch'))) break;
  }
  ok(tabs < 25, 'Tab from the list reaches the launch button', `${tabs + 1} Tab`);
  ok(await p.evaluate(() => { const cs = getComputedStyle(document.activeElement); return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2; }), 'with a visible focus ring');
  await p.keyboard.press('Enter');
  ok(await waitDraws(p, 1), 'Enter spins the wheel');
  const w = await names(p);
  ok(w.length === 1 && ['@anna', '@ben', '@carl', '@dora'].includes(w[0]), 'the winner is one of the four', w[0]);
  ok(await p.evaluate(() => document.activeElement === document.querySelector('.ws-launch-desk .btn-launch')), 'the focus is on the launch button again');
  // a rule that leaves fewer than 2: the launch button says why
  await click(p, '.gw-rules-toggle');
  await p.getByLabel('Minimum friends tagged (@mentions)').selectOption('2');
  await p.waitForTimeout(150);
  ok(await p.evaluate(() => document.querySelector('.ws-launch-desk .btn-launch').disabled), 'a rule that leaves 1 entry turns the launch button off');
  ok(/Your rules leave fewer than 2 entries/.test(await text(p, '.ws-launch-desk')), 'and says why under it', await text(p, '.ws-launch-desk p'));
  await ctx.close();
}

// ── 8. A phone ──────────────────────────────────────────────────────────────
console.log('\n8. A phone (390x844)');
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const p = await open(ctx);
  ok(!(await shown(p, '.gw-board')), 'no board on a phone');
  await p.fill('.gw-paste textarea', LIST.join('\n'));
  await p.evaluate(() => document.querySelector('.gw-spin').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(200);
  await p.tap('.gw-spin');
  ok(await waitDraws(p, 1), 'the list\'s "Spin the wheel" draws');
  const order = await p.evaluate(() => {
    const top = (s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length)?.getBoundingClientRect().top ?? NaN;
    const w = document.querySelector('.wheel-root').getBoundingClientRect();
    return { wheel: top('.wheel-root'), launch: top('.ws-launch-mobile'), results: top('.gw-phone'), panel: top('.gw-panel'), wheelTop: w.top, wheelBottom: w.bottom, h: innerHeight, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
  });
  ok(order.wheel < order.launch && order.launch < order.results && order.results < order.panel, 'wheel, launch button, results, then the list', JSON.stringify([order.wheel, order.launch, order.results, order.panel].map(Math.round)));
  ok(order.wheelTop >= -1 && order.wheelBottom <= order.h + 1, 'the wheel was brought into view for the spin', `${Math.round(order.wheelTop)}..${Math.round(order.wheelBottom)} of ${order.h}`);
  ok(order.results < order.h, 'the results start on the screen', `${Math.round(order.results)} < ${order.h}`);
  ok(order.sw <= order.cw, 'no sideways scroll');
  ok((await names(p, '.gw-phone')).length === 1, 'the winner is in the results card');
  await ctx.close();
}

// ── 9. Confetti ─────────────────────────────────────────────────────────────
console.log('\n9. Confetti (motion allowed)');
{
  const ctx = await browser.newContext({ viewport: { width: 1470, height: 830 } });
  const p = await open(ctx);
  await click(p, '.ws-launch-desk .btn-launch');
  ok(await p.waitForSelector('.confetti-layer', { timeout: 15000 }).then(() => true, () => false), 'confetti when the wheel stops');
  await ctx.close();
}

await browser.close();
console.log(failed ? `\n${failed} FAILED` : '\nall checks passed');
process.exit(failed ? 1 : 0);
