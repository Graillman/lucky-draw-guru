import type { WheelGeometry, WheelSkin, WheelSlice } from "@/components/SpinningWheel";
import { TAU, eachSlice, rng, spokes, type Ctx } from "./tools";

// The cake: to each their slice. A crimped golden crust, a glaze and a topping
// per slice, a row of piped cream along the edge.

/** Raspberry, lemon, blueberry, strawberry cream, pistachio, apricot, chocolate, vanilla. */
export const GATEAU_COLORS = ["#d23359", "#f9d44a", "#5a4a9e", "#f7a8b8", "#8fbe5c", "#f59a3c", "#6e412b", "#fff0cc"];

type Topping = (ctx: Ctx, x: number, y: number, s: number, rand: () => number) => void;

const dot = (ctx: Ctx, x: number, y: number, r: number, color: string) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
};

const TOPPINGS: Topping[] = [
  // a raspberry: a cluster of shining grains
  (ctx, x, y, s) => {
    for (const [dx, dy] of [[0, 0], [0.62, 0.1], [-0.62, 0.05], [0.32, -0.56], [-0.32, -0.56], [0.34, 0.6], [-0.34, 0.58]]) {
      dot(ctx, x + dx * s, y + dy * s, s * 0.4, "#a3123a");
      dot(ctx, x + (dx - 0.1) * s, y + (dy - 0.12) * s, s * 0.14, "rgba(255,210,222,0.85)");
    }
  },
  // a thin round of lemon
  (ctx, x, y, s) => {
    dot(ctx, x, y, s, "#eeb211");
    dot(ctx, x, y, s * 0.86, "#fff8d2");
    ctx.fillStyle = "#fbdc4f";
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, s * 0.74, (k * TAU) / 7 + 0.1, ((k + 1) * TAU) / 7 - 0.1);
      ctx.closePath();
      ctx.fill();
    }
  },
  // a blueberry and its crown
  (ctx, x, y, s) => {
    dot(ctx, x, y, s * 0.86, "#2b2560");
    dot(ctx, x - s * 0.28, y - s * 0.3, s * 0.24, "rgba(196,196,255,0.6)");
    dot(ctx, x + s * 0.1, y + s * 0.08, s * 0.3, "#1a1642");
  },
  // sprinkles
  (ctx, x, y, s, rand) => {
    for (let k = 0; k < 5; k++) {
      const a = rand() * TAU;
      const px = x + (rand() - 0.5) * s * 2.6;
      const py = y + (rand() - 0.5) * s * 2.6;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a) * s * 0.62, py + Math.sin(a) * s * 0.62);
      ctx.strokeStyle = ["#ffffff", "#d23359", "#5a4a9e", "#f9d44a", "#3fa58b"][k];
      ctx.lineWidth = s * 0.27;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  },
  // crushed pistachio
  (ctx, x, y, s, rand) => {
    for (let k = 0; k < 4; k++) {
      const px = x + (rand() - 0.5) * s * 2.2;
      const py = y + (rand() - 0.5) * s * 2.2;
      const w = s * (0.3 + rand() * 0.34);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rand() * TAU);
      ctx.fillStyle = k % 2 ? "#4f7f2c" : "#c9dc8d";
      ctx.fillRect(-w / 2, -w / 3, w, w * 0.66);
      ctx.restore();
    }
  },
  // half an apricot
  (ctx, x, y, s) => {
    dot(ctx, x, y, s, "#e0661a");
    dot(ctx, x - s * 0.08, y - s * 0.08, s * 0.82, "#f8852c");
    dot(ctx, x - s * 0.3, y - s * 0.34, s * 0.26, "rgba(255,240,200,0.85)");
  },
  // a hazelnut
  (ctx, x, y, s) => {
    dot(ctx, x, y, s * 0.78, "#c78a4a");
    dot(ctx, x, y - s * 0.3, s * 0.42, "#ecc791");
    dot(ctx, x - s * 0.2, y - s * 0.36, s * 0.14, "rgba(255,255,255,0.8)");
  },
  // vanilla seeds
  (ctx, x, y, s, rand) => {
    for (let k = 0; k < 7; k++) dot(ctx, x + (rand() - 0.5) * s * 3, y + (rand() - 0.5) * s * 3, s * 0.12, "#5b3a20");
  },
];

