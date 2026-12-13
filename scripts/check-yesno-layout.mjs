// What the eye would catch on the yes or no wheel, measured: per language and
// per window width, in the states a visitor meets (first screen, answer, gut
// check, tally), which words are cut or run out of their box, which buttons
// wrap, which targets are under 44 px on a touch screen, and whether the page
// scrolls sideways.
//
//   node scripts/check-yesno-layout.mjs <base url> [--langs=en,fr,es,pt,de,it] [--widths=320,360,390,768,1024,1366,1440,1920]
//
// Exit code 0 when nothing is reported. Needs Playwright and Chrome
// (PLAYWRIGHT=/path/to/playwright/index.mjs).
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith('--')) ?? 'http://127.0.0.1:8816';
const opt = (n, d) => { const f = args.find((x) => x.startsWith(`--${n}=`)); return f ? f.slice(n.length + 3) : d; };
const ROUTES = { en: '/yes-no-wheel', fr: '/roue-oui-ou-non', es: '/ruleta-si-o-no', pt: '/roleta-sim-ou-nao', de: '/ja-oder-nein', it: '/ruota-si-o-no' };
const langs = opt('langs', 'en,fr,es,pt,de,it').split(',');
const widths = opt('widths', '320,360,390,768,1024,1366,1440,1920').split(',').map(Number);
const heightOf = (w) => (w < 500 ? 780 : w < 1024 ? 1024 : w === 1024 ? 700 : w === 1366 ? 768 : w === 1920 ? 1080 : 900);

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: exe });

