// The small drawings over the facts of a page ("A draw you can explain"): the
// hand of StepArt (the ink of the text, the wheel's paints, the card's paper),
// so they need no image file and follow the dark theme. Static, one idea each:
//   chance  a die: the draw itself
//   equal   a level balance: no entry is favoured
//   device  the list on its screen, under a lock: it stays with the visitor
//   check   bars on their dashed line, ticked: the result can be checked
import type { CSSProperties } from "react";

export type FactScene = "chance" | "equal" | "device" | "check";

const paint = (v: string): CSSProperties => ({ fill: `var(${v})` });
const PAPER: CSSProperties = { fill: "hsl(var(--card))" };
const INK = { stroke: "currentColor", strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const SOFT: CSSProperties = { fill: "currentColor", opacity: 0.2 };

function Chance() {
  const pips = [[24, 24], [48, 24], [36, 36], [24, 48], [48, 48]];
  return (
    <g transform="rotate(-10 36 36)">
      <rect x="12" y="12" width="48" height="48" rx="12" style={PAPER} {...INK} />
      {pips.map(([x, y], i) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4.6" style={paint(["--rose", "--sky", "--amber", "--emerald", "--violet"][i])} />
      ))}
    </g>
  );
}

function Equal() {
  return (
    <>
      <path d="M36 15v44M25 60h22M13 22h46" fill="none" {...INK} />
      <circle cx="36" cy="15" r="4" style={paint("--amber")} {...INK} strokeWidth="2" />
      {[{ x: 13, c: "--rose" }, { x: 59, c: "--sky" }].map(({ x, c }) => (
        <g key={x}>
          <path d={`M${x} 22l-9 20M${x} 22l9 20`} fill="none" {...INK} strokeWidth="2" />
          <path d={`M${x - 11} 42h22a11 9 0 0 1-22 0z`} style={paint(c)} {...INK} />
        </g>
      ))}
    </>
  );
}

function Device() {
  return (
    <>
      <rect x="9" y="12" width="46" height="34" rx="6" style={PAPER} {...INK} />
      <path d="M4 54h56" fill="none" {...INK} />
      {[{ y: 21, w: 22, c: "--rose" }, { y: 29, w: 15, c: "--amber" }, { y: 37, w: 19, c: "--sky" }].map((r) => (
        <g key={r.y}>
          <circle cx="18" cy={r.y} r="2.8" style={paint(r.c)} />
          <rect x="24" y={r.y - 2} width={r.w} height="4" rx="2" style={SOFT} />
        </g>
      ))}
      <path d="M50 44v-5a6 6 0 0 1 12 0v5" fill="none" {...INK} />
      <rect x="45" y="43" width="22" height="18" rx="5" style={paint("--emerald")} {...INK} />
      <path d="M56 50v4" fill="none" {...INK} stroke="#fffdf8" />
    </>
  );
}

function Check() {
  return (
    <>
      {[{ x: 8, h: 30, c: "--rose" }, { x: 20, h: 33, c: "--amber" }, { x: 32, h: 31, c: "--sky" }, { x: 44, h: 32, c: "--emerald" }].map((b) => (
        <rect key={b.x} x={b.x} y={58 - b.h} width="9" height={b.h} rx="2" style={paint(b.c)} />
      ))}
      <path d="M4 58h54" fill="none" {...INK} />
      <path d="M4 26h52" fill="none" {...INK} strokeWidth="2" strokeDasharray="1 5" />
      <circle cx="56" cy="22" r="12" style={PAPER} {...INK} />
      <path d="M50.5 22.5l4 4 7.5-8" fill="none" {...INK} />
    </>
  );
}

/** One drawing, 72 × 72, in the current colour (the ink) and the wheel's paints. */
export default function FactArt({ scene }: { scene: FactScene }) {
  return (
    <svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true" focusable="false">
      {scene === "chance" ? <Chance /> : scene === "equal" ? <Equal /> : scene === "device" ? <Device /> : <Check />}
    </svg>
  );
}