function paintUnder(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry) {
  const { faceR: R, scale: u } = g;
  eachSlice(ctx, slices, g, (slice, half, i) => {
    const rand = rng(i + 61);
    const kind = Math.max(0, GATEAU_COLORS.indexOf(slice.color));
    // the glaze: a long soft shine across the slice, deeper along the cut
    const shine = ctx.createRadialGradient(R * 0.55, -R * 0.1, 0, R * 0.55, 0, R * 0.6);
    shine.addColorStop(0, "rgba(255,255,255,0.32)");
    shine.addColorStop(0.5, "rgba(255,255,255,0.08)");
    shine.addColorStop(1, "rgba(60,20,10,0.12)");
    ctx.fillStyle = shine;
    ctx.fillRect(-R, -R, 2 * R, 2 * R);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, R, -half, half);
    ctx.closePath();
    ctx.strokeStyle = "rgba(70,24,10,0.16)";
    ctx.lineWidth = 13 * u;
    ctx.stroke();
    // the topping: along the cream and down the two cuts, clear of the name
    const s = 7.2 * u;
    const arc = half * 2 * R * 0.8;
    const n = Math.min(12, Math.floor(arc / (30 * u)));
    for (let k = 0; k < n; k++) {
      const t = n === 1 ? 0 : (k / (n - 1)) * 2 - 1;
      const a = t * (half - (17 * u) / (R * 0.8));
      if (Math.abs(a) * R * 0.8 < 26 * u) continue;
      const r = R * (0.815 + (rand() - 0.5) * 0.06);
      TOPPINGS[kind](ctx, Math.cos(a) * r, Math.sin(a) * r, s, rand);
    }
    if (half > 0.32) {
      for (const side of [-1, 1]) {
        for (const r of [0.66, 0.52]) {
          const a = side * (half - (17 * u) / (R * r));
          if (Math.abs(a) * R * r < 24 * u) continue;
          TOPPINGS[kind](ctx, Math.cos(a) * R * r, Math.sin(a) * R * r, s * 0.86, rand);
        }
      }
    }
    // the piped cream
    const c = Math.max(1, Math.round((half * 2 * R) / (16.5 * u)));
    const step = (half * 2) / c;
    const cw = Math.min(8.8 * u, step * R * 0.54);
    for (let k = 0; k < c; k++) {
      const a = -half + (k + 0.5) * step;
      const x = Math.cos(a) * (R - 7 * u);
      const y = Math.sin(a) * (R - 7 * u);
      const puff = ctx.createRadialGradient(x - cw * 0.3, y - cw * 0.35, 0, x, y, cw);
      puff.addColorStop(0, "#ffffff");
      puff.addColorStop(0.62, "#fff6e6");
      puff.addColorStop(1, "#e9d3b2");
      ctx.beginPath();
      ctx.arc(x, y, cw, 0, TAU);
      ctx.fillStyle = puff;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, cw * 0.46, 0.4, 0.4 + TAU * 0.72);
      ctx.strokeStyle = "rgba(196,154,102,0.55)";
      ctx.lineWidth = Math.max(0.6, 1 * u);
      ctx.stroke();
    }
  });
}

function paintRim(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry, pins: readonly number[]) {
  const { center, faceR: R, radius, rimW, scale: u } = g;
  ctx.save();
  ctx.translate(center, center);
  // the knife went through here
  spokes(ctx, slices, R * 0.2, R);
  ctx.strokeStyle = "rgba(84,40,18,0.5)";
  ctx.lineWidth = 4.2 * u;
  ctx.stroke();
  ctx.strokeStyle = "#fff4df";
  ctx.lineWidth = 2 * u;
  ctx.stroke();

  // the crust, pinched all around
  const bumps = 44;
  const br = Math.min(rimW * 0.44, (TAU * (radius - rimW * 0.42)) / bumps / 1.74);
  const ring = radius - br;
  const rand = rng(12);
  ctx.beginPath();
  ctx.arc(0, 0, R + (ring - R) / 2 + 1, 0, TAU);
  ctx.strokeStyle = "#cf8f49";
  ctx.lineWidth = ring - R + 3;
  ctx.stroke();
  for (let k = 0; k < bumps; k++) {
    const a = (k / bumps) * TAU;
    const x = Math.cos(a) * ring, y = Math.sin(a) * ring;
    const dough = ctx.createRadialGradient(Math.cos(a) * (ring - br * 0.2), Math.sin(a) * (ring - br * 0.2), br * 0.1, x, y, br * 1.08);
    const bake = rand();
    dough.addColorStop(0, bake < 0.4 ? "#f6cd8c" : "#f0bf78");
    dough.addColorStop(0.6, bake < 0.4 ? "#dfa259" : "#d5954a");
    dough.addColorStop(1, "#a9692c");
    ctx.beginPath();
    ctx.arc(x, y, br * 1.08, 0, TAU);
    ctx.fillStyle = dough;
    ctx.fill();
  }
  for (let k = 0; k < bumps; k++) {
    const a = ((k + 0.5) / bumps) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (R + 2 * u), Math.sin(a) * (R + 2 * u));
    ctx.quadraticCurveTo(Math.cos(a + 0.02) * (R + rimW * 0.4), Math.sin(a + 0.02) * (R + rimW * 0.4), Math.cos(a) * (radius - br * 0.75), Math.sin(a) * (radius - br * 0.75));
    ctx.strokeStyle = "rgba(122,66,22,0.42)";
    ctx.lineWidth = 1.6 * u;
    ctx.stroke();
  }
  // the inner lip, in the shade of the filling
  ctx.beginPath();
  ctx.arc(0, 0, R + 1 * u, 0, TAU);
  ctx.strokeStyle = "rgba(108,56,18,0.55)";
  ctx.lineWidth = 2.6 * u;
  ctx.stroke();
  // a dusting of sugar
  for (let k = 0; k < 150; k++) {
    const a = rand() * TAU;
    const r = R + rimW * (0.1 + rand() * 0.72);
    dot(ctx, Math.cos(a) * r, Math.sin(a) * r, (0.5 + rand() * 0.9) * u, "rgba(255,255,255,0.75)");
  }
  ctx.restore();
  // the pins: blueberries
  for (let k = 0; k < pins.length; k += 2) TOPPINGS[2](ctx, pins[k], pins[k + 1], 6.6 * u, rand);
}

export const GATEAU: WheelSkin = {
  id: "gateau-1",
  paintUnder,
  paintRim,
  rimWidth: 26,
  labelInset: 24,
  divider: { color: "rgba(255,255,255,0)", width: 1 },
  ink: { onDark: "#fffaf0", onLight: "#4a2414" },
  halo: { onDark: "rgba(60,16,10,0.5)", onLight: "rgba(255,250,240,0.8)", blur: 3.6 },
};
