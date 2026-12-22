import type { WheelGeometry, WheelSlice } from "@/components/SpinningWheel";

// What every look of the percentage wheel draws with. A look is painted once
// into the wheel's bitmaps (SpinningWheel `skin`): it costs nothing per frame.

export type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export const TAU = Math.PI * 2;

/** The same numbers on every visit: a texture never changes from one draw to the next. */
export function rng(seed: number): () => number {
  let a = (seed * 0x9e3779b1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A ring sector between two radii and two angles, as the current path. */
export function sector(ctx: Ctx, r0: number, r1: number, a0: number, a1: number) {
  ctx.beginPath();
  ctx.arc(0, 0, r1, a0, a1);
  if (r0 > 0) ctx.arc(0, 0, r0, a1, a0, true);
  else ctx.lineTo(0, 0);
  ctx.closePath();
}

/** Calls `paint` in each slice's own space: the hub at 0, the middle of the slice along +x, clipped to the slice. */
export function eachSlice(
  ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry,
  paint: (slice: WheelSlice, half: number, i: number) => void,
) {
  ctx.save();
  ctx.translate(g.center, g.center);
  slices.forEach((slice, i) => {
    const half = (slice.endAngle - slice.startAngle) / 2;
    if (half <= 0) return;
    ctx.save();
    ctx.rotate((slice.startAngle + slice.endAngle) / 2 - Math.PI / 2);
    if (half < Math.PI - 1e-6) { sector(ctx, 0, g.faceR, -half, half); ctx.clip(); }
    paint(slice, half, i);
    ctx.restore();
  });
  ctx.restore();
}

/** Lines between the slices, from `r0` to `r1`, in the wheel's space (the hub at 0). */
export function spokes(ctx: Ctx, slices: readonly WheelSlice[], r0: number, r1: number) {
  ctx.beginPath();
  if (slices.length < 2) return;
  for (const s of slices) {
    const a = s.startAngle - Math.PI / 2;
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
  }
}
