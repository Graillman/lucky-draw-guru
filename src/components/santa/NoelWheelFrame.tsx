import { memo, type CSSProperties } from "react";

// The Christmas wheel and the winter night it stands in, drawn around the
// wheel (SpinningWheel `frame`): nothing here turns.
//
//  - behind the wheel: far mountains, a line of firs, the snowy ground, a log
//    cabin with lit windows, snowy pines hung with warm lights, then the
//    wheel's stand in the snow with gifts and two lanterns;
//  - in front of it: a gold ring set with bulbs that twinkle, a red bow and
//    holly at the top.
//
// Everything is measured on the wheel (a 200-unit square centred on it, the
// wheel itself has a radius of 84.75: see .wheel-frame), so the landscape
// keeps its place under the stand on every screen. A phone only shows what
// is close to the wheel; a wide screen shows the cabin and the pines. The
// scene is cut by the night it sits in (.santa-night, styles/santa-noel.css).
// Seeded: the server and the browser draw the same picture.

const C = 100;
/** Radius of the ring of bulbs. */
const R_BULBS = 90.4;
const BULBS = 28;
/** The horizon: where the far firs meet the snow. */
const HORIZON = 158;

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

function build() {
  const rand = rng(2412);
  // The far forest: a jagged line of small firs along the horizon.
  let firs = `M-470 ${HORIZON + 3}`;
  let x = -470;
  while (x < 670) {
    const w = 4.5 + rand() * 5;
    const h = 5 + rand() * 9 + (rand() < 0.14 ? 6 : 0);
    firs += `L${r1(x + w / 2)} ${r1(HORIZON - h)}L${r1(x + w)} ${r1(HORIZON + 1 - rand() * 1.5)}`;
    x += w;
  }
  firs += `L670 ${HORIZON + 3}Z`;
  // A few lit windows of a far village, in the forest line.
  const village: [number, number][] = [];
  for (let k = 0; k < 16; k++) village.push([r1(238 + rand() * 150 + (k % 4) * 3), r1(HORIZON - 1 - rand() * 3.5)]);
  // The bulbs of the ring, as percentages of the frame for the HTML lights.
  // (half a step off the axes: none under the bow, none under the flapper)
  const bulbs: { left: number; top: number; i: number }[] = [];
  for (let k = 0; k < BULBS; k++) {
    const a = ((k + 0.5) * Math.PI * 2) / BULBS;
    // under the bow: no bulb
    if (Math.abs(a - Math.PI * 1.5) < 0.28) continue;
    bulbs.push({ left: r1((C + Math.cos(a) * R_BULBS) / 2), top: r1((C + Math.sin(a) * R_BULBS) / 2), i: k });
  }
  return { firs, village, bulbs };
}
const ART = build();

/** A snowy pine, standing on (0, 0), 60 units tall: tiers, snow on each, warm lights. */
const PINE_LIGHTS: [number, number][] = [[-9, -9.5], [3, -8], [11.5, -10], [-4.5, -15.5], [6.5, -22.5], [-8, -24], [1.5, -28.5], [-3.5, -37], [5, -36], [0.5, -47]];

/** A gift box on (0, 0): body, lid, ribbon and a small bow. */
function Gift({ x, y, w, h, paper, lid, ribbon }: { x: number; y: number; w: number; h: number; paper: string; lid: string; ribbon: string }) {
  const lh = Math.max(2.6, h * 0.2);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx="0.8" fill={paper} />
      <rect x={-w / 2} y={-h} width={w * 0.34} height={h} rx="0.8" fill="rgb(0 0 0 / 0.16)" />
      <rect x={-w * 0.09} y={-h} width={w * 0.18} height={h} fill={ribbon} />
      <rect x={-w / 2 - 1.1} y={-h - lh + 0.6} width={w + 2.2} height={lh} rx="0.9" fill={lid} />
      <rect x={-w * 0.09} y={-h - lh + 0.6} width={w * 0.18} height={lh} fill={ribbon} />
      <path d={`M0 ${-h - lh + 0.8}c-1.6 -3.6 -6.2 -4.4 -6.4 -1.6c-0.1 2 3.6 2.2 6.4 1.6c2.8 0.6 6.5 0.4 6.4 -1.6c-0.2 -2.8 -4.8 -2 -6.4 1.6z`} fill={ribbon} />
      <path d={`M${-w / 2 - 1.1} ${-h - lh + 1.2}h${w + 2.2}`} stroke="rgb(255 255 255 / 0.28)" strokeWidth="0.5" />
    </g>
  );
}

