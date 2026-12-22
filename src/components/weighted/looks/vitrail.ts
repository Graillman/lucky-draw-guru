import type { WheelGeometry, WheelSkin, WheelSlice } from "@/components/SpinningWheel";
import { TAU, eachSlice, rng, sector, spokes, type Ctx } from "./tools";

// The stained-glass rose. Each slice is a window: a petal near the hub, a wide
// pane that holds the name, and along the rim a border of little panes, one
// per percent the slice takes of the wheel. Leaded lines between the panes, a
// ring of pale stone around them.

/** Ruby, amber, cobalt, rose, emerald, orange, violet, turquoise: dark and light glass in turn. */
export const VITRAIL_COLORS = ["#c81e3c", "#f3a712", "#1c4fc4", "#ee7f9e", "#0b8457", "#f47a26", "#6a3bb5", "#35b3c4"];

const LEAD = "#25232b";
/** Where the petals end, where the border begins (shares of the face's radius). */
const PETAL = 0.375;
const BORDER = 0.894;

function paintUnder(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry) {
  const { faceR: R, scale: u } = g;
  eachSlice(ctx, slices, g, (_slice, half, i) => {
    const rand = rng(i + 7);
    const wide = half * R;

    // the light behind the glass: strongest in the heart of the pane
    const glow = ctx.createRadialGradient(R * 0.6, 0, 0, R * 0.6, 0, R * 0.52);
    glow.addColorStop(0, "rgba(255,255,255,0.34)");
    glow.addColorStop(0.55, "rgba(255,255,255,0.12)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-R, -R, 2 * R, 2 * R);

    // cathedral glass: broad soft clouds in the colour, then hair-thin reams
    // that all run the same way, as the molten glass was drawn
    for (let k = 0; k < 5; k++) {
      const r = R * (0.45 + rand() * 0.4);
      const a = (rand() * 2 - 1) * half * 0.8;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, w = R * (0.12 + rand() * 0.16);
      const cloud = ctx.createRadialGradient(x, y, 0, x, y, w);
      const tone = k % 2 ? "255,255,255" : "24,8,48";
      cloud.addColorStop(0, `rgba(${tone},0.13)`);
      cloud.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = cloud;
      ctx.fillRect(x - w, y - w, 2 * w, 2 * w);
    }
    ctx.lineCap = "round";
    const reams = Math.min(46, Math.max(8, Math.round(wide / (3.4 * u))));
    const lean = (rand() - 0.5) * 0.5;
    for (let k = 0; k < reams; k++) {
      const x0 = R * (0.38 + rand() * 0.4);
      const y0 = (rand() * 2 - 1) * Math.sin(Math.min(half, 1.5)) * R * 0.9;
      const len = R * (0.14 + rand() * 0.34);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(x0 + len * 0.35, y0 + lean * len * 0.35 + (rand() - 0.5) * 9 * u, x0 + len * 0.7, y0 + lean * len * 0.7 + (rand() - 0.5) * 9 * u, x0 + len, y0 + lean * len);
      ctx.lineWidth = (0.5 + rand() * 1.5) * u;
      ctx.strokeStyle = rand() < 0.66 ? `rgba(255,255,255,${(0.07 + rand() * 0.12).toFixed(3)})` : `rgba(20,6,44,${(0.05 + rand() * 0.09).toFixed(3)})`;
      ctx.stroke();
    }
    // and its seeds
    const seeds = Math.min(18, Math.round(wide / (10 * u)));
    for (let k = 0; k < seeds; k++) {
      const r = R * (0.42 + rand() * 0.42);
      const a = (rand() * 2 - 1) * half * 0.92;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, (0.5 + rand() * 1.1) * u, 0, TAU);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fill();
    }

    // the petal: paler glass round the hub
    sector(ctx, 0, R * PETAL, -half, half);
    ctx.fillStyle = "rgba(255,255,255,0.3)";
    ctx.fill();

    // the border: one little pane per percent
    const panes = Math.max(1, Math.round((half * 2 * 100) / TAU));
    const step = (half * 2) / panes;
    for (let k = 0; k < panes; k++) {
      const a0 = -half + k * step;
      sector(ctx, R * BORDER, R, a0, a0 + step);
      const lift = [0.42, -0.2, 0.16, -0.06, 0.3, -0.28, 0.06][Math.floor(rand() * 7)];
      ctx.fillStyle = lift > 0 ? `rgba(255,255,255,${lift})` : `rgba(12,4,34,${-lift})`;
      ctx.fill();
    }

    // the glass is darker along the lead that holds it
    for (const [w, a] of [[17, 0.07], [10, 0.1], [5.5, 0.16]] as const) {
      ctx.strokeStyle = `rgba(14,6,30,${a})`;
      ctx.lineWidth = w * u;
      sector(ctx, R * PETAL, R * BORDER, -half, half);
      ctx.stroke();
      sector(ctx, 0, R * PETAL, -half, half);
      ctx.stroke();
    }

    // the lead of the border
    if (step * R > 3.4 * u) {
      ctx.beginPath();
      for (let k = 1; k < panes; k++) {
        const a = -half + k * step;
        ctx.moveTo(Math.cos(a) * R * BORDER, Math.sin(a) * R * BORDER);
        ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      }
      ctx.strokeStyle = LEAD;
      ctx.lineWidth = Math.max(0.8, 1.5 * u);
      ctx.stroke();
    }
  });
}

