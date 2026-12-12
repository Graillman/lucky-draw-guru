import type { WheelGeometry, WheelSkin, WheelSlice } from "@/components/SpinningWheel";

// The paint of the Christmas wheel: four enamels (cranberry, cream, pine and
// gold) laid like velvet, each slice lit along its middle, gold lines between
// them, a gold lace along the rim and a fine gold flourish in the corners of
// every slice wide enough to hold one. A slice without a name (the wheel of a
// very small group) carries a gold snowflake or a star instead.
//
// All of it is drawn once into the wheel's bitmaps (SpinningWheel `skin`): it
// turns with the wheel and costs nothing per frame.

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export const NOEL_RED = "#a8192e";
export const NOEL_CREAM = "#f6ecd6";
export const NOEL_PINE = "#15513a";
export const NOEL_GOLD = "#dcaa48";
/** Dark and light paints alternate, so two neighbours never look alike. */
export const NOEL_COLORS = [NOEL_RED, NOEL_CREAM, NOEL_PINE, NOEL_GOLD];

/** The ornament ink that reads on each paint. */
const ORNAMENT: Record<string, string> = {
  [NOEL_RED]: "rgba(250, 214, 132, 0.78)",
  [NOEL_PINE]: "rgba(246, 212, 134, 0.74)",
  [NOEL_CREAM]: "rgba(184, 132, 38, 0.72)",
  [NOEL_GOLD]: "rgba(255, 247, 222, 0.8)",
};

/** A point of the slice, from its radius and its angle to the slice's own axis. */
const at = (r: number, a: number): [number, number] => [r * Math.cos(a), r * Math.sin(a)];

/** A six-armed snowflake with small branches, drawn at the origin. */
function snowflake(ctx: Ctx, r: number, w: number) {
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    const c = Math.cos(a);
    const s = Math.sin(a);
    ctx.moveTo(0, 0);
    ctx.lineTo(c * r, s * r);
    for (const [d, len] of [[0.52, 0.3], [0.78, 0.2]] as const) {
      const bx = c * r * d;
      const by = s * r * d;
      for (const side of [-1, 1]) {
        const b = a + side * 0.95;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(b) * r * len, by + Math.sin(b) * r * len);
      }
    }
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, w * 1.1), 0, Math.PI * 2);
  ctx.fill();
}