/** A brass lantern on (0, 0), 27 units tall, its candle lit. */
function Lantern({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-10" r="20" fill="url(#nw-glow)" className="nw-flicker" />
      <rect x="-6.6" y="-2.4" width="13.2" height="2.4" rx="0.8" fill="url(#nw-goldh)" />
      <rect x="-5.2" y="-18" width="10.4" height="15.8" fill="url(#nw-glass)" />
      <path d="M0 -6.2c-1.9 -1.6 -1.7 -4.2 0 -6.6c1.7 2.4 1.9 5 0 6.6z" fill="#fff7d6" />
      <path d="M-5.2 -18v15.8M5.2 -18v15.8M0 -18v15.8M-5.2 -10.4h10.4" stroke="#8a5a12" strokeWidth="1" fill="none" />
      <path d="M-7.4 -18l7.4 -6.2l7.4 6.2z" fill="url(#nw-goldh)" />
      <path d="M-7.6 -18.2c2.2 -3.9 4.9 -5.6 7.6 -6.6c2.7 1 5.4 2.7 7.6 6.6c-2.6 -1.4 -4.9 -0.6 -7.6 -1.7c-2.7 1.1 -5 0.3 -7.6 1.7z" fill="#f2f6ff" />
      <circle cx="0" cy="-26.2" r="1.9" fill="none" stroke="#d9a441" strokeWidth="0.9" />
    </g>
  );
}

function NoelWheelFrameBase() {
  return (
    <>
      <svg className="nw-back" viewBox="0 0 200 200" focusable="false">
        <defs>
          <linearGradient id="nw-gold" x1="0.12" y1="0.04" x2="0.88" y2="0.96">
            <stop offset="0" stopColor="#fff4c8" />
            <stop offset="0.2" stopColor="#f7d47c" />
            <stop offset="0.44" stopColor="#d9a441" />
            <stop offset="0.6" stopColor="#b17a1f" />
            <stop offset="0.8" stopColor="#e6bb58" />
            <stop offset="1" stopColor="#8a5a12" />
          </linearGradient>
          <linearGradient id="nw-gold-in" x1="0.12" y1="0.04" x2="0.88" y2="0.96">
            <stop offset="0" stopColor="#6e460d" />
            <stop offset="0.5" stopColor="#c08a2a" />
            <stop offset="1" stopColor="#fff0b8" />
          </linearGradient>
          <linearGradient id="nw-goldh" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#7a4c0c" />
            <stop offset="0.2" stopColor="#d6a440" />
            <stop offset="0.42" stopColor="#fff0b8" />
            <stop offset="0.62" stopColor="#e0b04e" />
            <stop offset="0.86" stopColor="#a06a17" />
            <stop offset="1" stopColor="#6b420a" />
          </linearGradient>
          <linearGradient id="nw-redh" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4d0811" />
            <stop offset="0.24" stopColor="#a51a2d" />
            <stop offset="0.44" stopColor="#cf3044" />
            <stop offset="0.7" stopColor="#8e1626" />
            <stop offset="1" stopColor="#47070f" />
          </linearGradient>
          <linearGradient id="nw-ribbon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e2414f" />
            <stop offset="0.5" stopColor="#b01f33" />
            <stop offset="1" stopColor="#6e0e1f" />
          </linearGradient>
          <radialGradient id="nw-berry" cx="0.35" cy="0.32" r="0.7">
            <stop offset="0" stopColor="#ff7a78" />
            <stop offset="0.45" stopColor="#cf2233" />
            <stop offset="1" stopColor="#7a0d1a" />
          </radialGradient>
          <linearGradient id="nw-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3b8f62" />
            <stop offset="1" stopColor="#0d4029" />
          </linearGradient>
          <radialGradient id="nw-glass" cx="0.5" cy="0.62" r="0.7">
            <stop offset="0" stopColor="#fff6c9" />
            <stop offset="0.5" stopColor="#ffc85a" />
            <stop offset="1" stopColor="#e9801a" />
          </radialGradient>
          <radialGradient id="nw-glow">
            <stop offset="0" stopColor="#ffc56a" stopOpacity="0.62" />
            <stop offset="0.45" stopColor="#ffb44e" stopOpacity="0.22" />
            <stop offset="1" stopColor="#ffb44e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="nw-halo">
            <stop offset="0.74" stopColor="#ffca7a" stopOpacity="0" />
            <stop offset="0.82" stopColor="#ffcf86" stopOpacity="0.4" />
            <stop offset="1" stopColor="#ffcf86" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="nw-ground" gradientUnits="userSpaceOnUse" x1="0" y1={HORIZON} x2="0" y2="330">
            <stop offset="0" stopColor="#3b5796" />
            <stop offset="0.16" stopColor="#7d98d0" />
            <stop offset="0.34" stopColor="#b7c8ea" />
            <stop offset="0.44" stopColor="#8aa2d4" />
            <stop offset="0.62" stopColor="#33497f" />
            <stop offset="0.82" stopColor="#111f42" />
            <stop offset="1" stopColor="#0b1631" />
          </linearGradient>
          <linearGradient id="nw-peak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a5796" />
            <stop offset="1" stopColor="#1a2c5c" />
          </linearGradient>
          <linearGradient id="nw-pineg" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="0">
            <stop offset="0" stopColor="#226052" />
            <stop offset="1" stopColor="#0a272b" />
          </linearGradient>
          <linearGradient id="nw-win" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff0b3" />
            <stop offset="1" stopColor="#ffab3d" />
          </linearGradient>
          <linearGradient id="nw-log" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6a4026" />
            <stop offset="1" stopColor="#38200f" />
          </linearGradient>
          <linearGradient id="nw-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7faff" />
            <stop offset="1" stopColor="#bccbea" />
          </linearGradient>
          <g id="nw-pine">
            <rect x="-1.8" y="-6" width="3.6" height="6.5" fill="#3a2416" />
            <g fill="url(#nw-pineg)">
              <path d="M0 -31L-17.5 -5Q-12.5 -7.6 -8.8 -5Q-4.3 -7.6 0 -5Q4.3 -7.6 8.8 -5Q12.5 -7.6 17.5 -5Z" />
              <path d="M0 -43L-14 -19Q-9.5 -21.5 -6.8 -19Q-3.2 -21.5 0 -19Q3.2 -21.5 6.8 -19Q9.5 -21.5 14 -19Z" />
              <path d="M0 -53L-10.5 -32Q-6.8 -34 -4.6 -32Q-2.1 -34 0 -32Q2.1 -34 4.6 -32Q6.8 -34 10.5 -32Z" />
              <path d="M0 -61L-6.8 -44Q-3.2 -46 0 -44Q3.2 -46 6.8 -44Z" />
            </g>
            <g fill="#eef4ff">
              <path d="M0 -31L-10 -16.2Q-6.6 -19 -3.8 -16.8Q-1.2 -19.6 1.6 -17Q4.6 -19.4 7.4 -17.4L10 -16.2Z" opacity="0.9" />
              <path d="M0 -43L-8.2 -29Q-5.2 -31.4 -3 -29.6Q-0.8 -32 1.6 -29.8Q4 -31.8 8.2 -29Z" opacity="0.92" />
              <path d="M0 -53L-6 -41Q-3.6 -43 -1.6 -41.4Q0.4 -43.4 2.4 -41.6Q4 -42.8 6 -41Z" opacity="0.94" />
              <path d="M0 -61L-4.2 -50.6Q-2 -52.4 0 -50.8Q2 -52.4 4.2 -50.6Z" />
            </g>
            <g fill="#ffc35c" opacity="0.38">
              {PINE_LIGHTS.map(([lx, ly], i) => <circle key={i} cx={lx} cy={ly} r="2.5" />)}
            </g>
            <g fill="#ffe6a8">
              {PINE_LIGHTS.map(([lx, ly], i) => <circle key={i} cx={lx} cy={ly} r="0.95" />)}
            </g>
          </g>
        </defs>

        {/* ── Far away: mountains, the forest line, a village ── */}
        <path fill="url(#nw-peak)" d={`M-470 ${HORIZON + 4}L-470 142L-420 122L-384 136L-336 108L-296 131L-262 118L-224 138L-186 121L-150 139L-104 126L-64 141L-22 133L24 147L70 140L112 150L156 139L196 147L242 119L282 139L331 99L371 131L418 111L470 137L530 121L600 148L670 132L670 ${HORIZON + 4}Z`} />
        <path fill="#9db4e0" opacity="0.55" d="M-336 108L-352 120L-343 118L-339 125L-332 117L-326 122L-318 119ZM-186 121L-199 131L-191 129L-187 135L-181 128L-174 131ZM242 119L228 130L236 128L240 134L246 127L253 131L258 128ZM331 99L313 115L323 112L328 121L335 111L342 118L350 114ZM418 111L404 123L412 121L416 127L422 120L430 124ZM530 121L517 132L525 130L529 135L535 129L542 132Z" />
        <path fill="#0b1a38" d={ART.firs} />
        <g fill="#ffd98a">
          {ART.village.map(([vx, vy], i) => <circle key={i} cx={vx} cy={vy} r={i % 3 ? 0.5 : 0.7} opacity={i % 2 ? 0.9 : 0.6} />)}
        </g>

        {/* ── The snowy ground: lit around the wheel, in shadow further down ── */}
        <rect x="-1600" y={HORIZON} width="3400" height="2600" fill="url(#nw-ground)" />
        <path fill="#fff" opacity="0.1" d="M-520 178C-400 166 -280 183 -160 174C-70 168 10 181 100 177C200 172 300 184 430 175C540 168 620 179 720 174L720 186C600 190 520 180 420 186C300 193 210 183 100 188C0 192 -80 181 -170 186C-290 193 -410 180 -520 190Z" />
        <path fill="#0f1f47" opacity="0.2" d="M-520 232C-360 222 -180 240 -40 232C40 228 140 229 240 233C400 240 560 224 720 232L720 262L-520 262Z" />

        {/* ── On the left: the cabin among the pines ── */}
        <use href="#nw-pine" transform="translate(-152 187) scale(0.92)" />
        <use href="#nw-pine" transform="translate(-116 199) scale(1.42)" />
        <use href="#nw-pine" transform="translate(-50 189) scale(1.08)" />
        <g>
          <ellipse cx="-47" cy="201.5" rx="40" ry="5.5" fill="#ffb55c" opacity="0.3" />
          <path fill="url(#nw-log)" d="M-78 199V170L-47 146L-16 170V199Z" />
          <path stroke="#28150b" strokeWidth="0.7" opacity="0.6" d="M-78 175.5H-16M-78 181H-16M-78 186.5H-16M-78 192H-16M-70 164.5H-24M-63 159H-31" fill="none" />
          <rect x="-33.5" y="146" width="7" height="12" fill="#4a2c1a" />
          <rect x="-34.8" y="144" width="9.6" height="2.9" rx="1.4" fill="#f2f6ff" />
          {/* the snow on the roof, its shaded underside first */}
          <path d="M-82.5 173L-47 145.5L-11.500 173" fill="none" stroke="#a9bbe0" strokeWidth="6.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M-82.500 171.600L-47 144L-11.500 171.600" fill="none" stroke="#f4f8ff" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* lights along the eaves */}
          <path d="M-80 176.400L-47 150.800L-14 176.400" fill="none" stroke="#ffcf7a" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0 5.2" />
          <path d="M-80 176.400L-47 150.800L-14 176.400" fill="none" stroke="#ffb44e" strokeWidth="4" strokeLinecap="round" strokeDasharray="0 5.2" opacity="0.28" />
          <circle cx="-66" cy="183" r="13" fill="url(#nw-glow)" />
          <circle cx="-28" cy="183" r="13" fill="url(#nw-glow)" />
          <rect x="-72" y="177" width="12" height="12" rx="0.8" fill="url(#nw-win)" />
          <rect x="-34" y="177" width="12" height="12" rx="0.8" fill="url(#nw-win)" />
          <circle cx="-47" cy="160.500" r="3.4" fill="url(#nw-win)" />
          <path d="M-66 177V189M-72 183H-60M-28 177V189M-34 183H-22M-47 157.100V163.900M-50.400 160.500H-43.600" stroke="#4a2c1a" strokeWidth="0.9" fill="none" />
          <rect x="-52.500" y="177.500" width="11" height="21.500" rx="0.8" fill="#2c170c" />
          <circle cx="-47" cy="184.500" r="3" fill="none" stroke="#1f6b47" strokeWidth="1.7" />
          <circle cx="-47" cy="187.300" r="0.8" fill="#d9263a" />
          <path fill="url(#nw-snow)" d="M-88 200C-80 193.500 -70 197 -60 196C-52 195.200 -42 197.500 -34 196C-24 194.200 -14 195 -6 200Z" />
        </g>
        <use href="#nw-pine" transform="translate(-6 201) scale(0.78)" />

        {/* ── On the right: pines hung with lights ── */}
        <use href="#nw-pine" transform="translate(338 190) scale(1.05)" />
        <use href="#nw-pine" transform="translate(396 196) scale(1.5)" />
        <use href="#nw-pine" transform="translate(282 203) scale(1.6)" />
        <use href="#nw-pine" transform="translate(236 193) scale(1.02)" />
        <use href="#nw-pine" transform="translate(202 204) scale(0.8)" />
        <use href="#nw-pine" transform="translate(-214 204) scale(1.55)" />
        <use href="#nw-pine" transform="translate(-270 192) scale(1.0)" />

        {/* ── The wheel's stand, in the snow ── */}
        <circle cx={C} cy={C} r="118" fill="url(#nw-halo)" />
        <ellipse cx={C} cy="219.500" rx="74" ry="7" fill="#0b1a45" opacity="0.3" />
        <path fill="url(#nw-snow)" d="M14 224C30 213 52 211.500 70 214.500C88 217.200 112 217.200 130 214.500C148 211.500 170 213 186 224C150 228.500 50 228.500 14 224Z" />
        <path fill="url(#nw-goldh)" d="M85 192H115L119 199.500H81Z" />
        <path fill="url(#nw-redh)" d="M69 199Q100 203.400 131 199V209.200Q100 213.800 69 209.200Z" />
        <path fill="none" stroke="#f3d182" strokeWidth="1.1" d="M69 199.300Q100 203.700 131 199.300M69 208.700Q100 213.300 131 208.700" />
        <g fill="none" stroke="#f1cf7c" strokeWidth="0.7" strokeLinecap="round">
          <path d="M100 203.800v5.800M97.500 205.200l5 3M102.500 205.200l-5 3" />
          <path d="M93 207.300c-3 -2.600 -7 -1.600 -8.400 0.600c-1.200 1.900 0.800 3.400 2.200 2.200M107 207.300c3 -2.600 7 -1.600 8.400 0.600c1.200 1.900 -0.800 3.400 -2.200 2.200M82 206.300c-2.400 -1.400 -5.200 -0.800 -6.600 0.800M118 206.300c2.400 -1.400 5.200 -0.800 6.600 0.800" />
        </g>
        <path fill="url(#nw-goldh)" d="M59.500 209.600Q100 215.400 140.500 209.600L143.500 214.400Q100 221 56.500 214.400Z" />
        <path fill="#7a4c0c" d="M56.500 214.400Q100 221 143.500 214.400V216.600Q100 223.300 56.500 216.600Z" />
        <path fill="none" stroke="#fff3c4" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="0 3.300" opacity="0.85" d="M59.500 212.700Q100 218.800 140.500 212.700" />
        <Lantern x={30} y={219.500} />
        <Lantern x={171.500} y={219} s={0.92} />
        <Gift x={49.500} y={220.500} w={20} h={16.500} paper="url(#nw-redh)" lid="#b9233a" ribbon="#f1cf7c" />
        <Gift x={66} y={222} w={12} h={9} paper="#f3ead4" lid="#fff8e6" ribbon="#b01f33" />
        <Gift x={151} y={221} w={18} h={14.500} paper="#17563d" lid="#1f6b4b" ribbon="#f1cf7c" />
        <Gift x={135} y={222.500} w={11.500} h={8.500} paper="#d9a441" lid="#e9bd5e" ribbon="#a51a2d" />
      </svg>

      <svg className="nw-front" viewBox="0 0 200 200" focusable="false">
        {/* The gold ring: a bevelled band with a channel for the bulbs. */}
        <circle cx={C} cy={C} r="96.500" fill="none" stroke="#5f3b0a" strokeWidth="0.9" />
        <circle cx={C} cy={C} r="90.300" fill="none" stroke="url(#nw-gold)" strokeWidth="12" />
        <circle cx={C} cy={C} r="95.400" fill="none" stroke="#fff3c4" strokeWidth="0.7" opacity="0.7" />
        <circle cx={C} cy={C} r="93.900" fill="none" stroke="#6e460d" strokeWidth="0.5" opacity="0.5" />
        <circle cx={C} cy={C} r="86.800" fill="none" stroke="#6e460d" strokeWidth="0.5" opacity="0.5" />
        <circle cx={C} cy={C} r="84.700" fill="none" stroke="url(#nw-gold-in)" strokeWidth="1.500" />
        {/* the sockets of the bulbs */}
        <circle cx={C} cy={C} r={R_BULBS} fill="none" stroke="#6b420a" strokeWidth="4.300" strokeLinecap="round" pathLength={BULBS} strokeDasharray="0 1" strokeDashoffset="-0.5" opacity="0.6" />

        {/* Holly, berries and the bow, at the top. */}
        <g transform={`translate(${C} 6.500)`}>
          <g stroke="#17553a" strokeWidth="1.1" strokeLinecap="round" fill="none">
            <path d="M-30 9l-9 -7M-27 6l-10 -9M-24 4l-7 -11M30 9l9 -7M27 6l10 -9M24 4l7 -11" />
            <path d="M-33 12l-9 -3M33 12l9 -3" stroke="#226b49" />
          </g>
          {[[-13, 2.5, 196], [-15, 6.5, 164], [-10, -1.5, 226], [13, 2.5, -16], [15, 6.500, 16], [10, -1.500, -46]].map(([lx, ly, rot], i) => (
            <g key={i} transform={`translate(${lx} ${ly}) rotate(${rot})`}>
              <path fill="url(#nw-leaf)" stroke="#0a3421" strokeWidth="0.3" d="M0 0C2.200 -3.200 4.300 -2.300 5.400 -4.400C6.700 -2 9 -2.800 10.300 -4.600C11 -1.800 13 -1.700 15 0C13 1.700 11 1.800 10.300 4.600C9 2.800 6.700 2 5.400 4.400C4.300 2.300 2.200 3.200 0 0Z" />
              <path d="M1 0H13.500" stroke="#7fc79d" strokeWidth="0.35" opacity="0.7" />
              <path fill="#f4f8ff" opacity="0.85" d="M5.400 -4.400C6.700 -2 9 -2.800 10.300 -4.600C11 -1.800 13 -1.700 15 0C12 -1.300 10 -1.900 8.600 -2.300C7.300 -1.800 6.300 -2.600 5.400 -4.400Z" />
            </g>
          ))}
          <g fill="url(#nw-berry)">
            <circle cx="-9.500" cy="5.200" r="2.300" /><circle cx="-13" cy="8.300" r="2" /><circle cx="-8.600" cy="9.300" r="1.900" />
            <circle cx="9.500" cy="5.200" r="2.300" /><circle cx="13" cy="8.300" r="2" /><circle cx="8.600" cy="9.300" r="1.900" />
          </g>
          <g fill="#fff" opacity="0.7">
            <circle cx="-10.200" cy="4.400" r="0.55" /><circle cx="-13.600" cy="7.600" r="0.5" /><circle cx="8.800" cy="4.400" r="0.55" /><circle cx="12.400" cy="7.600" r="0.5" />
          </g>
          <path fill="url(#nw-ribbon)" d="M-2.400 3L-12 20.500L-8.200 19.200L-6 23L3.200 4.500Z" />
          <path fill="url(#nw-ribbon)" d="M2.400 3L12 20.500L8.200 19.200L6 23L-3.200 4.500Z" />
          <path fill="url(#nw-ribbon)" d="M0 0C-8 -12.500 -25.500 -16 -24.500 -2.500C-24 8 -9 8 0 1Z" />
          <path fill="url(#nw-ribbon)" d="M0 0C8 -12.500 25.500 -16 24.500 -2.500C24 8 9 8 0 1Z" />
          <path fill="#5c0a18" opacity="0.55" d="M-3 0.500C-9 -3.500 -17.500 -5 -21 -1.500C-17 0.800 -9 2.600 -3 0.500ZM3 0.500C9 -3.500 17.500 -5 21 -1.500C17 0.800 9 2.600 3 0.500Z" />
          <path fill="none" stroke="#f6d98f" strokeWidth="0.55" opacity="0.9" d="M0 0C-8 -12.500 -25.500 -16 -24.500 -2.500C-24 8 -9 8 0 1M0 0C8 -12.500 25.500 -16 24.500 -2.500C24 8 9 8 0 1M-12 20.500L-2.400 3M12 20.500L2.400 3" />
          <path fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" opacity="0.26" d="M-4 -3.500C-9.500 -9.500 -18 -11.500 -20.500 -6.500M4 -3.500C9.500 -9.500 18 -11.500 20.500 -6.500" />
          <rect x="-5" y="-5.200" width="10" height="10.800" rx="3.300" fill="#b9233a" stroke="#f6d98f" strokeWidth="0.55" />
          <path d="M-2.800 -3h3.800" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity="0.35" />
        </g>
      </svg>

      {/* The bulbs are HTML: their twinkle is an opacity change that the
          browser composes without painting the ring again. */}
      <span className="nw-bulbs">
        {ART.bulbs.map(({ left, top, i }) => (
          <i key={i} style={{ left: `${left}%`, top: `${top}%`, "--i": i } as CSSProperties} />
        ))}
      </span>
    </>
  );
}

const NoelWheelFrame = memo(NoelWheelFrameBase);
export default NoelWheelFrame;
