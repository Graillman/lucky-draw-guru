// The attention budget of a page: what its first screen asks of a visitor, and
// what the rest of it asks of a reader. A ratchet: a page may get lighter,
// never heavier (scripts/attention-budget.json keeps the best score of each).
//
//   node scripts/check-attention-budget.mjs <base url> [--routes=/a,/b] [--save] [--accept="why"]
//   e.g. PLAYWRIGHT=/opt/npm-tools/node_modules/playwright/index.mjs node scripts/check-attention-budget.mjs http://127.0.0.1:8790
//
// Needs Playwright and Chrome (PLAYWRIGHT=/path/to/playwright/index.mjs). The
// goals (GOAL) are a house choice, written with their reasons in Notion ("UI :
// le manuel", part 1). For each page:
//   words      words read on a computer's first screen (1440 x 790), the list left out
//   controls   links, buttons and fields on that screen
//   solid      large filled buttons on that screen
//   small      controls under 44 px on a phone (390 x 844), inline links left out
//   long       paragraphs of more than three lines on a computer (what is folded is not counted)
//   sizes      different text sizes on a computer
//   screens    screens to scroll on a phone
//   faint      texts under the contrast WCAG asks for, on plain backgrounds
// Exit code 1 when a page got heavier. --save writes the scores that improved.
// The only way up is a choice, in writing: --accept="why" keeps the score as it is
// now, with the day, what rose and the reason beside it ("why" in the file).
import fs from 'node:fs';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8790').replace(/\/$/, '');
const flag = (n, d) => { const f = args.find((x) => x.startsWith(`--${n}=`)); return f ? f.slice(n.length + 3) : d; };
const GOAL = { words: 70, controls: 30, solid: 1, small: 0, long: 3, sizes: 8, screens: 8, faint: 0 };
const KEPT = new URL('./attention-budget.json', import.meta.url);
const kept = fs.existsSync(KEPT) ? JSON.parse(fs.readFileSync(KEPT, 'utf8')) : {};
// (--routes=homes: the home in each language)
const HOMES = '/,/tirage-au-sort,/sorteo-online,/sorteio-online,/zufallsgenerator,/sorteggio-online,/ja,/ko,/zh,/ru,/pl,/tr,/nl,/id,/vi,/ar,/th,/hi,/uk,/sv,/cs,/ro';
const routes = flag('routes', '/,/tirage-au-sort,/tirage-au-sort-pondere,/weighted-random-picker,/yes-no-wheel,/wheel-of-names,/instagram-giveaway-picker,/secret-santa-generator').replace(/^homes$/, HOMES).split(',');

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const browser = await chromium.launch({ executablePath: process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined) });

