import { memo, type CSSProperties } from "react";

// A fir wreath around the Secret Santa wheel: needles in five greens, a
// dusting of snow, red berries, a string of warm lights and a velvet bow at
// the bottom. It does not turn with the wheel, like the frame of a wheel of
// fortune at a Christmas market.
//
// Drawn on a 200-unit square centred on the wheel; the wheel itself covers a
// radius of 200 / 2 / 1.18 ≈ 84.7 (the frame box is 18 % larger than the
// wheel, see .wheel-frame in system.css). Everything is computed from a fixed
// seed, so the server and the browser draw the same wreath.

const C = 100;
const R_IN = 83;
const R_OUT = 97;
const R_LIGHTS = 90.6;
// The bow sits at the bottom (6 o'clock): no lights or berries under it.
const BOW_ANGLE = Math.PI / 2;
const BOW_GAP = 0.3;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const nearBow = (a: number) => {
  const d = Math.abs(((a - BOW_ANGLE + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
  return d < BOW_GAP;
};

// Back to front: the darkest needles first.
const GREENS = ["#0b3324", "#114330", "#18553a", "#226947", "#2f7c55"];

function buildWreath() {
  const rand = rng(1225);
  const paths = GREENS.map(() => [] as string[]);
  const N = 560;
  for (let i = 0; i < N; i++) {
    const a = rand() * Math.PI * 2;
    // more needles in the middle of the band than at its edges
    const t = (rand() + rand()) / 2;
    const r = R_IN + t * (R_OUT - R_IN);
    const x = C + Math.cos(a) * r;
    const y = C + Math.sin(a) * r;
    // needles lie roughly along the ring, each a little askew
    const dir = a + Math.PI / 2 + (rand() - 0.5) * 1.5 + (rand() < 0.5 ? Math.PI : 0);
    const len = 4.2 + rand() * 3.6;
    // outer needles are lighter (they catch the light), inner ones darker
    const shade = Math.min(GREENS.length - 1, Math.max(0, Math.floor(t * 3.2 + rand() * 2)));
    paths[shade].push(`M${r1(x)} ${r1(y)}l${r1(Math.cos(dir) * len)} ${r1(Math.sin(dir) * len)}`);
  }
  // snow resting on the outer needles
  const snow: [number, number, number][] = [];
  for (let i = 0; i < 70; i++) {
    const a = rand() * Math.PI * 2;
    const r = R_IN + 6 + rand() * (R_OUT - R_IN - 5);
    snow.push([r1(C + Math.cos(a) * r), r1(C + Math.sin(a) * r), r1(0.5 + rand() * 0.9)]);
  }
  // berries in threes, every 40° or so
  const berries: [number, number][] = [];
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 9 + 0.22;
    if (nearBow(a)) continue;
    const r = R_OUT - 4.5;
    const bx = C + Math.cos(a) * r;
    const by = C + Math.sin(a) * r;
    for (const [dx, dy] of [[0, 0], [2.6, 1.2], [0.8, 2.8]]) berries.push([r1(bx + dx), r1(by + dy)]);
  }
  // the lights: evenly spaced, as percentages of the frame for the HTML bulbs
  const lights: { left: number; top: number; i: number }[] = [];
  const LIGHTS = 30;
  for (let k = 0; k < LIGHTS; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / LIGHTS;
    if (nearBow(a)) continue;
    lights.push({ left: (C + Math.cos(a) * R_LIGHTS) / 2, top: (C + Math.sin(a) * R_LIGHTS) / 2, i: k });
  }
  return { d: paths.map((p) => p.join("")), snow, berries, lights };
}

const WREATH = buildWreath();

function ChristmasWreathBase() {
  return (
    <>
      <svg className="xm-wreath" viewBox="0 0 200 200" focusable="false">
        <defs>
          <radialGradient id="xm-berry" cx="35%" cy="32%" r="70%">
            <stop offset="0" stopColor="#ff6b6b" />
            <stop offset="0.45" stopColor="#c8202f" />
            <stop offset="1" stopColor="#7a0d1a" />
          </radialGradient>
          <linearGradient id="xm-ribbon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9384b" />
            <stop offset="0.55" stopColor="#a71d31" />
            <stop offset="1" stopColor="#6e0e1f" />
          </linearGradient>
        </defs>
        {/* the dark body of the wreath, under the needles */}
        <circle cx={C} cy={C} r={(R_IN + R_OUT) / 2} fill="none" stroke="#0a2c1f" strokeWidth={R_OUT - R_IN - 2} />
        {/* the cable of the lights, half hidden in the branches */}
        <circle cx={C} cy={C} r={R_LIGHTS} fill="none" stroke="#06190f" strokeWidth="0.7" strokeDasharray="5 3" />
        {WREATH.d.map((d, i) => (
          <path key={i} d={d} stroke={GREENS[i]} strokeWidth={i < 2 ? 1.7 : 1.35} strokeLinecap="round" fill="none" />
        ))}
        <g fill="#f8fbff" opacity="0.78">
          {WREATH.snow.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
        </g>
        <g fill="url(#xm-berry)">
          {WREATH.berries.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.05" />)}
        </g>
        <g fill="rgb(255 255 255 / 0.75)">
          {WREATH.berries.map(([x, y], i) => <circle key={i} cx={x - 0.6} cy={y - 0.7} r="0.5" />)}
        </g>
        {/* the bow: two loops, two tails and the knot, in red velvet */}
        <g className="xm-bow" transform={`translate(${C} ${C + 88})`}>
          <path d="M-2 3 L-10 18 L-6.8 16.9 L-4.9 20.2 L3 4 Z" fill="url(#xm-ribbon)" />
          <path d="M2 3 L10 18 L6.8 16.9 L4.9 20.2 L-3 4 Z" fill="url(#xm-ribbon)" />
          <path d="M0 0 C-7 -11 -22 -14 -21 -2 C-20.5 7 -8 7 0 1 Z" fill="url(#xm-ribbon)" />
          <path d="M0 0 C7 -11 22 -14 21 -2 C20.5 7 8 7 0 1 Z" fill="url(#xm-ribbon)" />
          <path d="M-2.5 -1 C-8 -7 -16 -9 -17 -3" stroke="rgb(255 255 255 / 0.28)" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          <path d="M2.5 -1 C8 -7 16 -9 17 -3" stroke="rgb(255 255 255 / 0.22)" strokeWidth="1.1" fill="none" strokeLinecap="round" />
          <rect x="-4.3" y="-4.6" width="8.6" height="9.4" rx="3" fill="#b4233a" stroke="#6e0e1f" strokeWidth="0.6" />
          <path d="M-2.4 -2.6 h3.2" stroke="rgb(255 255 255 / 0.35)" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      </svg>
      {/* The bulbs are HTML: their twinkle is an opacity change that the
          browser composes without painting the wreath again. */}
      <span className="xm-lights">
        {WREATH.lights.map(({ left, top, i }) => (
          <i key={i} style={{ left: `${left}%`, top: `${top}%`, "--i": i } as CSSProperties} />
        ))}
      </span>
    </>
  );
}

const ChristmasWreath = memo(ChristmasWreathBase);
export default ChristmasWreath;
