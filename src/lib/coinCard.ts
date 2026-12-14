// The coin's result as an image, 1080 x 1350, in the house style of the
// winner's card (lib/shareCard.ts, whose parts it uses): the pale wall, the
// green felt mat of the page with the coin on it, showing the side that came
// up, drawn from the page's own paths (lib/coinArt.ts: the laureate profile
// for heads, the 1 between laurels for tails), and a ticket lying on the
// lower part of the felt: the game's name on its striped banner, then
//  - one flip: the side's name in very large type, and the call with whether
//    it was right, when there was one;
//  - a series (10, 100, 1 000 flips): both counts, the tag of the fair range
//    (inside or outside), and the sentence that says what that range is;
// then, on the stub, the date, the time and the site's name.
//
// Drawn in the visitor's browser, only when the visitor asks for it; nothing
// is uploaded. Pure: it draws on the canvas it is given and returns where it
// put things, for the tests.
import {
  BANNER_H, BOTTOM, CARD_H, CARD_W, CREAM, INK, PAD, SANS, SERIF, STUB_H, TAU, TICKET_W, TOP,
  clampLines, drawBanner, drawBannerText, drawFacts, drawPaper, drawSite, drawTear, font, paintWall,
  rgbOf, setSpacing, spaced, textRecorder, width, wrap,
  type CardFact, type CardText, type Ctx, type Put, type TicketBox,
} from "@/lib/shareCard";
import {
  BRANCH_LEAVES, BROW, DEEP, EAR, EYE, HAIR, HEAD, INK as COIN_INK, JAW, LEAF, LEAVES, MOUTH, NOSTRIL, RIBBON, STEMS, STRANDS, WREATH,
} from "@/lib/coinArt";

export type CoinSide = "heads" | "tails";

export interface CoinCard {
  kind: "coin";
  /** The page's language (BCP 47): capitals, number formats, line breaks. */
  lang: string;
  /** The banner: the game's name ("Pile ou face"). */
  banner: string;
  /** The side the coin shows, and the coin's own word for it, along its top ("FACE"). */
  side: CoinSide;
  coinLabel: string;
  /** One flip: the side's name, very large ("FACE"). */
  word?: string;
  /** The call, when there was one: "Votre pari", "Face", "Bien vu !", and whether it was right. */
  call?: { label: string; side: string; verdict: string; won: boolean };
  /** A series: both counts ("FACE 53 · PILE 47"), the tag ("100 lancers · dans la fourchette"), inside the fair range or not, the range in a sentence. */
  series?: { counts: string; tag: string; fair: boolean; band?: string };
  facts: CardFact[];
  site: string;
}

export interface CoinLayout {
  kind: "coin";
  /** The felt and the coin on it. */
  felt: { cx: number; cy: number; r: number };
  coin: { cx: number; cy: number; r: number; side: CoinSide };
  ticket: { x: number; y: number; w: number; h: number };
  /** Points of the picture and the paint each must show: the felt, the banner, the tag of the call or of the range. */
  swatches: { what: string; x: number; y: number; color: string }[];
  texts: CardText[];
}

// The felt (styles/system.css, .cf-mat) and its shading.
const FELT = ["#2a8661", "#1d6b4b", "#14523a"];
const FELT_RIM = "#24212b";
/** The banner: the felt's green, deep enough for cream letters (7:1). */
const BANNER_BAR = "#1d6b4b";
/** The tag of a call won, or of a count inside the range: the site's jade; outside the range: marigold. */
const JADE = "#178f66";
const MARIGOLD = "#f4b72f";
/** A call missed: a quiet grey tag. */
const QUIET = "#ececf1";
/** The ticket never rises above this much of the felt's radius under its centre: the coin stays whole. */
const CLEAR = 0.68;
const RM_MAX = 400;
const RM_MIN = 250;

const TOP_GAP = 30;
const FOOT_GAP = 40;
const WORD_MAX = 230;
const COUNT_MAX = 128;
const CALL_SIZE = 34;
const PILL_H = 58;
const BAND_SIZE = 29;
const BAND_LEAD = 40;

// ── The coin, from the page's SVG (components/CoinFaces.tsx), in its 200-unit box ──
const path = (d: string) => new Path2D(d);
/** The head's box, for the relief's gradient (corner to corner, as the SVG's objectBoundingBox). */
const HEAD_BOX = { x0: -40, y0: -46, x1: 40, y1: 53 };

