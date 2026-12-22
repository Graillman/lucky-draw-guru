import type { WheelGeometry, WheelSkin, WheelSlice } from "@/components/SpinningWheel";
import { TAU, eachSlice, rng, spokes, type Ctx } from "./tools";

// The painted plate. The rim is a white glazed border with a garland of lemons
// and blue flowers; every slice is a field laid on with a brush, held in a line
// of bare white glaze and a cobalt outline, as on Mediterranean earthenware.

/** Terracotta, lemon, cobalt, coral, leaf, orange, aubergine, sky. */
export const FAIENCE_COLORS = ["#cb4325", "#f7c927", "#1d4fa3", "#f39a86", "#37803a", "#ee8a23", "#6b3a6e", "#86bfe0"];

const COBALT = "#17458f";
const GLAZE = "#fffefa";

function paintUnder(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry) {
  const { faceR: R, scale: u } = g;
  eachSlice(ctx, slices, g, (_s, half, i) => {
    const rand = rng(i + 23);
    // a thin slice keeps its colour: the bare glaze around it gets thinner too
    const thin = Math.min(1, (half * R) / (30 * u));
    // the brush follows the turn of the wheel: broad, uneven, a little dry
    ctx.lineCap = "round";
    for (let r = R * 0.24; r < R; r += (5 + rand() * 7) * u) {
      const a0 = -half + rand() * half * 0.7;
      const a1 = half - rand() * half * 0.7;
      ctx.beginPath();
      ctx.arc(0, 0, r, a0, a1);
      ctx.lineWidth = (4 + rand() * 9) * u;
      ctx.strokeStyle = rand() < 0.5 ? `rgba(255,255,255,${(0.05 + rand() * 0.11).toFixed(3)})` : `rgba(30,14,40,${(0.03 + rand() * 0.07).toFixed(3)})`;
      ctx.stroke();
    }
    // the colour gathers along the outline before it is fired
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R - 13 * u, -half, half);
    ctx.closePath();
    ctx.strokeStyle = "rgba(24,10,40,0.2)";
    ctx.lineWidth = 19 * u * thin;
    ctx.stroke();
    // the bare glaze around it
    ctx.strokeStyle = GLAZE;
    ctx.lineWidth = 10.5 * u * thin;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, R, -half, half);
    ctx.lineWidth = 26 * u;
    ctx.stroke();
    // a scalloped edge, one scallop every few degrees, whole ones only
    const n = Math.max(1, Math.round((half * 2 * R) / (17 * u)));
    const step = (half * 2) / n;
    for (let k = 0; k < n; k++) {
      const a = -half + (k + 0.5) * step;
      const w = Math.min(8.2 * u, step * R * 0.46);
      const x = Math.cos(a) * (R - 12.5 * u);
      const y = Math.sin(a) * (R - 12.5 * u);
      ctx.beginPath();
      ctx.arc(x, y, w, 0, TAU);
      ctx.fillStyle = GLAZE;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (R - 8 * u), Math.sin(a) * (R - 8 * u), Math.min(2.7 * u, w * 0.36), 0, TAU);
      ctx.fillStyle = COBALT;
      ctx.fill();
    }
  });
}

/** One lemon and its two leaves, on the garland (the tangent is the x axis). */
function lemon(ctx: Ctx, u: number) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.beginPath();
    ctx.moveTo(8 * u, -1 * u);
    ctx.quadraticCurveTo(15 * u, -10 * u, 24 * u, -5.5 * u);
    ctx.quadraticCurveTo(18 * u, 3 * u, 8 * u, -1 * u);
    ctx.fillStyle = "#4b9440";
    ctx.fill();
    ctx.strokeStyle = "#245c2f";
    ctx.lineWidth = Math.max(0.6, 0.9 * u);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9 * u, -1.4 * u);
    ctx.quadraticCurveTo(15 * u, -5 * u, 22 * u, -5.4 * u);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(-12.5 * u, 0.6 * u);
  ctx.bezierCurveTo(-9 * u, -9.5 * u, 8 * u, -10.5 * u, 11 * u, -1.6 * u);
  ctx.quadraticCurveTo(13.6 * u, -0.6 * u, 13.4 * u, 1.2 * u);
  ctx.quadraticCurveTo(11.4 * u, 1.6 * u, 10.4 * u, 3 * u);
  ctx.bezierCurveTo(6 * u, 9.6 * u, -8 * u, 9.6 * u, -12.5 * u, 0.6 * u);
  ctx.closePath();
  const skin = ctx.createLinearGradient(0, -8 * u, 0, 8 * u);
  skin.addColorStop(0, "#ffe05a");
  skin.addColorStop(0.6, "#f8c61d");
  skin.addColorStop(1, "#e09a10");
  ctx.fillStyle = skin;
  ctx.fill();
  ctx.strokeStyle = "#b8730c";
  ctx.lineWidth = Math.max(0.6, 0.9 * u);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-3.4 * u, -3.4 * u, 3.8 * u, 1.5 * u, -0.35, 0, TAU);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fill();
}

