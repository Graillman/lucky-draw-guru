import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const page0 = process.argv[2] || 'p_home2.html';
const langs = (process.argv[3] || 'en,fr,es,pt,de,it,ja,ko,zh,ru,pl,tr,nl,id,vi,ar,th,hi,uk,sv,cs,ro').split(',');
const sizes = process.argv[4] ? JSON.parse(process.argv[4]) : [[1024,768],[1280,720],[1366,768],[1440,900],[1536,864],[1920,1080]];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const bad = []; let n = 0;
for (const l of langs) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(`http://127.0.0.1:8765/${page0}?lang=${l}`);
  await p.waitForTimeout(1200);
  for (const [w, h] of sizes) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(350);
    const m = await p.evaluate(() => {
      const cs = [...document.querySelectorAll('canvas')].map(c => c.getBoundingClientRect()).filter(r => r.width > 150).sort((a, b) => b.width - a.width);
      if (!cs.length) return null;
      const r = cs[0], cw = document.documentElement.clientWidth;
      const st = document.querySelector('.ws-stage')?.getBoundingClientRect();
      const pn = document.querySelector('.ws-panel')?.getBoundingClientRect();
      const left = document.querySelector('.ws > :first-child')?.getBoundingClientRect();
      return { dx: +(r.left + r.width / 2 - cw / 2).toFixed(1), size: Math.round(r.width), stage: st && [Math.round(st.left), Math.round(st.right)], panel: pn && [Math.round(pn.left), Math.round(pn.right)], first: left && [Math.round(left.left), Math.round(left.right)], cw, sw: document.documentElement.scrollWidth };
    });
    n++;
    if (!m || Math.abs(m.dx) > 1.5 || m.sw > m.cw) bad.push(`${l} ${w}x${h}: ${JSON.stringify(m)}`);
  }
  await p.close();
}
await b.close();
console.log(`${n} measures, ${bad.length} off-centre`); console.log(bad.slice(0, 60).join('\n'));
