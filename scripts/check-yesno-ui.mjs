// Proof of the yes or no wheel in a real browser: a full round, the way a
// visitor plays it, in French and in English (the six pages share one island).
//
//   node scripts/check-yesno-ui.mjs <base url> [langs, e.g. fr,en]
//
// Needs Playwright and Chrome (PLAYWRIGHT=/path/to/playwright/index.mjs).
// What it checks, on a phone (390x844) and on a computer (1440x900):
//  1. the first screen: one h1, the title and the description within 60 and
//     155 characters, the question box empty and optional, one filled button;
//  2. one tap on the wheel spins; the answer comes without a reload, in very
//     large type (a quarter of the screen's width and more for YES / NO);
//  3. Space spins again at once; Enter in the question box asks the question,
//     and the card shows it;
//  4. the gut check: three choices, then ONE line, word for word the modest
//     line of i18n/yesNoWords.ts; "Change" brings the choices back;
//  5. the tally counts every answer; Reset empties it at once and Undo gives
//     it back;
//  6. the wheel stops on the slice it was told: every slice of both wheels
//     (8 and 9) is forced in turn, and the card says the word painted on it;
//  7. nothing leaves the device: no request carries the question;
//  9. the verdict card: "Image" on the answer card makes the answer as a
//     picture of 1080 x 1350 (lib/yesNoCard.ts), with the question that was
//     asked, the answer and the site's name; a phone sends it to the share
//     sheet (a stand-in here), a computer saves it and says so; the answer
//     card stays open; the panel offers the same picture among its tiles;
//     (the picture itself is proven in scripts/check-share-card.mjs)
//  8. under the tool: four to six questions in an accordion, the same ones
//     given to search engines (FAQ structured data), and every link of the
//     text leads to a page of the site (the decision wheel among them).
// With --light, only 1 and 8 (for the four other languages).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [base = 'http://127.0.0.1:8816', langsArg = 'fr,en'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const light = process.argv.includes('--light');
const DECISION = { en: '/decision-wheel', fr: '/roue-de-decision', es: '/ruleta-de-decisiones', pt: '/roleta-de-decisoes', de: '/entscheidungsrad', it: '/ruota-delle-decisioni' };
const routes = new Set((await (await fetch(base + '/__list')).json()).routes);
const here = path.dirname(fileURLToPath(import.meta.url));
const ROUTES = { en: '/yes-no-wheel', fr: '/roue-oui-ou-non', es: '/ruleta-si-o-no', pt: '/roleta-sim-ou-nao', de: '/ja-oder-nein', it: '/ruota-si-o-no' };
const QUESTION = { en: 'Should I text them tonight?', fr: 'Est-ce que je lui écris ce soir ?', es: '¿Le escribo esta noche?', pt: 'Mando mensagem hoje à noite?', de: 'Soll ich ihr heute Abend schreiben?', it: 'Le scrivo stasera?' };

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);

// The page's own words and slices, read from the source (types stripped).
async function load(file) {
  const src = path.join(here, '..', file);
  try { return await import(pathToFileURL(src).href); } catch {
    for (const c of ['esbuild', '/opt/npm-tools/node_modules/esbuild/lib/main.js']) {
      try {
        const esbuild = await import(c);
        const out = (esbuild.transformSync ?? esbuild.default.transformSync)(fs.readFileSync(src, 'utf8'), { loader: 'ts', format: 'esm' }).code;
        const tmp = path.join(fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'ynui-')), path.basename(file).replace(/\.ts$/, '.mjs'));
        fs.writeFileSync(tmp, out);
        return await import(pathToFileURL(tmp).href);
      } catch { /* next */ }
    }
    throw new Error('Cannot load ' + file);
  }
}
const { SLICES } = await load('src/lib/yesNoDraw.ts');
const { yesNoWords } = await load('src/i18n/yesNoWords.ts');
const { imageWords } = await load('src/i18n/imageWords.ts');