/** An eight-pointed star, long and short points in turn, drawn at the origin. */
function star(ctx: Ctx, r: number) {
  ctx.beginPath();
  for (let k = 0; k < 16; k++) {
    const rr = k % 2 ? r * 0.17 : k % 4 === 0 ? r : r * 0.56;
    const a = (k * Math.PI) / 8 - Math.PI / 2;
    if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

/** The flourish of one corner of a slice (`side`: −1 or 1), in the slice's own space (axis = +x). */
function flourish(ctx: Ctx, R: number, half: number, side: number, u: number) {
  // Along the rim, from the corner towards the name, ending in a curl.
  const r1 = R - 17 * u;
  const a0 = side * (half - (9 * u) / r1);
  const a1 = side * Math.max(half * 0.5, half - (62 * u) / r1);
  ctx.beginPath();
  const steps = 10;
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const a = a0 + (a1 - a0) * t;
    // the line dips towards the hub in its middle, like a hanging garland
    const [x, y] = at(r1 - Math.sin(t * Math.PI) * 5.5 * u, a);
    if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const [cx, cy] = at(r1 - 4.2 * u, a1);
  ctx.beginPath();
  ctx.arc(cx, cy, 4.2 * u, 0, Math.PI * 1.55, side < 0);
  ctx.stroke();

  // Along the divider, from the corner towards the hub, ending in a curl.
  const d = 7.5 * u;
  const rA = R - 26 * u;
  const rB = Math.max(R * 0.6, R - 92 * u);
  ctx.beginPath();
  for (let k = 0; k <= steps; k++) {
    const r = rA + (rB - rA) * (k / steps);
    const bow = Math.sin((k / steps) * Math.PI) * 3.5 * u;
    const [x, y] = at(r, side * (half - (d + bow) / r));
    if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const [ex, ey] = at(rB, side * (half - (d + 3.6 * u) / rB));
  ctx.beginPath();
  ctx.arc(ex, ey, 3.6 * u, 0, Math.PI * 1.5, side > 0);
  ctx.stroke();

  // Three beads further in, and a small snowflake where the two lines meet.
  ctx.beginPath();
  for (const [k, size] of [[1, 1.5], [2, 1.15], [3, 0.85]] as const) {
    const r = rB - k * 8.5 * u;
    const [x, y] = at(r, side * (half - (d + 1.5 * u) / r));
    ctx.moveTo(x + size * u, y);
    ctx.arc(x, y, size * u, 0, Math.PI * 2);
  }
  ctx.fill();
  const [sx, sy] = at(R - 33 * u, side * (half - (27 * u) / (R - 33 * u)));
  ctx.save();
  ctx.translate(sx, sy);
  snowflake(ctx, 6.4 * u, Math.max(0.8, 1.05 * u));
  ctx.restore();
}

function paintUnder(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry) {
  const { center, faceR: R, scale: u } = g;
  const n = slices.length;
  ctx.translate(center, center);

  slices.forEach((slice, i) => {
    const half = (slice.endAngle - slice.startAngle) / 2;
    if (half <= 0) return;
    ctx.save();
    // the slice's own space: its middle runs along +x
    ctx.rotate((slice.startAngle + slice.endAngle) / 2 - Math.PI / 2);

    // Velvet: lit along the middle of the slice, darker towards its edges.
    if (n <= 80 && half < Math.PI) {
      const w = R * Math.sin(Math.min(half, Math.PI / 2));
      const sheen = ctx.createLinearGradient(0, -w, 0, w);
      sheen.addColorStop(0, "rgba(52, 22, 6, 0.24)");
      sheen.addColorStop(0.5, "rgba(255, 246, 220, 0.13)");
      sheen.addColorStop(1, "rgba(52, 22, 6, 0.24)");
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, -half, half);
      ctx.closePath();
      ctx.fillStyle = sheen;
      ctx.fill();
    }

    const ink = ORNAMENT[slice.color] ?? "rgba(250, 214, 132, 0.75)";
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const chord = 2 * R * 0.64 * Math.sin(Math.min(half, Math.PI / 2));
    if (!slice.pseudo.trim()) {
      // No name on this slice: a gold snowflake or a star, in turn.
      const size = Math.min(chord * 0.34, R * 0.2);
      if (size >= 6) {
        ctx.save();
        ctx.translate(R * 0.64, 0);
        ctx.rotate(Math.PI / 2);
        if (i % 4 < 2) snowflake(ctx, size, Math.max(1.2, size * 0.085));
        else star(ctx, size * 0.92);
        ctx.restore();
      }
    } else if (half >= 0.235 && n <= 13) {
      // Wide enough: a flourish in each outer corner, around the name.
      ctx.lineWidth = Math.max(0.9, 1.2 * u);
      flourish(ctx, R, half, -1, u);
      flourish(ctx, R, half, 1, u);
    }
    ctx.restore();
  });

  // The face is domed: a touch of light around the hub, shade towards the rim.
  const glow = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 0.5);
  glow.addColorStop(0, "rgba(255, 240, 204, 0.16)");
  glow.addColorStop(1, "rgba(255, 240, 204, 0)");
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();
  const shade = ctx.createRadialGradient(0, 0, R * 0.62, 0, 0, R);
  shade.addColorStop(0, "rgba(38, 14, 4, 0)");
  shade.addColorStop(1, "rgba(38, 14, 4, 0.3)");
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fillStyle = shade;
  ctx.fill();

  // Gold lace along the rim: a fine line and a row of beads, each over a
  // darker twin so that they read on the gold slices too.
  const beads = Math.max(48, Math.min(120, Math.round((R * Math.PI * 2) / (9.5 * u))));
  for (const [dx, color] of [[0.7, "rgba(74, 40, 6, 0.42)"], [0, "#f6d98f"]] as const) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(0.8, 1.05 * u);
    ctx.beginPath();
    ctx.arc(0, dx * u, R - 9.2 * u, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (let k = 0; k < beads; k++) {
      const [x, y] = at(R - 4.9 * u, (k * Math.PI * 2) / beads);
      ctx.moveTo(x + 1.45 * u, y + dx * u);
      ctx.arc(x, y + dx * u, 1.45 * u, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}

export const NOEL_SKIN: WheelSkin = {
  id: "noel-1",
  paintUnder,
  divider: { color: "#f1cf7c", width: 2.3 },
  ink: { onDark: "#fff7e3", onLight: "#2a170d" },
};
