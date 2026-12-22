import type { WheelGeometry, WheelSkin, WheelSlice } from "@/components/SpinningWheel";

// The sober look: a white dial and one colour. The slices are eight tones of
// blue, dark and light in turn, cut apart by a line of air; the names are in
// the device's own face. The edge of the dial stays bare; once the odds are
// shown it becomes a scale: a hundred marks, one per percent, so that a slice
// is as long as its number says. Painted once into the wheel's bitmaps
// (SpinningWheel, `skin`): it costs nothing per frame.

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Dark and light in turn: white is read on the dark tones (4.5:1 and more), ink on the light ones. The same in weighted-looks.css (--s1 to --s8). */
export const SOBRE_COLORS = ["#2c70bd", "#c2dbf5", "#1d4f8c", "#8db9e6", "#3b79ad", "#d3e2f0", "#17406f", "#a9caec"];

/** The slices, cut apart: what shows between them is the dial, white or dark with the page (.wheel-disc). */
function paintUnder(ctx: Ctx, slices: readonly WheelSlice[], g: WheelGeometry) {
  if (slices.length < 2) return;
  ctx.save();
  ctx.translate(g.center, g.center);
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  for (const s of slices) {
    const a = s.startAngle - TAU / 4;
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * (g.faceR + 2), Math.sin(a) * (g.faceR + 2));
  }
  ctx.strokeStyle = "#000";
  ctx.lineWidth = Math.max(1, (slices.length > 40 ? 1 : 3) * g.scale);
  ctx.stroke();
  ctx.restore();
}

/** Odds shown: the hundred marks, longer at 5 and at 10. (Greys of 3:1 and more on the white dial and on the dark one.) */
function paintRim(ctx: Ctx, _slices: readonly WheelSlice[], g: WheelGeometry) {
  if (!g.percent) return;
  const { center, faceR: R, rimW, scale } = g;
  ctx.save();
  ctx.translate(center, center);
  for (const [every, not, reach, width, grey] of [[1, 5, 0.55, 1.25, "#85858f"], [5, 10, 0.68, 1.25, "#85858f"], [10, 0, 0.82, 2.1, "#73737d"]] as const) {
    ctx.beginPath();
    for (let k = 0; k < 100; k += every) {
      if (not && k % not === 0) continue;
      const a = (k / 100) * TAU - TAU / 4;
      const x = Math.cos(a), y = Math.sin(a);
      ctx.moveTo(x * (R + rimW * 0.26), y * (R + rimW * 0.26));
      ctx.lineTo(x * (R + rimW * reach), y * (R + rimW * reach));
    }
    ctx.strokeStyle = grey;
    ctx.lineWidth = Math.max(0.8, width * scale);
    ctx.stroke();
  }
  ctx.restore();
}

export const SOBRE: WheelSkin = {
  id: "sobre-2",
  paintUnder,
  paintRim,
  flat: true,
  rimWidth: 17,
  labelInset: 16,
  labelMax: 0.15,
  // (the page's own face: system.css, --sans)
  font: { family: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI Variable Text', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif", weight: 600, chance: 500 },
  divider: { color: "transparent", width: 0 },
  ink: { onDark: "#ffffff", onLight: "#1d1d1f" },
};
