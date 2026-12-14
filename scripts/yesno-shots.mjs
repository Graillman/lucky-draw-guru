// Screenshots of the yes or no wheel in chosen states, for a contact sheet.
//
//   node scripts/yesno-shots.mjs <base url> <out dir> [--langs=en,fr,de] [--sizes=1440x900,390x844]
//        [--states=idle,yes,no,maybe,tally,toast,feel] [--dark] [--full]
//
// Each state is reached the way a visitor reaches it (typing, clicking). Two
// things are set from outside so that a run is quick and always the same:
// reduced motion (a spin of 1.2 s) and the slice drawn (the page's generator
// is replaced by a constant: slice 0 = yes, 1 = no, 2 = maybe when it is on).
// Needs Playwright and Chrome (PLAYWRIGHT=/path/to/playwright/index.mjs).
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const flags = args.filter((a) => a.startsWith('--'));
const [base = 'http://127.0.0.1:8816', outdir = '/tmp/yn-shots'] = args.filter((a) => !a.startsWith('--'));
const flag = (n, d) => { const f = flags.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return f ? (f.includes('=') ? f.slice(n.length + 3) : true) : d; };
const ROUTES = { en: '/yes-no-wheel', fr: '/roue-oui-ou-non', es: '/ruleta-si-o-no', pt: '/roleta-sim-ou-nao', de: '/ja-oder-nein', it: '/ruota-si-o-no' };
const QUESTION = { en: 'Should I text them tonight?', fr: 'Est-ce que je lui écris ce soir ?', es: '¿Le escribo esta noche?', pt: 'Mando mensagem hoje à noite?', de: 'Soll ich ihr heute Abend schreiben?', it: 'Le scrivo stasera?' };
const langs = String(flag('langs', 'en,fr,de')).split(',');
const sizes = String(flag('sizes', '1440x900,390x844')).split(',').map((s) => s.split('x').map(Number));
const states = String(flag('states', 'idle,yes')).split(',');
const dark = !!flag('dark', false);

let chromium;
for (const mod of [process.env.PLAYWRIGHT, 'playwright', '/opt/npm-tools/node_modules/playwright/index.mjs'].filter(Boolean)) {
  try { ({ chromium } = await import(mod)); if (chromium) break; } catch { /* next */ }
}
if (!chromium) { console.error('Playwright not found: set PLAYWRIGHT=/path/to/playwright/index.mjs'); process.exit(2); }
const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
fs.mkdirSync(outdir, { recursive: true });
const browser = await chromium.launch({ executablePath: exe });

const click = (p, sel) => p.evaluate((s) => {
  const el = [...document.querySelectorAll(s)].find((e) => e.getClientRects().length > 0);
  if (!el) throw new Error('nothing visible for ' + s);
  el.click();
}, sel);
const force = (p, slice) => p.evaluate((n) => { window.__ynSlice = n; }, slice);
async function spin(p, slice) {
  await force(p, slice);
  await click(p, '.btn-launch');
  await p.waitForSelector('.ynw-card', { timeout: 15000 });
  await p.waitForTimeout(900);
}
async function type(p, lang) {
  await p.fill('#yn-question', QUESTION[lang]);
}

const steps = {
  idle: async () => {},
  yes: async (p, lang) => { await type(p, lang); await spin(p, 0); },
  no: async (p) => { await spin(p, 1); },
  maybe: async (p, lang) => { await click(p, '.ynw-opt .switch'); await type(p, lang); await spin(p, 2); },
  tally: async (p, lang) => {
    await type(p, lang); await spin(p, 0); await spin(p, 1); await p.fill('#yn-question', ''); await spin(p, 1);
    await click(p, '.ynw-x'); await p.waitForTimeout(300);
  },
  toast: async (p, lang) => { await steps.tally(p, lang); await click(p, '.ynw-reset'); await p.waitForTimeout(400); },
  feel: async (p, lang) => { await type(p, lang); await spin(p, 1); await click(p, '.ynw-feel-chips button:nth-child(2)'); await p.waitForTimeout(400); },
  feelask: async (p, lang) => { await type(p, lang); await spin(p, 0); },
  // the verdict card: "Image" on the answer card (a computer saves it and says so; a phone shares it)
  card: async (p, lang) => { await type(p, lang); await spin(p, 0); await click(p, '.ynw-img'); await p.waitForFunction(() => window.__cards.length > 0); await p.waitForTimeout(500); },
  cardq: async (p, lang) => { await type(p, lang); await spin(p, 1); await click(p, '.ynw-img'); await p.waitForFunction(() => window.__cards.length > 0); await p.waitForTimeout(500); },
  cardmaybe: async (p, lang) => { await click(p, '.ynw-opt .switch'); await spin(p, 2); await click(p, '.ynw-img'); await p.waitForFunction(() => window.__cards.length > 0); await p.waitForTimeout(500); },
};

const files = [];
for (const [w, h] of sizes) {
  for (const lang of langs) {
    for (const state of states) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 500, hasTouch: w < 500,
        colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce', acceptDownloads: true,
      });
      await ctx.addInitScript(() => {
        try { localStorage.setItem('cookie_consent', 'declined'); } catch { /* */ }
        // the verdict card as it is made (lib/yesNoCard.ts); a phone's share sheet keeps the file
        window.__cards = [];
        window.addEventListener('rwp:sharecard', (e) => window.__cards.push(e.detail));
        window.__files = [];
        navigator.canShare = () => true;
        navigator.share = async (d) => { const f = d.files?.[0]; if (f) window.__files.push(await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); })); };
        const real = crypto.getRandomValues.bind(crypto);
        crypto.getRandomValues = (a) => {
          if (typeof window.__ynSlice === 'number' && a instanceof Uint32Array && a.length === 1) { a[0] = window.__ynSlice; return a; }
          return real(a);
        };
      });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
      await p.goto(base + ROUTES[lang] + '?idle=1', { waitUntil: 'load' });
      await p.waitForSelector('.ynw .btn-launch', { state: 'attached', timeout: 15000 });
      await p.waitForTimeout(1200);
      try { await steps[state](p, lang); } catch (e) { errors.push(String(e).slice(0, 200)); }
      await p.bringToFront();
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const f = path.join(outdir, `${state}_${lang}_${w}${dark ? '_dark' : ''}.png`);
      await p.screenshot({ path: f, fullPage: !!flag('full', false) });
      // the verdict card itself, as the visitor would save it (--png; a phone's share sheet got it)
      if (flag('png', false) && w < 500) {
        const data = await p.evaluate(() => window.__files.at(-1) ?? null);
        if (data) fs.writeFileSync(f.replace(/\.png$/, '_image.png'), Buffer.from(data.split(',')[1], 'base64'));
      }
      files.push(f);
      if (errors.length) console.log(`!! ${state} ${lang} ${w}: ${errors.join(' | ')}`);
      await ctx.close();
    }
  }
}
await browser.close();
console.log(files.join('\n'));