let failed = 0;
const ok = (cond, label, detail = '') => { console.log(`${cond ? 'ok  ' : 'FAIL'}  ${label}${detail ? `  — ${detail}` : ''}`); if (!cond) failed++; };
const browser = await chromium.launch({ executablePath: exe });

async function open(lang, w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500, reducedMotion: 'reduce', acceptDownloads: true });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('cookie_consent', 'declined'); } catch { /* */ }
    window.__sameDocument = true;
    // (every text drawn on a canvas, to see what the verdict card prints)
    window.__drawn = [];
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) { window.__drawn.push(String(text)); return fillText.call(this, text, ...rest); };
    // (the verdict card: what it drew; on a phone, a share sheet that keeps the file)
    window.__cards = [];
    window.addEventListener('rwp:sharecard', (e) => window.__cards.push(e.detail));
    if (matchMedia('(pointer: coarse)').matches) {
      window.__shared = [];
      navigator.canShare = (d) => !!d && (Array.isArray(d.files) ? d.files.every((f) => f instanceof File) : true);
      navigator.share = async (d) => { const f = d.files?.[0]; window.__shared.push({ text: d.text, url: d.url, name: f?.name, type: f?.type, size: f?.size, head: f ? [...new Uint8Array(await f.slice(0, 24).arrayBuffer())] : [] }); };
    }
    // (to force a slice in step 6 only: the page's generator is left alone until then)
    const real = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (a) => { if (typeof window.__ynSlice === 'number' && a instanceof Uint32Array && a.length === 1) { a[0] = window.__ynSlice; return a; } return real(a); };
  });
  const p = await ctx.newPage();
  const sent = [];
  p.on('pageerror', (e) => ok(false, 'no script error', String(e).slice(0, 200)));
  p.on('request', (r) => sent.push(r.url() + ' ' + (r.postData() ?? '')));
  await p.goto(base + ROUTES[lang] + '?idle=1', { waitUntil: 'load' });
  await p.waitForSelector('.ynw .btn-launch', { state: 'attached', timeout: 15000 });
  await p.waitForTimeout(900);
  return { ctx, p, sent };
}
// (a click that does not wait for a page that keeps moving by a hundredth of a pixel)
const click = (p, sel) => p.evaluate((s) => { const el = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length > 0); if (!el) throw new Error('nothing visible for ' + s); el.click(); }, sel);
const card = (p) => p.evaluate(() => {
  const c = document.querySelector('.ynw-card');
  if (!c) return null;
  const word = c.querySelector('.ynw-word');
  return {
    answer: c.dataset.answer, word: word.textContent, px: parseFloat(getComputedStyle(word).fontSize),
    question: c.querySelector('.ynw-card-q')?.textContent ?? '',
    chips: [...c.querySelectorAll('.ynw-feel-chips button')].map((b) => b.textContent),
    line: c.querySelector('.ynw-feel-line')?.firstChild?.textContent ?? null,
    focus: document.activeElement?.className ?? '',
    filled: [...document.querySelectorAll('.btn-launch, .win-again')].filter((b) => b.getClientRects().length > 0 && getComputedStyle(b).visibility !== 'hidden').length,
  };
});
const answered = async (p) => { await p.waitForSelector('.ynw-card', { timeout: 15000 }); await p.waitForTimeout(700); return card(p); };
const tally = (p) => p.evaluate(() => [...document.querySelectorAll('.ynw-counts b')].reduce((n, b) => n + Number(b.textContent), 0));