function paintRim(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry, pins: readonly number[]) {
  const { center, faceR: R, radius, rimW, scale: u } = g;
  ctx.save();
  ctx.translate(center, center);

  // the round leads, and a glint along every lead
  for (const r of [R * PETAL, R * BORDER]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.strokeStyle = LEAD;
    ctx.lineWidth = 3.4 * u;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.26)";
    ctx.lineWidth = Math.max(0.6, 0.9 * u);
    ctx.stroke();
  }
  spokes(ctx, slices, R * 0.2, R);
  ctx.strokeStyle = "rgba(255,255,255,0.26)";
  ctx.lineWidth = Math.max(0.6, 0.9 * u);
  ctx.stroke();

  // the stone: a moulding in three steps, cut in blocks
  const stone = ctx.createRadialGradient(0, 0, R, 0, 0, radius);
  for (const [at, tone] of [
    [0, "#8d877b"], [0.09, "#b9b3a6"], [0.2, "#f6f4ee"], [0.3, "#e9e5dc"], [0.33, "#bfb9ac"],
    [0.37, "#f9f8f4"], [0.8, "#efece4"], [0.84, "#cbc5b8"], [0.88, "#faf9f6"], [1, "#c9c3b6"],
  ] as const) stone.addColorStop(at, tone);
  ctx.beginPath();
  ctx.arc(0, 0, R + rimW / 2, 0, TAU);
  ctx.strokeStyle = stone;
  ctx.lineWidth = rimW;
  ctx.stroke();
  const rand = rng(41);
  const blocks = 20;
  ctx.lineCap = "butt";
  for (let k = 0; k < blocks; k++) {
    const a = (k / blocks) * TAU + 0.02;
    // each block a shade of its own
    ctx.beginPath();
    ctx.arc(0, 0, R + rimW / 2, a, a + TAU / blocks);
    ctx.strokeStyle = rand() < 0.5 ? `rgba(96,88,72,${(rand() * 0.07).toFixed(3)})` : `rgba(255,255,255,${(rand() * 0.18).toFixed(3)})`;
    ctx.lineWidth = rimW;
    ctx.stroke();
    // the joint, and the light on its edge
    for (const [shift, tone] of [[0, "rgba(74,66,50,0.42)"], [1.1 * u, "rgba(255,255,255,0.7)"]] as const) {
      const c = Math.cos(a), t = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(c * (R + rimW * 0.14) - t * shift, t * (R + rimW * 0.14) + c * shift);
      ctx.lineTo(c * radius - t * shift, t * radius + c * shift);
      ctx.strokeStyle = tone;
      ctx.lineWidth = Math.max(0.6, 0.8 * u);
      ctx.stroke();
    }
  }
  // the lead that seals the glass in the stone
  ctx.beginPath();
  ctx.arc(0, 0, R + 0.6 * u, 0, TAU);
  ctx.strokeStyle = LEAD;
  ctx.lineWidth = 4 * u;
  ctx.stroke();
  ctx.restore();

  // the pins: lead studs set in the stone
  const p = 3.6 * u;
  for (let k = 0; k < pins.length; k += 2) {
    const x = pins[k], y = pins[k + 1];
    const ball = ctx.createRadialGradient(x, y, 0, x, y, p);
    ball.addColorStop(0, "#6d6a78");
    ball.addColorStop(1, LEAD);
    ctx.beginPath();
    ctx.arc(x, y, p, 0, TAU);
    ctx.fillStyle = ball;
    ctx.fill();
  }
}

export const VITRAIL: WheelSkin = {
  id: "vitrail-1",
  paintUnder,
  paintRim,
  rimWidth: 25,
  labelInset: 29,
  divider: { color: LEAD, width: 4.4 },
  ink: { onDark: "#ffffff", onLight: "#1a1420" },
  halo: { onDark: "rgba(16,6,34,0.62)", onLight: "rgba(255,255,255,0.7)", blur: 5 },
};
