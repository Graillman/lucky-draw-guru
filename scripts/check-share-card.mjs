// Proof of the result as an image card (components/ShareImageButton.tsx,
// lib/shareCard.ts), in a real browser.
//
//   node scripts/check-share-card.mjs <base url> [--out=dir] [--only=name,name]
//   e.g. node scripts/check-share-card.mjs http://127.0.0.1:8838 --out=/tmp/share-card
//
// Needs Playwright and Chrome (PLAYWRIGHT=/path/to/playwright/index.mjs if it is
// not installed in the project). Two pages at a time.
// Pages: the homes in fr, en, ar, ja, hi, zh, ko and th, the percentage wheel
// (with quantities), the name wheel, a tool page (SEOPageIsland), the roulette
// with three winners, long names, the elimination run, a giveaway page.
// Each case spins the wheel (reduced motion: a short spin), presses "Image" on
// the winner's ticket (the home and the elimination pages: "Share", and on a
// computer "Save the image" in its menu) and takes the picture where it goes:
// the download on a computer, the share sheet on a touch phone (navigator.share
// is replaced by a stand-in that keeps the file). Then:
//  1. the file is a PNG of 1080 x 1350, named <word>-YYYY-MM-DD.png, image/png;
//  2. the pixel just inside the flapper's tip, on the card, has the paint of
//     the winning slice (with the shade the face has near its rim), and that
//     paint is the one the ticket wears (its --win), and no other paint of
//     the wheel is closer;
//  3. the words drawn are the ticket's: banner, title, the name or the
//     numbered names (and backups, note, ranking), the facts of the stub, the
//     site; the name on the slice under the pointer is the winner's; each of
//     them left ink in its box on the picture (not an empty or a blank box);
//  4. right to left (Arabic): the facts run from the right;
//  5. a phone: the share sheet gets the file, the ticket's share text (with
//     the winner and the site) and the page's address;
//     a computer: the file is saved, the ticket says so, and "Copy image"
//     puts a 1080 x 1350 PNG on the clipboard (the home's ticket says it on its
//     one button, and has no second offer);
//  6. nothing is sent: no request other than a GET while the picture is made
//     (the count of the spins, which leaves with each spin and holds a number
//     alone, may still be on its way);
//  7. the elimination run: a name that leaves gets no image (a quiet ticket),
//     the last ticket does, its wheel holds the winner alone, its card the ranking;
//  8. a giveaway page (another agent's): its ticket has no "Image".
// The yes or no wheel (fr, en, de; a question, and a best of three), whose
// answer card has "Image" (lib/yesNoCard.ts): the PNG of 1080 x 1350, its
// name; every word drawn (the game, the question, "The wheel says", the
// answer, the score, the date and time, the site) is the page's and left ink;
// the answer's colour: the painted ticket wears the answer card's paint, the
// slice under the flapper is the answer's, its word is the answer; a phone's
// share sheet gets the file with the question and the answer, a computer
// saves it, says so and copies it; nothing is sent.
// The coin (fr, en, es; a flip with a call, and 100 flips at once; German
// 1 000), whose felt has "Image" under the result (lib/coinCard.ts): the PNG
// and its name; the game, the side's name (very large) or both counts, the
// call and its verdict, or the tag of the fair range and its sentence, the
// date and time, the site, each as the felt says it and with ink; the coin
// drawn on the side that is up; the tags in their colours (jade for a call
// won or a count inside the range, grey for a call missed, marigold outside
// the range); the banner in the felt's green; share or save, nothing sent.
// The PNGs are saved in --out (default /tmp/share-card) to be looked at.
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith('--')) || 'http://127.0.0.1:8838').replace(/\/$/, '');
const arg = (n, d) => { const a = args.find((x) => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : d; };
const outDir = arg('out', '/tmp/share-card');
const only = arg('only', '') ? arg('only', '').split(',') : null;
fs.mkdirSync(outDir, { recursive: true });

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT'); process.exit(2); }
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });

let failures = 0;
const log = [];
const ok = (name, cond, detail = '') => {
  log.push(`${cond ? 'ok  ' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!cond) failures++;
};

const LONG = ['Maximilian Alexander von Hohenzollern-Sigmaringen', 'Anna-Lena Müller-Lüdenscheidt aus Wanne-Eickel', 'Bartholomäus Friedrich Wilhelm zu Schaumburg-Lippe'];
const CASES = [
  { name: 'fr', route: '/tirage-au-sort', lang: 'fr', title: 'Tirage de Noël du club' },
  { name: 'en', route: '/', lang: 'en' },
  { name: 'ar', route: '/ar', lang: 'ar', phone: true, rtl: true },
  { name: 'ja', route: '/ja', lang: 'ja' },
  { name: 'hi', route: '/hi', lang: 'hi', phone: true },
  { name: 'zh', route: '/zh', lang: 'zh' },
  { name: 'ko', route: '/ko', lang: 'ko', phone: true },
  { name: 'th', route: '/th', lang: 'th' },
  { name: 'seo', route: '/wheel-of-names', lang: 'en' },
  { name: 'pondere', route: '/tirage-au-sort-pondere', lang: 'fr', stock: 3 },
  { name: 'noms', route: '/roue-des-noms', lang: 'fr' },
  { name: 'trois', route: '/tirage-au-sort', lang: 'fr', roulette: 3 },
  { name: 'long', route: '/zufallsgenerator', lang: 'de', list: LONG },
  { name: 'elim', route: '/tirage-au-sort-par-elimination', lang: 'fr', list: ['Inès', 'Lucas', 'Chloé'], elim: true },
  { name: 'giveaway', route: '/instagram-giveaway-picker', lang: 'en', none: true },
  // the yes or no wheel: a spin with a question, and a best of three (phone and computer in turn)
  { name: 'yn-fr', kind: 'yesno', route: '/roue-oui-ou-non', lang: 'fr', q: 'Est-ce que je lui écris ce soir ?' },
  { name: 'yn-fr-bo3', kind: 'yesno', route: '/roue-oui-ou-non', lang: 'fr', q: 'On commande des pizzas ?', bo3: true, phone: true },
  { name: 'yn-en', kind: 'yesno', route: '/yes-no-wheel', lang: 'en', q: 'Should I text them tonight?', phone: true },
  { name: 'yn-en-bo3', kind: 'yesno', route: '/yes-no-wheel', lang: 'en', bo3: true },
  { name: 'yn-de', kind: 'yesno', route: '/ja-oder-nein', lang: 'de', q: 'Soll ich ihr heute Abend schreiben?' },
  { name: 'yn-de-bo3', kind: 'yesno', route: '/ja-oder-nein', lang: 'de', q: 'Soll ich das Angebot annehmen?', bo3: true, phone: true },
  // the longest question the box takes (120 characters), and "maybe"
  { name: 'yn-es-long', kind: 'yesno', route: '/ruleta-si-o-no', lang: 'es', q: '¿Debería aceptar el trabajo en Valencia aunque tenga que dejar a mis amigos, mi familia y mi equipo de fútbol del barrio?', maybe: true },
];
CASES.push(
  // the coin: a flip with a call, and 100 flips at once (phone and computer in turn)
  { name: 'cf-fr-call', kind: 'coin', route: '/pile-ou-face', lang: 'fr', call: 0 },
  { name: 'cf-fr-100', kind: 'coin', route: '/pile-ou-face', lang: 'fr', many: 100, phone: true },
  { name: 'cf-en-call', kind: 'coin', route: '/coin-flip', lang: 'en', call: 1, phone: true },
  { name: 'cf-en-100', kind: 'coin', route: '/coin-flip', lang: 'en', many: 100 },
  { name: 'cf-es-call', kind: 'coin', route: '/cara-o-cruz', lang: 'es', call: 0 },
  { name: 'cf-es-100', kind: 'coin', route: '/cara-o-cruz', lang: 'es', many: 100, phone: true },
  { name: 'cf-de-1000', kind: 'coin', route: '/kopf-oder-zahl', lang: 'de', many: 1000 },
);
/** The game's name on the coin card's banner, and the paints of its tags (lib/coinCard.ts). */
const COIN_GAME = { fr: 'PILE OU FACE', en: 'HEADS OR TAILS', es: 'CARA O CRUZ', pt: 'CARA OU COROA', de: 'KOPF ODER ZAHL', it: 'TESTA O CROCE' };
const COIN_TAG = { won: '#178f66', lost: '#ececf1', fair: '#178f66', rare: '#f4b72f', banner: '#1d6b4b' };
/** The answer card's paint (styles/yesno.css) and the wheel's slice paint, per answer. */
const YN_CARD = { yes: '#14805b', no: '#cc3b27', maybe: '#f4b72f' };
const YN_SLICE = { yes: '#178f66', no: '#e0452f', maybe: '#f4b72f' };

// Before the page's own scripts: no consent banner; the card's layout kept; on a phone, a share sheet that keeps the file.
const INIT = ({ phone }) => {
  try { localStorage.setItem('cookie_consent', 'declined'); } catch { /* private */ }
  window.__cards = [];
  window.addEventListener('rwp:sharecard', (e) => window.__cards.push(e.detail));
  if (phone) {
    window.__shared = [];
    const b64 = (buf) => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
    navigator.canShare = (d) => !!d && (Array.isArray(d.files) ? d.files.every((f) => f instanceof File) : true);
    navigator.share = async (d) => {
      const f = d.files?.[0];
      window.__shared.push({ text: d.text, url: d.url, name: f?.name, type: f?.type, b64: f ? b64(await f.arrayBuffer()) : null });
    };
  }
};

const visibleClick = (p, sel) => p.locator(sel).filter({ visible: true }).first().click();

/** Reads the ticket shown: what the card must repeat. */
const readTicket = (p) => p.evaluate(() => {
  const t = document.querySelector('.win-ticket');
  const tx = (s) => t.querySelector(s)?.textContent.trim() ?? '';
  const names = [...t.querySelectorAll('.ticket-names li')].map((li) => li.textContent.trim());
  return {
    banner: tx('.win-banner').replace(/★/g, '').trim(),
    title: tx('.ticket-kicker'),
    names: names.length ? names : [tx('.ticket-name') || tx('.name-badge-name')],
    backups: [...t.querySelectorAll('.ticket-alts:not(.ticket-ranking) li')].map((li) => li.textContent.trim()),
    ranking: [...t.querySelectorAll('.ticket-ranking li')].map((li) => li.textContent.trim()),
    note: tx('.ticket-note'),
    facts: [...t.querySelectorAll('.ticket-facts dd')].map((d) => d.textContent.trim()),
    win: getComputedStyle(t.closest('[style*="--win"]') ?? t).getPropertyValue('--win').trim(),
    hasImage: !!t.querySelector('.ticket-links .ticket-img, .tkshare'),
    lean: t.classList.contains('is-lean'),
  };
});

/** Decodes the PNG in the page and reads pixels: the probe, and the ink in each text's box. */
const inspect = (p, b64, layout) => p.evaluate(async ({ b64, layout }) => {
  const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
  const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
  const c = new OffscreenCanvas(bmp.width, bmp.height);
  const x = c.getContext('2d');
  x.drawImage(bmp, 0, 0);
  const at = (X, Y) => Array.from(x.getImageData(Math.round(X), Math.round(Y), 1, 1).data.slice(0, 3));
  const rgbOf = (color) => { const k = new OffscreenCanvas(1, 1).getContext('2d'); k.fillStyle = color; k.fillRect(0, 0, 1, 1); return Array.from(k.getImageData(0, 0, 1, 1).data.slice(0, 3)); };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // the face darkens a little toward the rim (lib/shareCard.ts: the shade, 0 at 90 % of the face, 0.2 at its edge; none on the percentage wheel's flat dial)
  const { cx, cy, faceR } = layout.wheel;
  const r = Math.hypot(layout.probe.x - cx, layout.probe.y - cy);
  const a = layout.flat ? 0 : 0.2 * Math.min(1, Math.max(0, (r - 0.9 * faceR) / (0.1 * faceR)));
  const shaded = (rgb) => rgb.map((v, i) => v * (1 - a) + [20, 14, 6][i] * a);
  const probe = at(layout.probe.x, layout.probe.y);
  const expected = shaded(rgbOf(layout.winColor));
  const nearest = layout.paints.map((p) => ({ p, d: dist(probe, shaded(rgbOf(p))) })).sort((m, n) => m.d - n.d)[0];
  // ink: the share of the box's pixels near the text's colour
  const ink = layout.texts.filter((t) => t.role !== 'slice').map((t) => {
    const [x0, y0, x1, y1] = t.box.map(Math.round);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    const data = x.getImageData(x0, y0, w, h).data;
    const col = rgbOf(t.color);
    let n = 0;
    for (let i = 0; i < data.length; i += 4) if (dist([data[i], data[i + 1], data[i + 2]], col) < 70) n++;
    return { role: t.role, text: t.text, share: n / (w * h) };
  });
  return { width: bmp.width, height: bmp.height, probe, expected: expected.map(Math.round), d: dist(probe, expected), nearest: nearest.p, ink };
}, { b64, layout });

const strip = (s) => (s ?? '').replace(/\s+/g, '');

/** Decodes the PNG in the page and reads it: the colour at each point asked, and the ink in each text's box. */
const readPng = (p, b64, points, texts) => p.evaluate(async ({ b64, points, texts }) => {
  const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
  const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
  const c = new OffscreenCanvas(bmp.width, bmp.height);
  const x = c.getContext('2d');
  x.drawImage(bmp, 0, 0);
  const rgbOf = (color) => { const k = new OffscreenCanvas(1, 1).getContext('2d'); k.fillStyle = '#000'; k.fillStyle = color; k.fillRect(0, 0, 1, 1); return Array.from(k.getImageData(0, 0, 1, 1).data.slice(0, 3)); };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const at = points.map((pt) => { const got = Array.from(x.getImageData(Math.round(pt.x), Math.round(pt.y), 1, 1).data.slice(0, 3)); const want = rgbOf(pt.color); return { what: pt.what, got, want, d: dist(got, want) }; });
  const ink = texts.map((t) => {
    const [x0, y0, x1, y1] = t.box.map(Math.round);
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    const data = x.getImageData(x0, y0, w, h).data;
    const col = rgbOf(t.color);
    let n = 0;
    for (let i = 0; i < data.length; i += 4) if (dist([data[i], data[i + 1], data[i + 2]], col) < 70) n++;
    return { role: t.role, text: t.text, share: n / (w * h) };
  });
  return { width: bmp.width, height: bmp.height, at, ink };
}, { b64, points, texts });

/**
 * Presses "Image" (`sel`) and takes the picture where it goes: the share sheet
 * of a phone (the stand-in), or the download of a computer. Returns the PNG,
 * its name, what the share sheet got, and the card's layout.
 */
async function pressImage(p, c, sel) {
  const clickedAt = Date.now();
  let png, fileName, shared = null;
  if (c.phone) {
    await p.evaluate((s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length > 0).click(), sel);
    await p.waitForFunction(() => window.__shared.length > 0, null, { timeout: 15000 });
    shared = await p.evaluate(() => window.__shared.at(-1));
    png = Buffer.from(shared.b64, 'base64');
    fileName = shared.name;
    fs.writeFileSync(path.join(outDir, `${c.name}.png`), png);
  } else {
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.evaluate((s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length > 0).click(), sel)]);
    fileName = dl.suggestedFilename();
    const f = path.join(outDir, `${c.name}.png`);
    await dl.saveAs(f);
    png = fs.readFileSync(f);
  }
  await p.waitForFunction(() => window.__cards.length > 0, null, { timeout: 5000 });
  const madeAt = Date.now();
  const card = await p.evaluate(() => window.__cards.at(-1));
  return { png, fileName, shared, card, clickedAt, madeAt };
}

/**
 * The checks every picture passes: the file, the share sheet or the saved file
 * and its copy, nothing sent. `offerSel`: the line that says the picture is
 * saved (its .ticket-img-said) and offers "Copy image" (its button); or, on the
 * coin's felt, { said, copy }: the button that turned to a check (its title
 * says it), and "Copy image" beside it.
 */
async function commonChecks(p, c, tag, got, requests, offerSel) {
  const sel = typeof offerSel === 'string' ? { said: `${offerSel} .ticket-img-said`, copy: `${offerSel} button` } : offerSel;
  const { png, fileName, shared, clickedAt, madeAt } = got;
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  ok(`${tag} a PNG of 1080 x 1350`, png.subarray(1, 4).toString() === 'PNG' && w === 1080 && h === 1350, `${w} x ${h}, ${Math.round(png.length / 1024)} KB`);
  ok(`${tag} named <word>-YYYY-MM-DD.png`, /^[a-z-]+-\d{4}-\d{2}-\d{2}\.png$/.test(fileName ?? ''), fileName);
  if (c.phone) {
    ok(`${tag} the share sheet gets the PNG`, shared.type === 'image/png', shared.type);
    ok(`${tag} and the page's address`, shared.url === (await p.evaluate(() => location.href)), shared.url);
    ok(`${tag} nothing saved instead`, !(await p.evaluate((s) => !!document.querySelector(s.said), sel)));
  } else {
    const offer = await p.evaluate((s) => { const said = document.querySelector(s.said); return { said: (said?.getAttribute('title') || said?.textContent || '').trim(), copy: !!document.querySelector(s.copy) }; }, sel);
    ok(`${tag} it says the image is saved, and offers "Copy image"`, !!offer.said && offer.copy, offer.said);
    if (offer.copy) {
      await p.evaluate((s) => document.querySelector(s.copy).click(), sel);
      await p.waitForTimeout(500);
      const clip = await p.evaluate(async () => {
        try {
          const items = await navigator.clipboard.read();
          const it = items.find((i) => i.types.includes('image/png'));
          if (!it) return { types: items.map((i) => i.types.join('+')).join(',') };
          const bmp = await createImageBitmap(await it.getType('image/png'));
          return { w: bmp.width, h: bmp.height };
        } catch (e) { return { error: String(e) }; }
      });
      ok(`${tag} "Copy image" puts the 1080 x 1350 PNG on the clipboard`, clip.w === 1080 && clip.h === 1350, JSON.stringify(clip));
    }
  }
  const sent = requests.filter((r) => r.t >= clickedAt && r.t <= madeAt + 300 && (r.method !== 'GET' || r.body > 0) && !/\/rpc\/increment/.test(r.url));
  ok(`${tag} nothing is sent while the picture is made`, sent.length === 0, sent.map((r) => `${r.method} ${r.url.slice(0, 60)}`).join('; ') || `${requests.filter((r) => r.t >= clickedAt && r.t <= madeAt).length} GET`);
}

