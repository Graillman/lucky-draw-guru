import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
for (const [w, h, l] of [[1440, 900, 'fr'], [390, 844, 'fr'], [390, 844, 'de'], [390, 844, 'ar'], [768, 1024, 'fr'], [1440, 900, 'ja']]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.goto(`http://127.0.0.1:8765/p_home2.html?lang=${l}`);
  await p.waitForTimeout(1800);
  const m = await p.evaluate(() => {
    const cw = document.documentElement.clientWidth;
    const root = document.querySelector('.wheel-root'); const rr = root?.getBoundingClientRect();
    const cv = [...document.querySelectorAll('canvas')].sort((a, b) => b.width - a.width)[0];
    const cr = cv.getBoundingClientRect();
    // scan the canvas pixels: bounding box of opaque pixels on the row through the middle and the column through the middle
    const ctx = cv.getContext('2d'); const W = cv.width, H = cv.height; const sx = W / cr.width;
    const row = ctx.getImageData(0, Math.floor(H / 2), W, 1).data; let x0 = -1, x1 = -1;
    for (let x = 0; x < W; x++) if (row[x * 4 + 3] > 200) { if (x0 < 0) x0 = x; x1 = x; }
    const rowTop = ctx.getImageData(0, Math.floor(H * 0.3), W, 1).data; let t0 = -1, t1 = -1;
    for (let x = 0; x < W; x++) if (rowTop[x * 4 + 3] > 200) { if (t0 < 0) t0 = x; t1 = x; }
    const flap = document.querySelector('[class*="flapper"], [class*="pointer"]')?.getBoundingClientRect();
    return { cw, root: rr && [Math.round(rr.left), Math.round(rr.right)], rootDx: rr && +(rr.left + rr.width / 2 - cw / 2).toFixed(1), canvas: [Math.round(cr.left), Math.round(cr.right)], opaqueMidRow: [Math.round(cr.left + x0 / sx), Math.round(cr.left + x1 / sx)], opaqueMidDx: +((cr.left + (x0 + x1) / 2 / sx) - cw / 2).toFixed(1), opaque30Dx: +((cr.left + (t0 + t1) / 2 / sx) - cw / 2).toFixed(1), flap: flap && [Math.round(flap.left), Math.round(flap.right)] };
  });
  console.log(l, w + 'x' + h, JSON.stringify(m));
  if (w === 390 && l === 'fr') await p.screenshot({ path: '/tmp/home_fr_390.png' });
  await p.close();
}
await b.close();