/** Letters along an arc of radius r around (100, 100), centred on `at` (radians): above it (outward) or under it (inward), upright. */
function arcText(ctx: Ctx, text: string, r: number, at: number, spacing: number, outward: boolean) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => width(ctx, ch));
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  // (on top the letters run clockwise, under the coin counter-clockwise: both read from left to right)
  const dir = outward ? 1 : -1;
  let a = at - (dir * total) / 2 / r;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  chars.forEach((ch, i) => {
    const mid = a + (dir * widths[i]) / 2 / r;
    ctx.save();
    ctx.translate(100 + Math.cos(mid) * r, 100 + Math.sin(mid) * r);
    ctx.rotate(mid + (outward ? Math.PI / 2 : -Math.PI / 2));
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    a += (dir * (widths[i] + spacing)) / r;
  });
}

/** One face of the coin, centred on (x, y), `r` from its centre to its rim (the box's 100). */
function drawCoin(ctx: Ctx, side: CoinSide, label: string, x: number, y: number, r: number) {
  const s = r / 100;
  ctx.save();
  ctx.translate(x - 100 * s, y - 100 * s);
  ctx.scale(s, s);
  // the coin's edge under it (the SVG's drop shadow, 3 units down)
  ctx.beginPath();
  ctx.arc(100, 103, 98, 0, TAU);
  ctx.fillStyle = "#6e4b10";
  ctx.fill();
  // the reeded rim
  const rim = ctx.createLinearGradient(2, 2, 198, 198);
  rim.addColorStop(0, "#fbe7a6");
  rim.addColorStop(0.5, "#b9862a");
  rim.addColorStop(1, DEEP);
  ctx.beginPath();
  ctx.arc(100, 100, 98, 0, TAU);
  ctx.fillStyle = rim;
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = DEEP;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let a = 0; a < 360; a += 5) {
    const t = (a * Math.PI) / 180;
    ctx.moveTo(100 + Math.cos(t) * 92, 100 + Math.sin(t) * 92);
    ctx.lineTo(100 + Math.cos(t) * 98, 100 + Math.sin(t) * 98);
  }
  ctx.stroke();
  ctx.restore();
  // the face
  const face = ctx.createRadialGradient(78.88, 68.32, 0, 78.88, 68.32, 140.8);
  face.addColorStop(0, "#fff4c8");
  face.addColorStop(0.35, "#f0cd6a");
  face.addColorStop(0.75, "#c9962f");
  face.addColorStop(1, "#8f6519");
  ctx.beginPath();
  ctx.arc(100, 100, 88, 0, TAU);
  ctx.fillStyle = face;
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = "#a9782a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(100, 100, 80, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = "#fff3c4";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(100.8, 100.8, 79, 0, TAU);
  ctx.stroke();
  ctx.restore();
  // the side's name along the top, the site's name along the bottom
  ctx.save();
  ctx.fillStyle = COIN_INK;
  font(ctx, 800, 14, SERIF);
  arcText(ctx, label, 64, -Math.PI / 2, 3, true);
  ctx.globalAlpha = 0.8;
  font(ctx, 700, 8.5, SERIF);
  arcText(ctx, "★ REALWHEELPICKER ★", 71, Math.PI / 2, 2.2, false);
  ctx.restore();

  if (side === "heads") {
    ctx.save();
    ctx.translate(103, 98);
    const head = path(HEAD);
    // the head in relief: its shadow, the metal, then the details
    ctx.save();
    ctx.translate(1.6, 1.8);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#6e4b10";
    ctx.fill(head);
    ctx.restore();
    const relief = ctx.createLinearGradient(HEAD_BOX.x0, HEAD_BOX.y0, HEAD_BOX.x1, HEAD_BOX.y1);
    relief.addColorStop(0, "#ffefb0");
    relief.addColorStop(0.55, "#e2b453");
    relief.addColorStop(1, "#b58226");
    ctx.fillStyle = relief;
    ctx.fill(head);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = COIN_INK;
    ctx.lineWidth = 2.3;
    ctx.stroke(head);
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#c99532";
    ctx.fill(path(HAIR));
    const line = (d: string, w: number, alpha = 1) => { ctx.globalAlpha = alpha; ctx.lineWidth = w; ctx.stroke(path(d)); };
    line(STRANDS, 1.5, 0.8);
    line(EYE, 1.5);
    line(BROW, 1.3, 0.75);
    line(EAR, 1.6);
    line(JAW, 1.2, 0.4);
    line(MOUTH, 1.3);
    line(NOSTRIL, 1.2);
    line(RIBBON, 2);
    line(WREATH, 1.8);
    ctx.globalAlpha = 1;
    const leaves = path(LEAVES);
    ctx.fillStyle = LEAF;
    ctx.fill(leaves);
    ctx.strokeStyle = DEEP;
    ctx.lineWidth = 1.1;
    ctx.stroke(leaves);
    ctx.translate(-0.9, -0.9);
    ctx.globalAlpha = 0.6;
    ctx.strokeStyle = "#fff0b8";
    ctx.lineWidth = 1.1;
    ctx.stroke(head);
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(100, 100);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = COIN_INK;
    ctx.lineWidth = 1.8;
    ctx.stroke(path(STEMS));
    const leaves = path(BRANCH_LEAVES);
    ctx.fillStyle = LEAF;
    ctx.fill(leaves);
    ctx.strokeStyle = DEEP;
    ctx.lineWidth = 1.1;
    ctx.stroke(leaves);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    font(ctx, 800, 66, SERIF);
    ctx.fillStyle = COIN_INK;
    ctx.fillText("1", 0, 21);
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#fff0b8";
    ctx.fillText("1", -1.2, 19);
    ctx.restore();
  }
  // a soft sheen across the metal
  ctx.save();
  ctx.translate(74, 62);
  ctx.rotate((-28 * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 26, 0, 0, TAU);
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = "#fff9df";
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** The felt mat of the page (.cf-mat), centred on (cx, cy), radius R: the felt, its rim and stitching, the coin's shadow. */
function drawFelt(ctx: Ctx, cx: number, cy: number, R: number) {
  const k = R / 316; // the page's mat is about 633 px wide
  // its shadow on the wall
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 46 * k;
  ctx.shadowOffsetY = 22 * k;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 1, 0, TAU);
  ctx.fillStyle = FELT_RIM;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.clip();
  // the felt: deeper toward the rim, a little light from above
  const felt = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * Math.SQRT2);
  felt.addColorStop(0, FELT[0]);
  felt.addColorStop(0.64, FELT[1]);
  felt.addColorStop(1, FELT[2]);
  ctx.fillStyle = felt;
  ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  const light = ctx.createRadialGradient(cx, cy - 0.2 * R, 0, cx, cy - 0.2 * R, 1.562 * R);
  light.addColorStop(0, "rgba(255,255,255,0.08)");
  light.addColorStop(0.6, "rgba(255,255,255,0)");
  ctx.fillStyle = light;
  ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  // the shade inside the rim, deeper at the top
  ctx.beginPath();
  ctx.rect(cx - 3 * R, cy - 3 * R, 6 * R, 6 * R);
  ctx.arc(cx, cy, R, 0, TAU, true);
  ctx.shadowColor = "rgba(0,0,0,0.38)";
  ctx.shadowBlur = 44 * k;
  ctx.shadowOffsetY = 20 * k;
  ctx.fillStyle = "#000";
  ctx.fill();
  ctx.restore();
  // the brass line, then the lacquered rim
  ctx.beginPath();
  ctx.arc(cx, cy, R - 13 * k, 0, TAU);
  ctx.strokeStyle = "rgba(227,187,92,0.55)";
  ctx.lineWidth = 2 * k;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 6 * k, 0, TAU);
  ctx.strokeStyle = FELT_RIM;
  ctx.lineWidth = 12 * k;
  ctx.stroke();
  // the stitching
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 27 * k, 0, TAU);
  ctx.setLineDash([6 * k, 6 * k]);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2 * k;
  ctx.stroke();
  ctx.restore();
  // the coin's shadow on the felt (.cf-shadow: 62 % of the mat, a little down and right)
  const sx = cx + 0.0496 * R;
  const sy = cy + 0.0744 * R;
  const shadow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 0.62 * R);
  shadow.addColorStop(0, "rgba(0,0,0,0.33)");
  shadow.addColorStop(0.7, "rgba(0,0,0,0.14)");
  shadow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.arc(sx, sy, 0.62 * R, 0, TAU);
  ctx.fill();
}

