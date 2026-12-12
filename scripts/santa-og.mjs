// node scripts/santa-og.mjs <base> <outdir> lang:route [lang:route…]
// e.g. node scripts/santa-og.mjs http://127.0.0.1:8815 /tmp/og fr:/secret-santa-tirage-au-sort en:/secret-santa-generator
// then save each PNG as public/og/santa-noel-<lang>.jpg (JPEG quality 84).
// The share preview of the Secret Santa pages (1200x630), taken from the page's own night scene:
// title and benefit on the left, the gold wheel on the right, the site's name at the bottom.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const [base, out, ...pairs] = process.argv.slice(2);
const css = `
  body > header, header { visibility: hidden !important; }
  .santa-countdown, .santa-how3 { display: none !important; }
  aside.santa-panel, .fs-more, [class*="cookie"], [class*="consent"] { visibility: hidden !important; }
  .santa-hero { position: absolute !important; left: 70px !important; top: 100px !important; width: 300px !important; max-width: none !important;
    transform: scale(var(--og-scale, 1.62)); transform-origin: left top; z-index: 6; margin: 0 !important; }
  .ws-bleed.santa .ws-stage { transform: translate(205px, 8px) scale(1.04); transform-origin: center center; }
  .xm-snow, .santa-snow { display: none !important; }
  #og-domain { position: absolute; left: 72px; top: 58px; z-index: 9; font: 600 23px/1 Inter, system-ui, sans-serif; color: #fdf3d7; opacity: 0.92; letter-spacing: 0.02em; text-shadow: 0 1px 8px rgb(4 8 30 / 0.6); }
`;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const pair of pairs) {
  const [lang, route] = pair.split(':');
  const p = await b.newPage({ viewport: { width: 1200, height: 679 }, deviceScaleFactor: 1 });
  await p.goto(base + route + '?idle=1', { waitUntil: 'load' });
  await p.addStyleTag({ content: css });
  await p.evaluate(() => { const d = document.createElement('div'); d.id = 'og-domain'; d.textContent = 'realwheelpicker.com'; document.querySelector('.santa-night').appendChild(d); document.querySelectorAll('[role=dialog], .cookie-banner').forEach((e) => e.remove()); });
  await p.evaluate(() => document.fonts.ready);
  // the title block must end above the tops of the firs: long titles are drawn smaller
  const sc = await p.evaluate(() => { const h = document.querySelector('.santa-hero'); const k = Math.min(1.62, 246 / h.offsetHeight); h.style.setProperty('--og-scale', k.toFixed(3)); return [h.offsetHeight, +k.toFixed(2)]; });
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${out}/santa-noel-${lang}.png`, clip: { x: 0, y: 49, width: 1200, height: 630 } });
  await p.close();
  console.log(lang, 'ok', sc.join(' x'));
}
await b.close();