function flower(ctx: Ctx, u: number) {
  ctx.fillStyle = "#2a63c0";
  for (let k = 0; k < 6; k++) {
    ctx.save();
    ctx.rotate((k * TAU) / 6);
    ctx.beginPath();
    ctx.ellipse(0, -5 * u, 2.7 * u, 4.4 * u, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = COBALT;
  ctx.lineWidth = Math.max(0.5, 0.7 * u);
  for (let k = 0; k < 6; k++) {
    const a = (k * TAU) / 6 - TAU / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 2.4 * u, Math.sin(a) * 2.4 * u);
    ctx.lineTo(Math.cos(a) * 7 * u, Math.sin(a) * 7 * u);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 2.7 * u, 0, TAU);
  ctx.fillStyle = "#f7c927";
  ctx.fill();
}

function paintRim(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry, pins: readonly number[]) {
  const { center, faceR: R, radius, rimW, scale: u } = g;
  ctx.save();
  ctx.translate(center, center);
  spokes(ctx, slices, R * 0.2, R);
  ctx.strokeStyle = COBALT;
  ctx.lineWidth = 2.6 * u;
  ctx.stroke();

  // the border of the plate: white glaze, turned up at its edge
  const glaze = ctx.createRadialGradient(0, 0, R, 0, 0, radius);
  glaze.addColorStop(0, "#d9e2ee");
  glaze.addColorStop(0.08, "#fbfcfd");
  glaze.addColorStop(0.62, GLAZE);
  glaze.addColorStop(0.9, "#eef3f8");
  glaze.addColorStop(1, "#cfdae8");
  ctx.beginPath();
  ctx.arc(0, 0, R + rimW / 2, 0, TAU);
  ctx.strokeStyle = glaze;
  ctx.lineWidth = rimW;
  ctx.stroke();
  for (const [r, w] of [[R + 1.4 * u, 3.4], [R + 6 * u, 1.1], [radius - 3 * u, 4.6], [radius - 8.4 * u, 1.1]] as const) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.strokeStyle = COBALT;
    ctx.lineWidth = w * u;
    ctx.stroke();
  }

  // the garland
  const mid = R + rimW * 0.48;
  const units = 22;
  ctx.beginPath();
  for (let k = 0; k <= units * 12; k++) {
    const a = (k / (units * 12)) * TAU;
    const r = mid + Math.sin(a * units) * 4.2 * u;
    if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.strokeStyle = "#3a7c47";
  ctx.lineWidth = Math.max(0.8, 1.3 * u);
  ctx.stroke();
  for (let k = 0; k < units; k++) {
    const a = ((k + 0.5) / units) * TAU;
    ctx.save();
    ctx.translate(Math.cos(a) * mid, Math.sin(a) * mid);
    ctx.rotate(a + TAU / 4);
    if (k % 2) flower(ctx, u * 1.06);
    else lemon(ctx, u * 1.04);
    ctx.restore();
    for (const d of [-0.32, 0.32]) {
      const b = a + (d * TAU) / units;
      const r = mid + (d > 0 ? 7.4 : -7.4) * u;
      ctx.beginPath();
      ctx.arc(Math.cos(b) * r, Math.sin(b) * r, 1.5 * u, 0, TAU);
      ctx.fillStyle = COBALT;
      ctx.fill();
    }
  }
  ctx.restore();

  // the pins: white beads on the blue edge, clear of the garland
  for (let k = 0; k < pins.length; k += 2) {
    const dx = pins[k] - center, dy = pins[k + 1] - center;
    const d = Math.hypot(dx, dy) || 1;
    ctx.beginPath();
    ctx.arc(center + (dx / d) * (radius - 3.4 * u), center + (dy / d) * (radius - 3.4 * u), 3.1 * u, 0, TAU);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = COBALT;
    ctx.lineWidth = 1.1 * u;
    ctx.stroke();
  }
}

export const FAIENCE: WheelSkin = {
  id: "faience-1",
  paintUnder,
  paintRim,
  rimWidth: 42,
  labelInset: 27,
  divider: { color: "rgba(255,255,255,0)", width: 1 },
  ink: { onDark: "#fffefa", onLight: "#14305f" },
  halo: { onDark: "rgba(20,10,40,0.42)", onLight: "rgba(255,254,250,0.75)", blur: 3.4 },
};
