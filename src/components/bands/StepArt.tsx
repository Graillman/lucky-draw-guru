// The small scenes on the cards of "How to use the wheel": the list, the
// wheel, the winner's ticket. Drawn here in SVG, in the ink of the page and the
// wheel's own paints, so they need no image file and follow the dark theme
// (the ink is the text colour; the paper is the card's). Static: rendered on
// the server, by Astro pages as by the React home. A card that is hovered or
// focused turns its wheel a little (system.css; none with reduced motion).
import type { CSSProperties } from "react";

export type StepScene = "list" | "wheel" | "winner";

const paint = (v: string): CSSProperties => ({ fill: `var(${v})` });
const PAPER: CSSProperties = { fill: "hsl(var(--card))" };
const INK = { stroke: "currentColor", strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const SOFT: CSSProperties = { fill: "currentColor", opacity: 0.2 };

// six slices, in the order of the site's mini wheels
const SLICES = ["--rose", "--amber-2", "--amber", "--emerald", "--sky", "--violet"];
const CX = 80, CY = 58, R = 38;
const pt = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(2)} ${(CY + r * Math.sin(a)).toFixed(2)}`;
};
const slice = (i: number) => `M${CX} ${CY}L${pt(i * 60, R)}A${R} ${R} 0 0 1 ${pt((i + 1) * 60, R)}Z`;

function List() {
  const rows = [
    { y: 30, w: 42, c: "--rose" },
    { y: 48, w: 30, c: "--amber" },
    { y: 66, w: 46, c: "--sky" },
    { y: 84, w: 20, c: "--emerald" },
  ];
  return (
    <>
      <rect x="40" y="12" width="80" height="92" rx="11" style={PAPER} {...INK} />
      {rows.map((r) => (
        <g key={r.y}>
          <circle cx="56" cy={r.y} r="5.5" style={paint(r.c)} />
          <rect x="67" y={r.y - 3.5} width={r.w} height="7" rx="3.5" style={SOFT} />
        </g>
      ))}
      {/* the caret, where the next name goes */}
      <rect x="91" y="78" width="2.6" height="13" rx="1.3" fill="currentColor" />
    </>
  );
}

function Wheel() {
  return (
    <>
      {/* two strokes of speed, above the wheel */}
      <path d="M30 40a52 52 0 0 1 22-26" fill="none" {...INK} opacity="0.35" />
      <path d="M22 58a60 60 0 0 1 4-14" fill="none" {...INK} opacity="0.35" />
      <g className="step-art-turn">
        {SLICES.map((c, i) => <path key={c} d={slice(i)} style={paint(c)} />)}
      </g>
      <circle cx={CX} cy={CY} r={R} fill="none" {...INK} strokeWidth="3" />
      <circle cx={CX} cy={CY} r="8.5" style={PAPER} {...INK} />
      {/* the flapper on the right, as on the real wheel */}
      <path d="M114 58l14-7.5v15z" fill="currentColor" {...INK} strokeWidth="2" />
    </>
  );
}

function Winner() {
  const bits = [
    { x: 24, y: 30, r: 20, c: "--rose" },
    { x: 134, y: 22, r: -25, c: "--sky" },
    { x: 142, y: 70, r: 35, c: "--amber" },
    { x: 18, y: 76, r: -15, c: "--emerald" },
    { x: 124, y: 96, r: 10, c: "--violet" },
    { x: 36, y: 100, r: 40, c: "--amber-2" },
  ];
  const star = Array.from({ length: 10 }, (_, k) => {
    const a = ((k * 36 - 90) * Math.PI) / 180;
    const r = k % 2 ? 5.6 : 13;
    return `${(80 + r * Math.cos(a)).toFixed(2)},${(30 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <>
      {bits.map((b) => (
        <rect key={b.x} x={b.x - 4} y={b.y - 2} width="8" height="4" rx="1.2" transform={`rotate(${b.r} ${b.x} ${b.y})`} style={paint(b.c)} />
      ))}
      <rect x="34" y="30" width="92" height="66" rx="11" style={PAPER} {...INK} />
      <polygon points={star} style={paint("--amber")} {...INK} strokeWidth="2" />
      <rect x="52" y="58" width="56" height="10" rx="5" fill="currentColor" />
      <rect x="61" y="76" width="38" height="7" rx="3.5" style={SOFT} />
    </>
  );
}

/** One scene, 160 × 112, in the current colour (the ink) and the wheel's paints. */
export default function StepArt({ scene }: { scene: StepScene }) {
  return (
    <svg className={`step-art is-${scene}`} viewBox="0 0 160 112" aria-hidden="true" focusable="false">
      {scene === "list" ? <List /> : scene === "wheel" ? <Wheel /> : <Winner />}
    </svg>
  );
}