/** The coin: a flip (called or not) or many at once, then "Image" under the result on the felt. */
async function runCoin(c, p, tag, requests) {
  await p.waitForSelector('.cf-coin-btn', { state: 'attached', timeout: 15000 });
  await p.waitForTimeout(700);
  const vis = (sel) => p.evaluate((s) => [...document.querySelectorAll(s)].find((e) => e.getClientRects().length > 0).click(), sel);
  if (c.call !== undefined) await vis(`.cf-seg .seg-item:nth-child(${c.call + 1})`);
  if (c.many) await vis(`.cf-many-btn[data-count="${c.many}"]`);
  else await vis('.btn-launch');
  await p.waitForSelector('.cf-img-btn', { timeout: 20000 });
  await p.waitForTimeout(500);
  const felt = await p.evaluate(() => {
    const word = document.querySelector('.cf-result-word');
    const verdict = document.querySelector('.cf-verdict');
    const up = [...document.querySelectorAll('.cf-key-item')].findIndex((e) => e.classList.contains('is-up'));
    return {
      many: word.classList.contains('is-many'),
      word: (word.querySelector('span[aria-hidden]')?.textContent ?? word.textContent).trim(),
      verdict: verdict?.textContent.trim() ?? '', verdictClass: verdict?.className ?? '',
      up: up === 0 ? 'heads' : up === 1 ? 'tails' : '',
      call: document.querySelector('.cf-seg .seg-item.is-active')?.textContent.trim() ?? '',
      button: document.querySelector('.cf-img-btn')?.textContent.trim() ?? '',
    };
  });
  ok(`${tag} "Image" is under the result on the felt`, !!felt.button, felt.button);
  const got = await pressImage(p, c, '.cf-img-btn');
  const { layout } = got.card;
  const T = (role) => layout.texts.filter((t) => t.role === role).map((t) => t.text);
  await commonChecks(p, c, tag, got, requests, { said: '.cf-img-btn[data-status="saved"]', copy: '.cf-img .cf-img-btn:nth-of-type(2)' });
  ok(`${tag} a coin card`, layout.kind === 'coin');
  ok(`${tag} the game on the banner`, T('banner')[0] === COIN_GAME[c.lang], T('banner')[0]);
  ok(`${tag} the coin shows the side that is up`, layout.coin.side === felt.up && layout.coin.r > 150, `${layout.coin.side} / ${felt.up}, radius ${Math.round(layout.coin.r)}`);
  const points = [{ what: 'banner', ...layout.swatches.find((w) => w.what === 'banner') }];
  if (felt.many) {
    const fair = /is-fair/.test(felt.verdictClass);
    ok(`${tag} both counts, as the felt says them`, strip(T('counts')[0]) === strip(felt.word.replace(/\u00a0/g, ' ')) && (layout.texts.find((t) => t.role === 'counts')?.size ?? 0) >= 60, `${T('counts')[0]} (${Math.round(layout.texts.find((t) => t.role === 'counts')?.size ?? 0)} px)`);
    ok(`${tag} the fair range's tag, as the felt says it`, strip(T('tag')[0]) === strip(felt.verdict), T('tag')[0]);
    ok(`${tag} the range in a sentence`, T('band').length >= 1 && /95/.test(T('band').join(' ')), T('band').join(' / '));
    const sw = layout.swatches.find((w) => w.what === 'tag');
    ok(`${tag} the tag in its colour (${fair ? 'inside: jade' : 'outside: marigold'})`, sw?.color === (fair ? COIN_TAG.fair : COIN_TAG.rare), sw?.color);
    points.push({ what: 'tag', ...sw });
    ok(`${tag} no side's name alone, no call`, T('word').length === 0 && T('call').length === 0);
  } else {
    ok(`${tag} the side's name, very large`, T('word')[0] === felt.word && (layout.texts.find((t) => t.role === 'word')?.size ?? 0) >= 120, `${T('word')[0]} (${Math.round(layout.texts.find((t) => t.role === 'word')?.size ?? 0)} px)`);
    const won = /is-won/.test(felt.verdictClass);
    ok(`${tag} the call and its verdict, as the felt says them`, T('call')[0] === felt.call && T('verdict')[0] === felt.verdict && T('call-label').length === 1, `${T('call-label')[0]} ${T('call')[0]} · ${T('verdict')[0]}`);
    const sw = layout.swatches.find((w) => w.what === 'verdict');
    ok(`${tag} the verdict in its colour (${won ? 'won: jade' : 'missed: grey'})`, sw?.color === (won ? COIN_TAG.won : COIN_TAG.lost), sw?.color);
    points.push({ what: 'verdict', ...sw });
  }
  ok(`${tag} the date and the time on the stub`, T('fact').length === 2 && T('fact-label').length === 2, T('fact').join(' · '));
  ok(`${tag} the site`, T('site')[0] === 'realwheelpicker.com');
  const px = await readPng(p, got.png.toString('base64'), points, layout.texts);
  ok(`${tag} decoded in the page: 1080 x 1350`, px.width === 1080 && px.height === 1350);
  for (const a of px.at) ok(`${tag} the ${a.what} wears its paint`, a.d < 12, `rgb(${a.got}) vs rgb(${a.want}), distance ${a.d.toFixed(1)}`);
  const thin = px.ink.filter((k) => k.share < 0.05);
  ok(`${tag} every word left ink on the picture`, thin.length === 0, thin.length ? thin.map((k) => `${k.role} "${k.text}" ${(k.share * 100).toFixed(1)} %`).join('; ') : `${px.ink.length} texts, least ${(Math.min(...px.ink.map((k) => k.share)) * 100).toFixed(0)} %`);
  if (c.phone) ok(`${tag} with the result in words`, strip(got.shared.text).toLowerCase().includes(strip(felt.word.replace(/\u00a0/g, ' ')).slice(0, 4).toLowerCase()), got.shared.text.replace(/\n/g, ' / '));
  ok(`${tag} the result stays on the felt`, await p.evaluate(() => !!document.querySelector('.cf-result-word')));
}

