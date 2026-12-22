import type { WheelGeometry, WheelSkin, WheelSlice } from "@/components/SpinningWheel";
import { TAU, eachSlice, rng, sector, spokes, type Ctx } from "./tools";

// The record. Pressing plants really do cut coloured vinyl in slices: each part
// of the wheel is one. The light stays still on the grooves while the record
// turns (weighted-looks.css). Around it, the edge of the platter and its
// hundred strobe marks: one per percent.

/** Red, yellow, blue, pink, green, orange, violet, sky. */
export const VINYLE_COLORS = ["#dc2f38", "#ffc21a", "#2b69dd", "#ff8fc0", "#12854f", "#ff8a1f", "#7a3fd0", "#5fd0ea"];

/** Where the tracks end and the smooth lead-out begins (share of the face's radius). */
const LEAD_OUT = 0.335;

function paintUnder(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry) {
  const { center, faceR: R, scale: u } = g;
  // the pressing: the colour runs a little in the mass
  eachSlice(ctx, slices, g, (_s, half, i) => {
    const rand = rng(i + 5);
    for (let k = 0; k < 6; k++) {
      const r = R * (0.42 + rand() * 0.5);
      const a = (rand() * 2 - 1) * half * 0.9;
      const w = R * (0.1 + rand() * 0.2);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      const swirl = ctx.createRadialGradient(x, y, 0, x, y, w);
      const tone = k % 2 ? "255,255,255" : "20,6,30";
      swirl.addColorStop(0, `rgba(${tone},0.13)`);
      swirl.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = swirl;
      ctx.fillRect(x - w, y - w, 2 * w, 2 * w);
    }
  });
  ctx.save();
  ctx.translate(center, center);
  // the grooves
  const rand = rng(33);
  const pitch = Math.max(1.5, 2.1 * u);
  const songs = [0.5, 0.63, 0.79, 0.9].map((r) => r * R);
  for (let r = R * LEAD_OUT; r < R * 0.972; r += pitch) {
    if (songs.some((s) => Math.abs(s - r) < 2.6 * u)) continue;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.strokeStyle = `rgba(10,4,20,${(0.13 + rand() * 0.13).toFixed(3)})`;
    ctx.lineWidth = pitch * 0.46;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r + pitch * 0.46, 0, TAU);
    ctx.strokeStyle = `rgba(255,255,255,${(0.05 + rand() * 0.09).toFixed(3)})`;
    ctx.lineWidth = pitch * 0.34;
    ctx.stroke();
  }
  // the smooth bands: between two songs, at the edge, before the label
  for (const r of [...songs, R * 0.984]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.strokeStyle = "rgba(255,255,255,0.13)";
    ctx.lineWidth = 3.2 * u;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, R * LEAD_OUT, 0, TAU);
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  ctx.fill();
  ctx.restore();
}

function paintRim(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry, pins: readonly number[]) {
  const { center, faceR: R, radius, rimW, scale: u, percent } = g;
  ctx.save();
  ctx.translate(center, center);
  // the seam between two slices of vinyl
  spokes(ctx, slices, R * 0.2, R);
  ctx.strokeStyle = "rgba(12,4,24,0.42)";
  ctx.lineWidth = 2.6 * u;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.34)";
  ctx.lineWidth = 0.9 * u;
  ctx.stroke();

  // the platter: a dark step under the record, then turned aluminium
  const metal = ctx.createRadialGradient(0, 0, R, 0, 0, radius);
  for (const [at, tone] of [
    [0, "#0c0c10"], [0.13, "#17171d"], [0.17, "#f5f6f8"], [0.24, "#c6cad1"], [0.3, "#dfe2e6"],
    [0.86, "#d3d7dc"], [0.9, "#ffffff"], [0.95, "#aab0b9"], [1, "#7d838d"],
  ] as const) metal.addColorStop(at, tone);
  ctx.beginPath();
  ctx.arc(0, 0, R + rimW / 2, 0, TAU);
  ctx.strokeStyle = metal;
  ctx.lineWidth = rimW;
  ctx.stroke();

  // its hundred strobe marks. Odds shown: each slice's marks take its colour.
  const r0 = R + rimW * 0.37, r1 = R + rimW * 0.8;
  const wide = (TAU / 100) * 0.5;
  let seg = 0;
  for (let k = 0; k < 100; k++) {
    const t = ((k + 0.5) / 100) * TAU;
    while (seg < slices.length - 1 && t > slices[seg].endAngle) seg++;
    const a = t - TAU / 4;
    sector(ctx, r0, r1, a - wide / 2, a + wide / 2);
    ctx.fillStyle = percent ? slices[seg].color : "#1c1c23";
    ctx.fill();
    if (percent) {
      ctx.strokeStyle = "rgba(14,10,24,0.75)";
      ctx.lineWidth = Math.max(0.5, 0.7 * u);
      ctx.stroke();
    }
  }
  ctx.restore();

  // the pins: small steel screws on the edge of the record
  for (let k = 0; k < pins.length; k += 2) {
    const dx = pins[k] - center, dy = pins[k + 1] - center;
    const d = Math.hypot(dx, dy) || 1;
    const x = center + (dx / d) * (R + rimW * 0.07), y = center + (dy / d) * (R + rimW * 0.07);
    ctx.beginPath();
    ctx.arc(x, y, 3.3 * u, 0, TAU);
    ctx.fillStyle = "#f2f4f6";
    ctx.fill();
    ctx.strokeStyle = "#0c0c10";
    ctx.lineWidth = 1.2 * u;
    ctx.stroke();
  }
}

export const VINYLE: WheelSkin = {
  id: "vinyle-1",
  paintUnder,
  paintRim,
  rimWidth: 27,
  labelInset: 15,
  divider: { color: "rgba(255,255,255,0)", width: 1 },
  ink: { onDark: "#ffffff", onLight: "#17121f" },
  halo: { onDark: "rgba(12,4,24,0.6)", onLight: "rgba(255,255,255,0.45)", blur: 3.4 },
};