// Run in the page: everything visible inside the tool is looked at.
const audit = (touch) => {
  const out = [];
  const tool = document.querySelector('.ynw');
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const name = (e) => `${e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase()} “${(e.textContent || e.getAttribute('aria-label') || e.placeholder || '').trim().slice(0, 28)}”`;
  // 1. the page never scrolls sideways
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push(`page wider than the window by ${document.documentElement.scrollWidth - document.documentElement.clientWidth}px`);
  // 2. words cut or running out of their box
  for (const e of tool.querySelectorAll('button, label, .ynw-word, .ynw-card-q, .ynw-counts li, .ynw-past li, .ynw-feel-line, .ynw-feel-ask, .ynw-trust, .ynw-opt-note, .ynw-toast, .ynw-key, h2, .ynw-ask-label, .ynw-series')) {
    if (!vis(e)) continue;
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible') out.push(`cut: ${name(e)} (${e.scrollWidth} in ${e.clientWidth})`);
    const r = e.getBoundingClientRect();
    const box = (e.closest('.ynw-card, .ws-panel, .ws-stage') ?? tool).getBoundingClientRect();
    if (r.left < box.left - 1 || r.right > box.right + 1) out.push(`out of its box: ${name(e)}`);
  }
  // the very large word: its ink inside the card
  const word = tool.querySelector('.ynw-word');
  if (word && vis(word)) {
    const range = document.createRange(); range.selectNodeContents(word);
    const ink = range.getBoundingClientRect(); const card = word.closest('.ynw-card').getBoundingClientRect();
    if (ink.left < card.left + 8 || ink.right > card.right - 8) out.push(`the word touches the card's edge: ${Math.round(ink.width)} in ${Math.round(card.width)}`);
    out.info = `word ${Math.round(parseFloat(getComputedStyle(word).fontSize))}px`;
  }
  // 3. a placeholder longer than its field
  const input = tool.querySelector('#yn-question');
  if (input && vis(input) && !input.value) {
    const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(input);
    c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const room = input.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (c.measureText(input.placeholder).width > room) out.push(`placeholder cut: “${input.placeholder}”`);
  }
  // 4. buttons whose words take two lines (allowed for tiles and chips rows, reported for the others)
  for (const e of tool.querySelectorAll('.btn-launch, .win-again, .ynw-reset, .ynw-more, .ynw-feel-chips button, .ynw-toast button, .ynw-card-acts button')) {
    if (!vis(e)) continue;
    const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.2;
    const range = document.createRange(); range.selectNodeContents(e);
    if (range.getBoundingClientRect().height > lh * 1.6) out.push(`two lines: ${name(e)}`);
  }
  // 5. targets under 44 px where fingers are used
  if (touch) {
    for (const e of tool.querySelectorAll('button, a, input, label.ynw-opt')) {
      if (!vis(e) || e.closest('.wheel-root, .wheel-box')) continue;
      if (e.matches('.switch') && e.closest('label')) continue; // the whole row is the target
      const r = e.getBoundingClientRect();
      const inline = e.matches('.ynw-trust a, .ynw-feel-line button'); // a word in a line of text (WCAG 2.5.8 exception)
      if (!inline && (r.height < 43.5 || r.width < 43.5)) out.push(`small target: ${name(e)} ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
  }
  return { problems: [...out], info: out.info ?? '' };
};

const force = (p, n) => p.evaluate((v) => { window.__ynSlice = v; }, n);
const click = (p, sel) => p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length > 0); if (!el) throw new Error('nothing visible for ' + s); el.click(); }, sel);
async function spin(p, slice) { await force(p, slice); await click(p, '.btn-launch, .win-again'); await p.waitForSelector('.ynw-card', { timeout: 15000 }); await p.waitForTimeout(700); }

let failed = 0;
for (const lang of langs) {
  for (const w of widths) {
    const touch = w < 1024;
    const ctx = await browser.newContext({ viewport: { width: w, height: heightOf(w) }, isMobile: w < 500, hasTouch: touch, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => {
      try { localStorage.setItem('cookie_consent', 'declined'); } catch { /* */ }
      const real = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (a) => { if (typeof window.__ynSlice === 'number' && a instanceof Uint32Array && a.length === 1) { a[0] = window.__ynSlice; return a; } return real(a); };
    });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push('script error: ' + String(e).slice(0, 160)));
    await p.goto(base + ROUTES[lang] + '?idle=1', { waitUntil: 'load' });
    await p.waitForSelector('.ynw .btn-launch', { state: 'attached', timeout: 15000 });
    await p.waitForTimeout(900);
    const seen = [];
    const look = async (state) => {
      await p.bringToFront();
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const r = await p.evaluate(audit, touch);
      for (const x of r.problems) seen.push(`${state}: ${x}`);
      return r.info;
    };
    const info = [];
    try {
      await look('first screen');
      // the longest word of each mode, with a question of two lines
      await p.fill('#yn-question', 'Est-ce que je devrais vraiment accepter ce nouveau poste à Lyon ?');
      await spin(p, 1); info.push(await look('answer no'));
      if (await p.$('.ynw-feel-chips')) { await look('gut check'); await click(p, '.ynw-feel-chips button:nth-child(2)'); await p.waitForTimeout(250); await look('gut line'); }
      await click(p, '.ynw-x'); await p.waitForTimeout(200);
      await click(p, '.ynw-opt .switch'); await p.waitForTimeout(200);
      await spin(p, 2); info.push(await look('answer maybe'));
      await click(p, '.ynw-x'); await p.waitForTimeout(200);
      await look('tally');
      await click(p, '.ynw-reset'); await p.waitForTimeout(300);
      await look('reset toast');
    } catch (e) { errors.push(String(e).slice(0, 160)); }
    const all = [...errors, ...seen];
    failed += all.length;
    console.log(`${all.length ? 'FAIL' : 'ok  '}  ${lang} ${String(w).padStart(4)}  ${info.filter(Boolean).join(', ')}${all.length ? '\n      ' + all.join('\n      ') : ''}`);
    await ctx.close();
  }
}
await browser.close();
console.log(failed ? `\n${failed} problem(s)` : '\nnothing cut, nothing wrapped, every target 44 px and more');
process.exit(failed ? 1 : 0);