/** The yes or no wheel: a spin (or a best of three), then "Image" on the answer card. */
async function runYesNo(c, p, tag, requests) {
  await p.waitForSelector('.ynw .btn-launch', { state: 'attached', timeout: 15000 });
  await p.waitForTimeout(700);
  if (c.maybe) { await p.evaluate(() => document.querySelector('.ynw-opt .switch').click()); await p.waitForTimeout(200); }
  if (c.bo3) {
    if (await p.evaluate(() => document.querySelector('.ynw-more')?.getAttribute('aria-expanded') !== 'true')) await p.evaluate(() => document.querySelector('.ynw-more').click());
    await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('#yn-more .switch').click());
    await p.waitForTimeout(200);
  }
  if (c.q) await p.fill('#yn-question', c.q);
  await p.evaluate(() => [...document.querySelectorAll('.btn-launch')].find((b) => b.getClientRects().length > 0).click());
  await p.waitForSelector('.ynw-card', { timeout: 30000 });
  await p.waitForTimeout(600);
  const page = await p.evaluate(() => {
    const card = document.querySelector('.ynw-card');
    return {
      answer: card.dataset.answer, word: card.querySelector('.ynw-word').textContent.trim(),
      question: card.querySelector('.ynw-card-q')?.textContent ?? '', score: card.querySelector('.ynw-card-score')?.textContent ?? '',
      button: card.querySelector('.ynw-img')?.textContent.trim() ?? '',
    };
  });
  ok(`${tag} "Image" is on the answer card`, !!page.button, page.button);
  const got = await pressImage(p, c, '.ynw-card .ynw-img');
  const { layout } = got.card;
  const T = (role) => layout.texts.filter((t) => t.role === role).map((t) => t.text);
  await commonChecks(p, c, tag, got, requests, '.ynw-card .ticket-img-offer');
  ok(`${tag} a verdict card`, layout.kind === 'verdict');
  ok(`${tag} the game on the banner`, T('banner').length === 1 && T('banner')[0] === T('banner')[0].toLocaleUpperCase(c.lang), T('banner')[0]);
  ok(`${tag} the question, as asked`, strip(T('question').join(' ').replace(/…$/, '')) === strip(page.question) || (page.question.length > 80 && strip(page.question).startsWith(strip(T('question').join(' ').replace(/…$/, '')))), T('question').join(' / ') || '(none)');
  ok(`${tag} "The wheel says"`, T('kicker').length === 1, T('kicker')[0]);
  ok(`${tag} the answer, very large`, T('word')[0] === page.word && (layout.texts.find((t) => t.role === 'word')?.size ?? 0) >= 120, `${T('word')[0]} (${Math.round(layout.texts.find((t) => t.role === 'word')?.size ?? 0)} px)`);
  if (c.bo3) ok(`${tag} the score of the best of three`, strip(T('score')[0]) === strip(page.score.replace(/\u00a0/g, ' ')), `${T('score')[0]} / ${page.score}`);
  else ok(`${tag} no score for a single spin`, T('score').length === 0);
  ok(`${tag} the date and the time on the stub`, T('fact').length === 2 && T('fact-label').length === 2, T('fact').join(' · '));
  ok(`${tag} the site`, T('site')[0] === 'realwheelpicker.com');
  ok(`${tag} the word under the flapper is the answer`, T('slice')[0] === page.word, T('slice')[0]);
  // the answer's colour: the painted ticket, the slice under the flapper
  const rim = layout.wheel ? Math.hypot(layout.probe.x - layout.wheel.cx, layout.probe.y - layout.wheel.cy) : 0;
  const shade = layout.wheel ? 0.2 * Math.min(1, Math.max(0, (rim - 0.9 * layout.wheel.faceR) / (0.1 * layout.wheel.faceR))) : 0;
  const px = await readPng(p, got.png.toString('base64'), [
    { what: 'body', x: layout.body.x, y: layout.body.y, color: YN_CARD[page.answer] },
    { what: 'probe', x: layout.probe.x, y: layout.probe.y, color: YN_SLICE[page.answer] },
  ], layout.texts.filter((t) => t.role !== 'slice'));
  ok(`${tag} decoded in the page: 1080 x 1350`, px.width === 1080 && px.height === 1350);
  ok(`${tag} the ticket wears the answer card's paint`, layout.body.color === YN_CARD[page.answer] && px.at[0].d < 12, `rgb(${px.at[0].got}) vs ${YN_CARD[page.answer]}, distance ${px.at[0].d.toFixed(1)}`);
  const probeWant = px.at[1].want.map((v, i) => v * (1 - shade) + [20, 14, 6][i] * shade);
  const probeD = Math.hypot(...px.at[1].got.map((v, i) => v - probeWant[i]));
  ok(`${tag} the slice under the flapper wears the answer's paint`, layout.winColor === YN_SLICE[page.answer] && probeD < 20, `rgb(${px.at[1].got}) vs ${YN_SLICE[page.answer]}, distance ${probeD.toFixed(1)}`);
  const thin = px.ink.filter((k) => k.share < 0.05);
  ok(`${tag} every word left ink on the picture`, thin.length === 0, thin.length ? thin.map((k) => `${k.role} "${k.text}" ${(k.share * 100).toFixed(1)} %`).join('; ') : `${px.ink.length} texts, least ${(Math.min(...px.ink.map((k) => k.share)) * 100).toFixed(0)} %`);
  if (c.phone) ok(`${tag} with the question and the answer`, got.shared.text.includes(page.word) && (!page.question || got.shared.text.includes(page.question)), got.shared.text.replace(/\n/g, ' / '));
  ok(`${tag} the answer card stays open`, await p.evaluate(() => !!document.querySelector('.ynw-card')));
}

