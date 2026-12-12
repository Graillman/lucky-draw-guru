// Checks the paints of the tools (src/components/ToolIcon.tsx: TOOL_COLOR and the lighter
// twins worked out for the dark page, TOOL_COLOR_ON_DARK):
//   - white glyph on the paint (the chips of the menu)            ≥ 3:1   (WCAG 1.4.11)
//   - the paint as a glyph on its own soft pill, light page        ≥ 3:1
//   - its lighter twin as a glyph on the soft pill, dark page      ≥ 3:1
//   - how far apart the paints are (CIEDE2000), for everyone and under a
//     simulation of protanopia / deuteranopia (Machado, Oliveira & Fernandes 2009).
// Usage: node scripts/nav-colors.mjs [--all] [--try=palette.json]   (exit code 1 when a contrast is under 3:1)
//   --all   the nearest neighbour of every paint;  --try   other paints to compare, { "coin": "#a87400", … }
import fs from 'node:fs';
import { loadNav } from './nav-load.mjs';

const { TOOL_COLOR, TOOL_COLOR_ON_DARK, TOOL_FAMILY: FAMILY } = await loadNav();
const tryFile = (process.argv.find((a) => a.startsWith('--try=')) || '').slice(6);
const COLORS = { ...TOOL_COLOR, ...(tryFile ? JSON.parse(fs.readFileSync(tryFile, 'utf8')) : {}) };
const DARK = tryFile ? {} : TOOL_COLOR_ON_DARK;

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const unlin = (v) => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);          // t of b over a (sRGB, like color-mix in srgb)

// sRGB → Lab (D65)
const lab = (c) => {
  const [r, g, b] = c.map(lin);
  let x = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  let y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  let z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  [x, y, z] = [f(x), f(y), f(z)];
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};
const de00 = (c1, c2) => {
  const [L1, a1, b1] = lab(c1), [L2, a2, b2] = lab(c2);
  const rad = Math.PI / 180, deg = 180 / Math.PI;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = (1 + G) * a1, a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const h = (b, a) => { if (!a && !b) return 0; const v = Math.atan2(b, a) * deg; return v < 0 ? v + 360 : v; };
  const h1p = h(b1, a1p), h2p = h(b2, a2p);
  const dL = L2 - L1, dC = C2p - C1p;
  let dh = h2p - h1p;
  if (C1p * C2p === 0) dh = 0; else if (dh > 180) dh -= 360; else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh / 2) * rad);
  const Lm = (L1 + L2) / 2, Cmp = (C1p + C2p) / 2;
  let hm = h1p + h2p;
  if (C1p * C2p !== 0) hm = Math.abs(h1p - h2p) <= 180 ? hm / 2 : (hm < 360 ? (hm + 360) / 2 : (hm - 360) / 2);
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hm - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const Sc = 1 + 0.045 * Cmp, Sh = 1 + 0.015 * Cmp * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh));
};
// Machado et al. 2009, severity 1.0, applied in linear RGB
const CVD = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
};
const sim = (c, m) => { const l = c.map(lin); return m.map((row) => unlin(Math.max(0, Math.min(1, row[0] * l[0] + row[1] * l[1] + row[2] * l[2])))); };

// The surfaces a soft pill or a tile stands on
const LIGHT_BAR = hex('#f5f5f7'), LIGHT_CARD = hex('#ffffff');
const DARK_BAR = hex('#111113'), DARK_CARD = hex('#1f1f23');
const WHITE = [255, 255, 255];
const TINT = 0.12, TINT_DARK = 0.2;   // the tint of a soft pill (styles/nav.css)

let bad = 0;
const names = Object.keys(COLORS);
console.log('tool          family     paint     white/paint  glyph/soft pill   dark twin  glyph/soft pill (dark)');
for (const n of names) {
  const c = hex(COLORS[n]);
  const w = contrast(WHITE, c);
  const soft = Math.min(contrast(c, mix(LIGHT_BAR, c, TINT)), contrast(c, mix(LIGHT_CARD, c, TINT)));
  const d = DARK[n] ? hex(DARK[n]) : null;
  const softDark = d ? Math.min(contrast(d, mix(DARK_BAR, c, TINT_DARK)), contrast(d, mix(DARK_CARD, c, TINT_DARK))) : NaN;
  const flag = (v) => (v < 3 ? ' !!' : '   ');
  if (w < 3 || soft < 3 || (d && softDark < 3)) bad++;
  console.log(`${n.padEnd(13)} ${(FAMILY[n] || '').padEnd(10)} ${COLORS[n]}   ${w.toFixed(2)}${flag(w)}      ${soft.toFixed(2)}${flag(soft)}          ${d ? DARK[n] : '   —   '}    ${d ? softDark.toFixed(2) + flag(softDark) : ''}`);
}
const nearest = (view) => {
  let best = [Infinity, '', ''];
  const rows = [];
  for (let i = 0; i < names.length; i++) {
    let near = [Infinity, ''];
    for (let j = 0; j < names.length; j++) {
      if (i === j) continue;
      const d = de00(view(hex(COLORS[names[i]])), view(hex(COLORS[names[j]])));
      if (d < near[0]) near = [d, names[j]];
      if (d < best[0]) best = [d, names[i], names[j]];
    }
    rows.push(`${names[i]}→${near[1]} ${near[0].toFixed(1)}`);
  }
  return { best, rows };
};
for (const [label, view] of [['everyone', (c) => c], ['protanopia', (c) => sim(c, CVD.protan)], ['deuteranopia', (c) => sim(c, CVD.deutan)]]) {
  const { best, rows } = nearest(view);
  console.log(`\nclosest pair, ${label}: ${best[1]} / ${best[2]}  ΔE00 ${best[0].toFixed(1)}`);
  if (process.argv.includes('--all')) console.log('  ' + rows.join('  |  '));
}
process.exit(bad ? 1 : 0);