for (const lang of langsArg.split(',')) {
  const w = yesNoWords(lang);
  for (const [vw, vh, device] of [[390, 844, 'phone'], [1440, 900, 'computer']]) {
    console.log(`\n${lang} · ${device} (${vw}x${vh}) · ${base}${ROUTES[lang]}`);
    const { ctx, p, sent } = await open(lang, vw, vh);

    // 1. the first screen
    const first = await p.evaluate(() => ({
      h1: document.querySelectorAll('h1').length, title: document.title, desc: document.querySelector('meta[name="description"]')?.content ?? '',
      value: document.querySelector('#yn-question').value, required: document.querySelector('#yn-question').required,
      filled: [...document.querySelectorAll('.btn-launch, .win-again')].filter((b) => b.getClientRects().length > 0).length,
      launchInView: [...document.querySelectorAll('.btn-launch')].some((b) => { const r = b.getBoundingClientRect(); return r.height > 0 && r.bottom <= innerHeight; }),
      fieldInView: (() => { const r = document.querySelector('#yn-question').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })(),
      wheel: (() => { const r = document.querySelector('.wheel-root, .wheel-box').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= -1 && r.right <= innerWidth + 1; })(),
    }));
    ok(first.h1 === 1, 'one h1');
    ok([...first.title].length <= 60 && [...first.desc].length <= 155 && first.desc.length > 60, 'title within 60 characters, description within 155', `${[...first.title].length} / ${[...first.desc].length}`);
    ok(first.value === '' && !first.required, 'the question box is empty and optional');
    ok(first.wheel && first.launchInView && first.fieldInView, 'the whole wheel, the launch button and the question box are on the first screen');
    ok(first.filled === 1, 'one filled button on the screen');

    // 8. the text under the tool
    if (device === 'computer') {
      const text = await p.evaluate(() => {
        const nodes = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((el) => { try { const j = JSON.parse(el.textContent); return j['@graph'] ?? [j]; } catch { return [{ bad: true }]; } });
        const faq = nodes.find((n) => n['@type'] === 'FAQPage');
        return {
          bad: nodes.some((n) => n.bad),
          given: (faq?.mainEntity ?? []).map((q) => q.name),
          // (as text: the page writes a no-break space as an entity, the data as the character)
          answers: (faq?.mainEntity ?? []).map((q) => { const d = document.createElement('div'); d.innerHTML = q.acceptedAnswer?.text ?? ''; return d.textContent.trim(); }),
          shown: [...document.querySelectorAll('.faq summary')].map((el) => el.textContent.trim()),
          shownAnswers: [...document.querySelectorAll('.faq details > p')].map((el) => el.textContent.trim()),
          links: [...document.querySelectorAll('main section a[href^="/"]')].map((a) => a.getAttribute('href')),
          fair: !!document.querySelector('#fair'),
          canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
          versions: Object.keys(JSON.parse(document.getElementById('page-versions')?.textContent || '{}')).length,
        };
      });
      ok(!text.bad && text.shown.length >= 4 && text.shown.length <= 6, 'four to six questions in the accordion', `${text.shown.length}`);
      ok(text.given.join('|') === text.shown.join('|') && text.answers.every((a, i) => a.length > 40 && a === text.shownAnswers[i]), 'the structured data gives the same questions and answers as the page');
      const dead = text.links.filter((h) => !routes.has(h.split('#')[0]));
      ok(dead.length === 0 && text.links.length >= 6, 'every link under the tool leads to a page of the site', dead.join(', ') || `${text.links.length} links`);
      ok(text.links.includes(DECISION[lang]), 'the decision wheel is linked for more than two options', DECISION[lang]);
      ok(text.fair, '"How it works", beside the wheel, has its section (#fair)');
      ok(text.canonical.endsWith(ROUTES[lang]) && text.versions === 6, 'the canonical and the six versions of the page are in place', text.canonical);
    }
    if (light) { await ctx.close(); continue; }

    // 2. one tap on the wheel
    // (a real tap, on a slice and not on the hub: a third of the radius left of the centre)
    const at = await p.evaluate(() => { const r = document.querySelector('.wheel-box').getBoundingClientRect(); return { x: r.left + r.width / 2 - r.width / 6, y: r.top + r.height / 2 + r.height / 5 }; });
    if (device === 'phone') await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y);
    let c = await answered(p);
    ok(!!c && [w.words.yes, w.words.no].includes(c.word), 'one tap on the wheel: an answer', c?.word);
    ok(await p.evaluate(() => window.__sameDocument === true && performance.getEntriesByType('navigation').length === 1), 'the answer comes without a reload');
    ok(c.px >= vw * 0.25 || c.px >= 140, 'the word is very large', `${Math.round(c.px)} px on a ${vw} px screen`);
    ok(c.filled === 1 || device === 'computer', 'on the phone, the card\'s button is the only filled button', `${c.filled} visible`);
    ok(/win-again/.test(c.focus), '"Spin again" has the focus');
    ok(c.chips.length === 3 && c.chips.join('|') === [w.feel.relieved, w.feel.disappointed, w.feel.unsure].join('|'), 'the gut check offers three choices', c.chips.join(' · '));

    // 3. Space spins again; Enter in the question box asks it
    await p.keyboard.press('Space');
    await p.waitForFunction(() => !document.querySelector('.ynw-card'), null, { timeout: 5000 }).catch(() => {});
    c = await answered(p);
    ok(!!c && (await tally(p)) === 2, 'Space spins again at once', `tally ${await tally(p)}`);
    await p.keyboard.press('Escape');
    await p.waitForTimeout(250);
    ok((await card(p)) === null, 'Escape closes the card');
    await p.fill('#yn-question', QUESTION[lang]);
    await p.press('#yn-question', 'Enter');
    await p.waitForFunction(() => !document.querySelector('.ynw-card'), null, { timeout: 3000 }).catch(() => {});
    c = await answered(p);
    ok(c?.question === QUESTION[lang], 'Enter in the question box asks it, and the card shows the question');

    // 4. the gut check
    for (const [i, feel] of ['relieved', 'disappointed', 'unsure'].entries()) {
      await click(p, `.ynw-feel-chips button:nth-child(${i + 1})`);
      await p.waitForTimeout(200);
      c = await card(p);
      ok(c.line === w.feelLine[feel] && c.chips.length === 0, `${feel}: one line, word for word the modest one`, c.line?.slice(0, 60) + '…');
      await click(p, '.ynw-feel-line button');
      await p.waitForTimeout(150);
      ok((await card(p)).chips.length === 3, `${feel}: "${w.feelChange}" brings the three choices back`);
    }
    await click(p, '.ynw-feel-chips button:nth-child(2)');
    await p.waitForTimeout(150);
    ok(await p.evaluate((word) => document.querySelector('.ynw-past-q small')?.textContent === word, w.feel.disappointed), 'the reaction is kept with the answer in the list');

    // 9. the verdict card (the answer on screen is the one asked with the question)
    {
      const iw = imageWords(lang);
      const answerWord = (await card(p)).word;
      const label = await p.evaluate(() => document.querySelector('.ynw-card .ynw-img')?.textContent.trim() ?? '');
      ok(label === iw.image, '"' + iw.image + '" is on the answer card', label);
      const drawnNow = async () => p.evaluate(() => window.__cards.at(-1)?.layout.texts.map((t) => t.text) ?? []);
      let png = null;
      if (device === 'phone') {
        await click(p, '.ynw-card .ynw-img');
        await p.waitForFunction(() => window.__shared.length > 0, null, { timeout: 8000 }).catch(() => {});
        const sh = await p.evaluate(() => window.__shared.at(-1) ?? null);
        ok(!!sh && sh.type === 'image/png' && /^[a-z-]+-\d{4}-\d{2}-\d{2}\.png$/.test(sh.name) && sh.text.includes(QUESTION[lang]) && sh.text.includes(answerWord), 'the share sheet gets the picture, with the question and the answer', sh ? `${sh.name}, "${sh.text.replace(/\n/g, ' / ')}"` : 'nothing shared');
        if (sh) png = Buffer.from(sh.head);
      } else {
        const [download] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), click(p, '.ynw-card .ynw-img')]);
        png = fs.readFileSync(await download.path());
        await p.waitForTimeout(300);
        const said = await p.evaluate(() => document.querySelector('.ynw-card .ticket-img-offer .ticket-img-said')?.textContent.trim() ?? '');
        ok(said === iw.saved, 'the card says the picture is saved', `${download.suggestedFilename()}, ${Math.round(png.length / 1024)} KB · "${said}"`);
      }
      ok(!!png && png.subarray(1, 4).toString() === 'PNG' && png.readUInt32BE(16) === 1080 && png.readUInt32BE(20) === 1350, 'the picture is a PNG of 1080 x 1350');
      const drawn = await drawnNow();
      ok(drawn.includes(answerWord) && drawn.includes(QUESTION[lang]) && drawn.includes('realwheelpicker.com') && drawn.includes(w.cardBanner.toLocaleUpperCase(lang)), 'it prints the question, the answer, the game and the site', drawn.slice(0, 6).join(' · '));
      ok(await p.evaluate(() => !!document.querySelector('.ynw-card')), 'the answer card is still there');
      ok(await p.evaluate((word) => [...document.querySelectorAll('.ws-act[data-act="image"]')].some((b) => b.textContent.trim() === word), iw.image), 'the panel offers the picture among its tiles');
    }

    // 5. the tally, Reset and Undo
    await click(p, '.ynw-x');
    await p.waitForTimeout(200);
    ok((await tally(p)) === 3, 'the tally counts every answer', '3 spins');
    await click(p, '.ynw-reset');
    await p.waitForTimeout(200);
    ok((await tally(p)) === 0 && (await p.evaluate(() => !!document.querySelector('.ynw-toast button'))), 'Reset empties the tally at once and offers Undo');
    await click(p, '.ynw-toast button');
    await p.waitForTimeout(200);
    ok((await tally(p)) === 3 && (await p.evaluate(() => !document.querySelector('.ynw-toast'))), 'Undo gives the tally back');

    // 6. the wheel stops on the slice it was told (computer only: the same code runs on the phone)
    if (device === 'computer') {
      for (const mode of ['yn', 'ynm']) {
        if (mode === 'ynm') { await click(p, '.ynw-opt .switch'); await p.waitForTimeout(300); }
        const wrong = [];
        for (let k = 0; k < SLICES[mode].length; k++) {
          await p.evaluate((n) => { window.__ynSlice = n; }, k);
          await click(p, '.btn-launch');
          await p.waitForFunction(() => !document.querySelector('.ynw-card'), null, { timeout: 3000 }).catch(() => {});
          c = await answered(p);
          if (c?.answer !== SLICES[mode][k] || c?.word !== w.words[SLICES[mode][k]]) wrong.push(`${k}: ${c?.word}`);
          await click(p, '.ynw-x');
          await p.waitForTimeout(120);
        }
        await p.evaluate(() => { delete window.__ynSlice; });
        ok(wrong.length === 0, `${mode === 'yn' ? 'yes or no' : 'with maybe'}: each of the ${SLICES[mode].length} slices, drawn in turn, is the answer on the card`, wrong.join(', '));
      }
      ok(await p.evaluate((note) => document.querySelector('.ynw-opt-note')?.textContent === note, w.maybeNote), 'with "maybe" on, the panel says each answer has one chance in three');
    }

    // 7. nothing leaves the device
    const leak = sent.filter((s) => s.includes(encodeURIComponent(QUESTION[lang]).slice(0, 12)) || s.includes(QUESTION[lang].slice(0, 12)));
    ok(leak.length === 0, 'no request carries the question', `${sent.length} requests looked at`);
    await ctx.close();
  }
}
await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks hold');
process.exit(failed ? 1 : 0);