async function runCase(c) {
  const ctx = await browser.newContext(c.phone
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, reducedMotion: 'reduce' }
    : { viewport: { width: 1470, height: 830 }, acceptDownloads: true, reducedMotion: 'reduce' });
  if (!c.phone) await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  await ctx.addInitScript(INIT, { phone: !!c.phone });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  const requests = [];
  p.on('request', (r) => requests.push({ t: Date.now(), method: r.method(), url: r.url(), body: (r.postData() ?? '').length }));
  const tag = `[${c.name}${c.phone ? ', phone' : ''}]`;
  try {
    await p.goto(`${base}${c.route}?idle=1`, { waitUntil: 'load' });
    if (c.kind === 'yesno' || c.kind === 'coin') {
      await (c.kind === 'coin' ? runCoin : runYesNo)(c, p, tag, requests);
      ok(`${tag} no script error`, errors.length === 0, errors.join(' | '));
      return;
    }
    await p.waitForSelector('.btn-spin-center', { timeout: 15000 });
    await p.waitForTimeout(900);

    // ── the draw asked for ──
    if (c.list) {
      await p.click('.pn-field');
      await p.keyboard.press('Control+A');
      await p.keyboard.press('Delete');
      await p.keyboard.type(c.list.join('\n'));
      await p.waitForTimeout(300);
    }
    if (c.title) {
      await p.click('.st-title');
      await p.keyboard.type(c.title);
      await p.keyboard.press('Enter');
      await p.waitForTimeout(200);
    }
    if (c.roulette) {
      await p.click('#home-tab-options');
      await p.waitForTimeout(300);
      await p.click('[aria-labelledby="home-anim-label"] [role="radio"]:nth-child(2)');
      for (let k = 1; k < c.roulette; k++) { await p.click('[aria-labelledby="home-winners-label"] button:last-child'); await p.waitForTimeout(80); }
      await p.waitForTimeout(250);
    }
    if (c.stock) {
      if (!(await p.evaluate(() => !!document.querySelector('.wp-more-body')))) await visibleClick(p, '.wp-more');
      if (!(await p.evaluate(() => document.querySelector('.wp-stock-opt input').checked))) await visibleClick(p, '.wp-stock-opt input');
      await p.waitForTimeout(250);
      const ids = await p.evaluate(() => [...document.querySelectorAll('.wp-row .wp-qty')].map((i) => i.dataset.qty));
      for (const id of ids) await p.fill(`.wp-qty[data-qty="${id}"]`, String(c.stock));
      await p.evaluate(() => document.activeElement?.blur());
      await p.waitForTimeout(250);
    }

    // ── spin ──
    await visibleClick(p, '.btn-spin-center');
    await p.waitForSelector('.win-ticket :is(.ticket-links, .ticket-foot)', { timeout: 20000 });
    await p.waitForTimeout(400);
    let ticket = await readTicket(p);

    if (c.none) {
      ok(`${tag} a giveaway page: no "Image" on its ticket`, !ticket.hasImage);
      return;
    }
    if (c.elim) {
      // the names that leave get a quiet ticket, without a picture; the last ticket has one
      ok(`${tag} a name that leaves: no "Image" on its quiet ticket`, !ticket.hasImage && (await p.evaluate(() => !!document.querySelector('.win-ticket.is-quiet'))));
      for (let k = 0; k < 4 && !(await p.evaluate(() => !!document.querySelector('.win-ticket .ticket-ranking'))); k++) {
        if (await p.evaluate(() => !!document.querySelector('.win-ticket.is-quiet'))) await visibleClick(p, '.win-again').catch(() => {});
        await p.waitForTimeout(2600);
      }
      await p.waitForSelector('.win-ticket .ticket-ranking', { timeout: 20000 });
      await p.waitForTimeout(400);
      ticket = await readTicket(p);
      ok(`${tag} the last ticket offers the image`, ticket.hasImage);
    }

    // ── press Image ──
    const clickedAt = Date.now();
    let png;
    let fileName;
    let shared = null;
    if (c.phone) {
      await visibleClick(p, '.ticket-links .ticket-img, .tkshare-btn');
      await p.waitForFunction(() => window.__shared.length > 0, null, { timeout: 15000 });
      shared = await p.evaluate(() => window.__shared[0]);
      png = Buffer.from(shared.b64, 'base64');
      fileName = shared.name;
      ok(`${tag} the share sheet gets the PNG`, shared.type === 'image/png', shared.type);
      ok(`${tag} with the ticket's share text`, !!shared.text && shared.text.includes(ticket.names[0]) && shared.text.includes('realwheelpicker.com'), (shared.text ?? '').split('\n')[0]);
      ok(`${tag} and the page's address`, shared.url === (await p.evaluate(() => location.href)), shared.url);
      ok(`${tag} nothing saved instead`, !(await p.evaluate(() => !!document.querySelector('.ticket-img-offer'))));
    } else {
      if (ticket.lean) { await visibleClick(p, '.tkshare-btn'); await p.waitForTimeout(250); }
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), visibleClick(p, ticket.lean ? '.tkshare-menu [data-act="image"]' : '.ticket-links .ticket-img')]);
      fileName = dl.suggestedFilename();
      const f = path.join(outDir, `${c.name}.png`);
      await dl.saveAs(f);
      png = fs.readFileSync(f);
    }
    await p.waitForFunction(() => window.__cards.length > 0, null, { timeout: 5000 });
    const madeAt = Date.now();
    const card = await p.evaluate(() => window.__cards.at(-1));
    if (c.phone) fs.writeFileSync(path.join(outDir, `${c.name}.png`), png);

    // 1. the file
    const w = png.readUInt32BE(16);
    const h = png.readUInt32BE(20);
    ok(`${tag} a PNG of 1080 x 1350`, png.subarray(1, 4).toString() === 'PNG' && w === 1080 && h === 1350, `${w} x ${h}, ${Math.round(png.length / 1024)} KB`);
    ok(`${tag} named <word>-YYYY-MM-DD.png`, /^[a-z-]+-\d{4}-\d{2}-\d{2}\.png$/.test(fileName ?? ''), fileName);

    // 2. the pointer on the winner
    const px = await inspect(p, png.toString('base64'), card.layout);
    ok(`${tag} decoded in the page: 1080 x 1350`, px.width === 1080 && px.height === 1350);
    const winRgb = await p.evaluate(([a, b]) => { const k = new OffscreenCanvas(1, 1).getContext('2d'); const v = (c) => { k.clearRect(0, 0, 1, 1); k.fillStyle = '#000'; k.fillStyle = c; k.fillRect(0, 0, 1, 1); return [...k.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(','); }; return [v(a), v(b)]; }, [card.layout.winColor, ticket.win || '#e0452f']);
    ok(`${tag} the card's winning slice wears the ticket's colour`, winRgb[0] === winRgb[1], `${card.layout.winColor} / ${ticket.win}`);
    ok(`${tag} the pixel at the flapper's tip has the winner's paint`, px.d < 20 && px.nearest === card.layout.winColor, `at ${Math.round(card.layout.probe.x)},${Math.round(card.layout.probe.y)}: rgb(${px.probe}) vs rgb(${px.expected}), distance ${px.d.toFixed(1)}`);

    // 3. the words
    const T = (role) => card.layout.texts.filter((t) => t.role === role).map((t) => t.text);
    // (in capitals, as on the ticket; as it is written on the percentage wheel's plain one)
    ok(`${tag} banner`, T('banner')[0] === (card.layout.flat ? ticket.banner : ticket.banner.toLocaleUpperCase(c.lang)), `${T('banner')[0]} / ${ticket.banner}`);
    ok(`${tag} title`, strip(T('title').join('')) === strip(ticket.title), T('title').join(' ') || '(none)');
    if (ticket.names.length === 1 && !ticket.backups.length) {
      ok(`${tag} the winner's name, very large`, strip(T('name').join('')) === strip(ticket.names[0]) && Math.min(...card.layout.texts.filter((t) => t.role === 'name').map((t) => t.size)) >= 52, `${T('name').join(' / ')} (${Math.round(card.layout.texts.find((t) => t.role === 'name')?.size)} px)`);
    } else {
      ok(`${tag} the winners, numbered`, JSON.stringify(T('winner')) === JSON.stringify([...ticket.names, ...ticket.backups]) && T('winner-num')[0] === '1.', T('winner').join(', '));
      if (ticket.backups.length) ok(`${tag} the backups' label`, T('winner-label').length === 1);
    }
    if (ticket.note) ok(`${tag} the note`, strip(T('note').join('')) === strip(ticket.note), T('note').join(' / '));
    if (ticket.ranking.length) ok(`${tag} the ranking`, JSON.stringify(T('ranking')) === JSON.stringify(ticket.ranking), T('ranking').join(', '));
    ok(`${tag} the facts of the stub`, JSON.stringify(T('fact')) === JSON.stringify(ticket.facts), T('fact').join(' · '));
    ok(`${tag} the site`, T('site')[0] === 'realwheelpicker.com');
    const slice = card.layout.texts.find((t) => t.role === 'slice')?.text ?? '';
    ok(`${tag} the name under the pointer is the winner's`, !!slice && ticket.names[0].startsWith(slice.replace(/…$/, '')), slice);
    const thin = px.ink.filter((k) => k.share < 0.05);
    ok(`${tag} every word left ink on the picture`, thin.length === 0, thin.length ? thin.map((k) => `${k.role} "${k.text}" ${(k.share * 100).toFixed(1)} %`).join('; ') : `${px.ink.length} texts, least ${(Math.min(...px.ink.map((k) => k.share)) * 100).toFixed(0)} %`);

    // 4. right to left
    if (c.rtl) {
      const labels = card.layout.texts.filter((t) => t.role === 'fact-label');
      ok(`${tag} right to left: the facts start on the right`, labels.length > 1 && labels[0].x > labels[labels.length - 1].x, labels.map((t) => Math.round(t.x)).join(' > '));
    }

    // 5. a computer: saved, said, and "Copy image"
    if (!c.phone && ticket.lean) {
      const said = await p.evaluate(() => document.querySelector('.tkshare-btn[data-said="ok"]')?.textContent.trim() ?? '');
      ok(`${tag} the ticket's one button says the image is saved`, !!said, said);
    } else if (!c.phone) {
      const offer = await p.evaluate(() => ({ said: document.querySelector('.ticket-img-offer .ticket-img-said')?.textContent.trim() ?? '', copy: !!document.querySelector('.ticket-img-offer button') }));
      ok(`${tag} the ticket says the image is saved, and offers "Copy image"`, !!offer.said && offer.copy, offer.said);
      if (offer.copy) {
        await visibleClick(p, '.ticket-img-offer button');
        await p.waitForTimeout(500);
        const clip = await p.evaluate(async () => {
          try {
            const items = await navigator.clipboard.read();
            const it = items.find((i) => i.types.includes('image/png'));
            if (!it) return { types: items.map((i) => i.types.join('+')).join(',') };
            const bmp = await createImageBitmap(await it.getType('image/png'));
            return { w: bmp.width, h: bmp.height };
          } catch (e) { return { error: String(e) }; }
        });
        ok(`${tag} "Copy image" puts the 1080 x 1350 PNG on the clipboard`, clip.w === 1080 && clip.h === 1350, JSON.stringify(clip));
      }
    }

    // 6. nothing sent
    const sent = requests.filter((r) => r.t >= clickedAt && r.t <= madeAt + 300 && (r.method !== 'GET' || r.body > 0) && !/\/rpc\/increment/.test(r.url));
    ok(`${tag} nothing is sent while the picture is made`, sent.length === 0, sent.map((r) => `${r.method} ${r.url.slice(0, 60)}`).join('; ') || `${requests.filter((r) => r.t >= clickedAt && r.t <= madeAt).length} GET`);

    // 7. elimination: the wheel holds the winner alone
    if (c.elim) ok(`${tag} the last card's wheel holds the winner alone`, card.layout.paints.length === 1 && slice === ticket.names[0], `${card.layout.paints.length} paint, "${slice}"`);
    ok(`${tag} no script error`, errors.length === 0, errors.join(' | '));
  } catch (e) {
    ok(`${tag} ran to the end`, false, String(e).split('\n')[0].slice(0, 200));
  } finally {
    await ctx.close();
  }
}

const queue = CASES.filter((c) => !only || only.includes(c.name));
await Promise.all([0, 1].map(async () => { while (queue.length) await runCase(queue.shift()); }));
await browser.close();
console.log(log.join('\n'));
console.log(`\n${failures ? `${failures} FAILED` : 'all passed'} — PNGs in ${outDir}`);
process.exit(failures ? 1 : 0);