/** Runs in the page. */
function measure() {
  // (a closed <details> keeps a box for what it hides: only checkVisibility() tells)
  const vis = (e) => { const q = e.getBoundingClientRect(); return q.width > 1 && q.height > 1 && q.right > 0 && q.bottom + scrollY > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && Number(getComputedStyle(e).opacity) > 0.05 && !e.closest('[hidden], .sr-only, #skip-link, [aria-hidden="true"]'); };
  const first = (e) => { const q = e.getBoundingClientRect(); return q.top < innerHeight && q.bottom > 0; };
  const rgb = (c) => { const m = c?.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] ?? 1 }; };
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const mix = (t, u) => ({ r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 });
  /** The plain colour behind an element; null over a picture or a gradient. */
  const behind = (e) => {
    const stack = [];
    for (let n = e; n; n = n.parentElement) {
      const cs = getComputedStyle(n), c = rgb(cs.backgroundColor);
      if (cs.backgroundImage !== 'none' && n !== document.body && n !== document.documentElement) return null;
      if (c && c.a > 0) { stack.push(c); if (c.a === 1) break; }
    }
    return stack.reverse().reduce((u, t) => mix(t, u), { r: 255, g: 255, b: 255, a: 1 });
  };
  const texts = [];
  for (const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); w.nextNode();) {
    const t = w.currentNode, e = t.parentElement;
    if (t.data.trim() && e && !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION)$/.test(e.tagName) && !e.closest('svg') && vis(e)) texts.push([t.data.trim(), e]);
  }
  const words = new Intl.Segmenter(document.documentElement.lang || 'en', { granularity: 'word' });
  const controls = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [role="switch"], [role="radio"], [role="tab"]')].filter(vis);
  const box = (e) => (e.matches('input') && e.closest('label') ? e.closest('label') : e).getBoundingClientRect();
  const main = document.querySelector('main') ?? document.body;
  const lines = (e) => Math.round(e.getBoundingClientRect().height / (parseFloat(getComputedStyle(e).lineHeight) || 24));
  let faint = 0;
  for (const [, e] of texts) {
    const cs = getComputedStyle(e), ink = rgb(cs.color), paper = behind(e);
    if (!ink || !paper) continue;
    const size = parseFloat(cs.fontSize), need = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700) ? 3 : 4.5;
    const [hi, lo] = [lum(mix(ink, paper)), lum(paper)].sort((a, b) => b - a);
    if ((hi + 0.05) / (lo + 0.05) < need) faint++;
  }
  return {
    words: texts.filter(([, e]) => first(e) && !e.closest('textarea')).reduce((n, [t]) => n + [...words.segment(t)].filter((w) => w.isWordLike).length, 0),
    controls: controls.filter(first).length,
    solid: controls.filter((e) => {
      const cs = getComputedStyle(e), c = rgb(/gradient/.test(cs.backgroundImage) ? cs.backgroundImage : cs.backgroundColor);
      return first(e) && c && c.a > 0.9 && e.getBoundingClientRect().height >= 36 && (Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) > 90 || Math.max(c.r, c.g, c.b) < 70) && !e.closest('header, nav');
    }).length,
    small: controls.filter((e) => !(e.tagName === 'A' && getComputedStyle(e).display === 'inline')).filter((e) => { const q = box(e); return Math.min(q.width, q.height) < 43.5; }).length,
    // (an item that holds a title and a text is not a paragraph: its text is counted)
    long: [...main.querySelectorAll('p, dd, li:not(:has(p, h2, h3, h4, details, ul, ol, div))')].filter((e) => vis(e) && e.textContent.trim().length > 80 && !first(e) && lines(e) > 3).length,
    sizes: new Set(texts.map(([, e]) => Math.round(parseFloat(getComputedStyle(e).fontSize) * 2) / 2)).size,
    screens: Math.round((document.documentElement.scrollHeight / innerHeight) * 10) / 10,
    faint,
  };
}

const at = async (route, w, h, phone) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce', locale: route.startsWith('/tirage') ? 'fr-FR' : 'en-US' });
  const p = await ctx.newPage();
  await p.goto(`${base}${route}?idle=1`, { waitUntil: 'load' });
  await p.waitForTimeout(1000);
  const m = await p.evaluate(measure);
  await ctx.close();
  return m;
};

const keys = Object.keys(GOAL);
console.log(`${'page'.padEnd(30)}${keys.map((k) => k.padStart(10)).join('')}`);
console.log(`${'goal'.padEnd(30)}${keys.map((k) => String(GOAL[k]).padStart(10)).join('')}`);
let heavier = 0;
for (const route of routes) {
  const desk = await at(route, 1440, 790, false), phone = await at(route, 390, 844, true);
  const now = { ...desk, small: phone.small, screens: phone.screens, faint: Math.max(desk.faint, phone.faint) };
  const was = kept[route] ?? {};
  console.log(`${route.padEnd(30)}${keys.map((k) => `${now[k]}${was[k] !== undefined && now[k] > was[k] + (k === 'screens' ? 0.3 : 0) ? '!' : now[k] <= GOAL[k] ? ' ' : '-'}`.padStart(10)).join('')}`);
  for (const k of keys) if (was[k] !== undefined && now[k] > was[k] + (k === 'screens' ? 0.3 : 0)) { heavier++; console.log(`  heavier: ${k} ${was[k]} -> ${now[k]}`); }
  const reason = flag('accept', '');
  const rose = keys.filter((k) => was[k] !== undefined && now[k] > was[k]).map((k) => `${k} ${was[k]} -> ${now[k]}`);
  const why = reason && rose.length > 0 ? `${new Date().toISOString().slice(0, 10)}, ${rose.join(', ')}: ${reason}` : was.why;
  if (args.includes('--save') || reason) kept[route] = { ...Object.fromEntries(keys.map((k) => [k, reason ? now[k] : Math.min(now[k], was[k] ?? Infinity)])), ...(why ? { why } : {}) };
}
if (args.includes('--save') || flag('accept', '')) fs.writeFileSync(KEPT, `${JSON.stringify(kept, null, 2)}\n`);
await browser.close();
console.log(heavier ? `\n${heavier} score(s) got worse ("!")` : '\nno page got heavier ("-": over the goal)');
process.exit(heavier ? 1 : 0);
