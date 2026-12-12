// The sky of the Secret Santa night, behind everything: stars, a few of
// which twinkle, and an aurora, two curtains of green rays fringed with
// violet that breathe slowly. Static markup (rendered once by Astro, no
// script); the colours and the motion are in styles/santa-noel.css.
// Seeded: the same sky at every build.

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
const r2 = (v: number) => Math.round(v * 100) / 100;

interface Ray { x: number; y: number; w: number; h: number; o: number }

/**
 * One curtain: rays side by side, their feet on a wave, taller and brighter
 * where the curtain is strong. `from`…`to`: the part of the sky it hangs in
 * (0 to 1200); it fades towards both ends, and more slowly towards `to`.
 */
function curtain(seed: number, from: number, to: number, base: number, swing: number, height: number): Ray[] {
  const rand = rng(seed);
  const rays: Ray[] = [];
  let x = from;
  while (x < to) {
    const w = 9 + rand() * 13;
    const t = (x - from) / (to - from);
    // strong in the middle of its span, gone at its ends
    const strength = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.9);
    const foot = base + Math.sin(t * 5.2 + seed) * swing + Math.sin(t * 13.7 + seed * 2) * swing * 0.32;
    const h = height * (0.5 + strength * 0.5) * (0.72 + rand() * 0.5);
    const o = strength * (0.4 + rand() * 0.6);
    if (o > 0.04) rays.push({ x: r1(x), y: r1(foot - h), w: r1(w + 1.5), h: r1(h), o: r2(o) });
    x += w;
  }
  return rays;
}

const CURTAINS = [
  // the great green curtain, from the middle of the sky to its right edge
  { id: "a", rays: curtain(7, 330, 1230, 262, 58, 250) },
  // a second, higher and fainter, crossing it
  { id: "b", rays: curtain(23, 120, 1010, 168, 44, 170) },
];

function buildStars() {
  const rand = rng(1224);
  const out: { x: number; y: number; r: number; o: number }[] = [];
  for (let k = 0; k < 110; k++) {
    // more of them high in the sky
    const y = Math.pow(rand(), 1.5) * 560;
    out.push({ x: r1(rand() * 1200), y: r1(y), r: r2(0.45 + Math.pow(rand(), 3) * 1.25), o: r2(0.35 + rand() * 0.6) });
  }
  return out;
}
const STARS = buildStars();
/** The few that twinkle: left %, top %, size px, delay s. */
const TWINKLERS: [number, number, number, number][] = [[7, 9, 3, 0], [19, 27, 2.4, -2.1], [33, 6, 3.2, -4.3], [58, 4, 2.6, -1.2], [71, 15, 3, -3.4], [88, 8, 2.8, -5], [94, 30, 2.4, -2.7], [45, 21, 2.2, -0.6]];

export default function NoelSky() {
  return (
    <div className="xn-sky" aria-hidden="true">
      <svg className="xn-stars" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMin slice" focusable="false">
        <g fill="#fff">
          {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />)}
        </g>
      </svg>
      {TWINKLERS.map(([x, y, size, d], i) => (
        <i key={i} className="xn-star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${d}s` }} />
      ))}
      {CURTAINS.map(({ id, rays }) => (
        <svg key={id} className={`xn-aurora is-${id}`} viewBox="0 0 1200 420" preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id={`xn-ray-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7a5cff" stopOpacity="0" />
              <stop offset="0.3" stopColor="#8b6cff" stopOpacity={id === "a" ? 0.24 : 0.4} />
              <stop offset="0.6" stopColor={id === "a" ? "#2fe0a0" : "#3bd6c4"} stopOpacity="0.62" />
              <stop offset="0.9" stopColor="#b4ffd6" stopOpacity="0.96" />
              <stop offset="1" stopColor="#b4ffd6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g fill={`url(#xn-ray-${id})`}>
            {rays.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} opacity={r.o} />)}
          </g>
        </svg>
      ))}
    </div>
  );
}