/** A rounded tag (a pill), centred on (x, y), with its words. Returns its box. */
function pill(ctx: Ctx, text: string, x: number, y: number, size: number, bg: string, fg: string, role: string, put: Put): [number, number, number, number] {
  font(ctx, 700, size, SANS);
  const w = width(ctx, text) + size * 1.2;
  const h = PILL_H;
  // (a stadium: two half circles and the lines between them)
  const r = h / 2;
  ctx.beginPath();
  ctx.arc(x - w / 2 + r, y, r, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.arc(x + w / 2 - r, y, r, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = fg;
  put(text, x, y + size * 0.36, size, role);
  return [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
}

/** Draws the coin's card on `canvas` (resized to 1080 x 1350). The fonts must be loaded first (CARD_FONTS). */
export function drawCoinCard(canvas: HTMLCanvasElement, card: CoinCard): CoinLayout | null {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const { lang } = card;
  const texts: CardText[] = [];
  const put = textRecorder(ctx, texts);
  const cx = CARD_W / 2;
  const inner = TICKET_W - 2 * PAD;
  ctx.direction = "ltr";
  const swatches: CoinLayout["swatches"] = [];

  // ── Measure the ticket first: the felt takes the room left above it ──
  const maxTicket = CARD_H - BOTTOM - (TOP + RM_MIN * (1 + CLEAR) + 30);
  let room = maxTicket - (BANNER_H + TOP_GAP + FOOT_GAP + STUB_H);
  // one flip: the call under the side's name, on one line when it holds on one
  let callOneLine = true;
  let callH = 0;
  const callPair = () => {
    font(ctx, 400, CALL_SIZE, SANS);
    const lw = width(ctx, `${card.call!.label} `);
    font(ctx, 700, CALL_SIZE, SANS);
    return { lw, vw: width(ctx, card.call!.side) };
  };
  if (card.call) {
    const p = callPair();
    font(ctx, 700, CALL_SIZE - 2, SANS);
    const pw = width(ctx, card.call.verdict) + (CALL_SIZE - 2) * 1.2;
    callOneLine = p.lw + p.vw + 28 + pw <= inner;
    callH = 22 + (callOneLine ? PILL_H : CALL_SIZE * 1.4 + 12 + PILL_H);
    room -= callH;
  }
  // a series: the tag, then the range in a sentence (three lines at most)
  let bandLines: string[] = [];
  let seriesH = 0;
  if (card.series) {
    seriesH += 20 + PILL_H;
    if (card.series.band) {
      font(ctx, 500, BAND_SIZE, SANS);
      bandLines = clampLines(ctx, wrap(ctx, card.series.band, inner, lang), 3, inner, lang);
      seriesH += 18 + bandLines.length * BAND_LEAD;
    }
    room -= seriesH;
  }
  // the big words: the side's name, or both counts; as large as one line of the ticket holds
  const big = card.series ? card.series.counts : card.word ?? "";
  const cap = card.series ? COUNT_MAX : WORD_MAX;
  font(ctx, 800, 100, SERIF);
  const unit = Math.max(1, width(ctx, big)) / 100;
  let bigSize = Math.min(cap, (inner * 0.98) / unit);
  font(ctx, 800, bigSize, SERIF);
  let m = ctx.measureText(big);
  const bigH = () => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + bigSize * 0.12;
  if (bigH() > room) {
    bigSize = Math.max(56, (bigSize * room) / bigH());
    font(ctx, 800, bigSize, SERIF);
    m = ctx.measureText(big);
  }
  const wH = bigH();
  const mainH = BANNER_H + TOP_GAP + wH + callH + seriesH + FOOT_GAP;
  const ticketH = mainH + STUB_H;
  const ty = CARD_H - BOTTOM - ticketH;
  const cutY = ty + mainH;
  const tx = (CARD_W - TICKET_W) / 2;
  const ticket: TicketBox = { x: tx, y: ty, w: TICKET_W, h: ticketH, cutY };

  // ── The felt: as large as the room above the ticket allows, the coin whole above the ticket ──
  const R = Math.max(RM_MIN, Math.min(RM_MAX, (ty - TOP - 30) / (1 + CLEAR)));
  const cy = TOP + R + Math.max(0, Math.min(24, ty - 30 - (TOP + R * (1 + CLEAR))));
  const coinR = 0.64 * R;

  // ── The wall, its glow in the coin's brass ──
  paintWall(ctx, cx, cy, R, rgbOf(ctx, "#e3bb5c"));
  drawFelt(ctx, cx, cy, R);
  drawCoin(ctx, card.side, card.coinLabel, cx, cy, coinR * 0.98);

  // ── The ticket ──
  drawPaper(ctx, ticket);
  drawBanner(ctx, ticket, BANNER_BAR, "rgb(0 0 0 / 0.12)");
  drawBannerText(ctx, card.banner, lang, CREAM, cx, ticket, put);
  // (a point of the banner between two of its stripes, above its words: the stripes cross y at
  // x = tx - BANNER_H - 40 + t (BANNER_H + 40) + k step; the gaps lie half a step after them)
  const step = 54 * Math.SQRT2;
  const sy = ty + 20;
  let sx = tx - BANNER_H - 40 + ((ty + BANNER_H + 20 - sy) / (BANNER_H + 40)) * (BANNER_H + 40) + step / 2;
  while (sx < tx + 50) sx += step;
  swatches.push({ what: "banner", x: sx, y: sy, color: BANNER_BAR });

  let y = ty + BANNER_H + TOP_GAP;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  font(ctx, 800, bigSize, SERIF);
  setSpacing(ctx, spaced(lang) ? 0.01 : 0, bigSize);
  ctx.fillStyle = INK;
  put(big, cx, y + bigSize * 0.06 + m.actualBoundingBoxAscent, bigSize, card.series ? "counts" : "word");
  setSpacing(ctx, 0, bigSize);
  y += wH;

  if (card.call) {
    const call = card.call;
    const p = callPair();
    font(ctx, 700, CALL_SIZE - 2, SANS);
    const pw = width(ctx, call.verdict) + (CALL_SIZE - 2) * 1.2;
    y += 22;
    const rowW = callOneLine ? p.lw + p.vw + 28 + pw : p.lw + p.vw;
    let x = cx - rowW / 2;
    const lineY = y + (callOneLine ? PILL_H / 2 : CALL_SIZE * 0.7) + CALL_SIZE * 0.36;
    ctx.textAlign = "left";
    font(ctx, 400, CALL_SIZE, SANS);
    ctx.fillStyle = "#55555f";
    put(call.label, x, lineY, CALL_SIZE, "call-label");
    x += p.lw;
    font(ctx, 700, CALL_SIZE, SANS);
    ctx.fillStyle = INK;
    put(call.side, x, lineY, CALL_SIZE, "call");
    const pillY = callOneLine ? y + PILL_H / 2 : y + CALL_SIZE * 1.4 + 12 + PILL_H / 2;
    const px = callOneLine ? x + p.vw + 28 + pw / 2 : cx;
    const bg = call.won ? JADE : QUIET;
    pill(ctx, call.verdict, px, pillY, CALL_SIZE - 2, bg, call.won ? CREAM : INK, "verdict", put);
    swatches.push({ what: "verdict", x: px - pw / 2 + 12, y: pillY, color: bg });
    y += callH - 22;
  }

  if (card.series) {
    const s = card.series;
    y += 20;
    const bg = s.fair ? JADE : MARIGOLD;
    font(ctx, 700, CALL_SIZE - 2, SANS);
    const pw = width(ctx, s.tag) + (CALL_SIZE - 2) * 1.2;
    pill(ctx, s.tag, cx, y + PILL_H / 2, CALL_SIZE - 2, bg, s.fair ? CREAM : INK, "tag", put);
    swatches.push({ what: "tag", x: cx - pw / 2 + 12, y: y + PILL_H / 2, color: bg });
    y += PILL_H;
    if (bandLines.length) {
      y += 18;
      font(ctx, 500, BAND_SIZE, SANS);
      ctx.textAlign = "center";
      ctx.fillStyle = "#55555f";
      for (const line of bandLines) {
        put(line, cx, y + BAND_LEAD * 0.5 + BAND_SIZE * 0.36, BAND_SIZE, "band");
        y += BAND_LEAD;
      }
    }
  }

  // the tear line, then the stub: the date, the site's name
  drawTear(ctx, ticket);
  drawFacts(ctx, card.facts, ticket, cx, false, put);
  drawSite(ctx, card.site, ticket, cx, put);

  return {
    kind: "coin",
    felt: { cx, cy, r: R },
    coin: { cx, cy, r: coinR * 0.98, side: card.side },
    ticket: { x: tx, y: ty, w: TICKET_W, h: ticketH },
    swatches,
    texts,
  };
}

/** The words the card writes in its serif (the fonts to load before drawing). */
export const coinGlyphs = (card: CoinCard) => ({
  bold: [card.banner, card.word ?? "", card.series?.counts ?? "", "1"].join(" "),
  small: `${card.coinLabel} ★ REALWHEELPICKER`,
});
