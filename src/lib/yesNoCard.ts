// The verdict card of the yes or no wheel: the answer as an image, 1080 x 1350,
// in the house style of the winner's card (lib/shareCard.ts, whose parts it
// uses): the pale wall, the yes or no wheel as it stopped with its flapper on
// the answer, and a ticket lying on its lower part. The ticket is painted like
// the page's answer card, in the answer's colour (green YES, red NO, amber
// MAYBE, the colours of the slices): the game's name on its striped banner,
// the question when one was asked, "The wheel says", the answer in very large
// type, the score of a best of three; then, on the stub, the date and the
// site's name.
//
// Drawn in the visitor's browser, only when the visitor asks for it: the
// question never leaves the device (lib/shareCard.ts says how). Pure: it draws
// on the canvas it is given and returns where it put things, for the tests.
import {
  BANNER_H, BOTTOM, CARD_H, CARD_W, CLEAR, PAD, R_MAX, R_MIN, SANS, SERIF, STUB_H, TICKET_W, TOP,
  clampLines, drawBanner, drawBannerText, drawFacts, drawPaper, drawSite, drawTear, drawWheel, font,
  paintWall, restingAngle, rgbOf, setSpacing, spaced, textRecorder, width, wrap,
  type CardFact, type CardText, type CardWheel, type RGB, type TicketBox,
} from "@/lib/shareCard";

export interface VerdictCard {
  kind: "verdict";
  /** The page's language (BCP 47): capitals, line breaks. */
  lang: string;
  /** The banner: the game's name ("Oui ou non"). */
  banner: string;
  /** The answer card's paint, and the ink on it (styles/yesno.css: --ynw-yes, --on-c…). */
  paint: string;
  ink: string;
  /** "The wheel says", over the answer. */
  kicker: string;
  /** The question, as typed; left out when none was asked. */
  question?: string;
  /** The answer, in capitals, as the wheel paints it ("PEUT-ÊTRE"). */
  word: string;
  /** A best of three: "2–1 · Best of 3". */
  score?: string;
  facts: CardFact[];
  site: string;
  /** The wheel as it stopped. Left out: the ticket alone. */
  wheel?: CardWheel;
}

export interface VerdictLayout {
  kind: "verdict";
  wheel: { cx: number; cy: number; r: number; faceR: number; rotation: number } | null;
  /** The flapper's tip and a point just inside it, on the slice under it. */
  tip: { x: number; y: number } | null;
  probe: { x: number; y: number } | null;
  /** The colour of the slice under the pointer, and every paint of the wheel. */
  winColor: string;
  paints: string[];
  /** A point of the painted ticket, beside the answer, and the paint it shows. */
  body: { x: number; y: number; color: string };
  ticket: { x: number; y: number; w: number; h: number };
  texts: CardText[];
}

// The ticket's blocks: sizes in px of the card.
const Q_SIZE = 46;
const Q_LEAD = 58;
const KICK_SIZE = 30;
const KICK_LEAD = 44;
const WORD_MAX = 300;
const SCORE_SIZE = 40;
const SCORE_LEAD = 58;
const TOP_GAP = 34;
const FOOT_GAP = 40;

const hex = (rgb: RGB) => `#${rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")}`;
/** `rgb` moved toward `to` by `t` (0: itself, 1: `to`). */
const toward = (rgb: RGB, to: RGB, t: number): RGB => rgb.map((v, i) => v + (to[i] - v) * t) as RGB;
/** The same colour, seen through `alpha` of it. */
const withAlpha = (rgb: RGB, alpha: number) => `rgba(${rgb.map(Math.round).join(",")},${alpha})`;

/** At most `maxLines` lines; the last one kept ends with an ellipsis after its last whole word when text is left over. */
function clampWords(ctx: CanvasRenderingContext2D, lines: string[], maxLines: number, max: number, lang: string): string[] {
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  const last = kept[maxLines - 1];
  const cut = clampLines(ctx, [...kept, lines.slice(maxLines).join(" ")], maxLines, max, lang)[maxLines - 1];
  // (back to the last space, when the line has one and keeps more than half its words)
  const space = cut.lastIndexOf(" ", cut.length - 2);
  kept[maxLines - 1] = space > last.length / 2 ? `${cut.slice(0, space).replace(/[\s,;:–—-]+$/u, "")}…` : cut;
  return kept;
}

/** Draws the verdict card on `canvas` (resized to 1080 x 1350). The fonts must be loaded first (CARD_FONTS). */
export function drawVerdictCard(canvas: HTMLCanvasElement, card: VerdictCard): VerdictLayout | null {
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

  // (the colours are read before anything is painted: an unusual syntax is read from a pixel)
  const paintRgb = rgbOf(ctx, card.paint);
  const inkRgb = rgbOf(ctx, card.ink);
  const light = inkRgb[0] + inkRgb[1] + inkRgb[2] > 384;
  const sliceRgbs = card.wheel ? card.wheel.slices.map((s) => rgbOf(ctx, s.color)) : [];
  const won = card.wheel?.slices[card.wheel.index];
  const glowRgb = won ? rgbOf(ctx, won.color) : paintRgb;

  // ── Measure the ticket first: the wheel takes the room left above it ──
  const maxTicket = card.wheel ? CARD_H - BOTTOM - (TOP + R_MIN * (1 + CLEAR) + 30) : CARD_H - 2 * TOP;
  let room = maxTicket - (BANNER_H + TOP_GAP + KICK_LEAD + FOOT_GAP + STUB_H);
  // the question, as typed: three lines, or four a little smaller, before it is cut
  const asked = card.question?.trim() ?? "";
  let qSize = Q_SIZE;
  let qLead = Q_LEAD;
  font(ctx, 600, qSize, SANS);
  let question = asked ? wrap(ctx, asked, inner, lang) : [];
  if (question.length > 3) {
    qSize = 40;
    qLead = 50;
    font(ctx, 600, qSize, SANS);
    question = clampWords(ctx, wrap(ctx, asked, inner, lang), 4, inner, lang);
  }
  const qH = question.length ? question.length * qLead + 14 : 0;
  room -= qH;
  const scoreH = card.score ? SCORE_LEAD + 4 : 0;
  room -= scoreH;
  // the answer: as large as one line of the ticket holds, 300 px at most
  font(ctx, 800, 100, SERIF);
  const unit = Math.max(1, width(ctx, card.word)) / 100;
  let wordSize = Math.min(WORD_MAX, (inner * 0.98) / unit);
  font(ctx, 800, wordSize, SERIF);
  let m = ctx.measureText(card.word);
  // (from the top of an accent to the foot of the letters, and a little air)
  const wordH = () => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + wordSize * 0.16;
  if (wordH() > room) {
    wordSize = Math.max(90, (wordSize * room) / wordH());
    font(ctx, 800, wordSize, SERIF);
    m = ctx.measureText(card.word);
  }
  const wH = wordH();
  const mainH = BANNER_H + TOP_GAP + qH + KICK_LEAD + wH + scoreH + FOOT_GAP;
  const ticketH = mainH + STUB_H;
  const ty = card.wheel ? CARD_H - BOTTOM - ticketH : Math.round((CARD_H - ticketH) / 2);
  const cutY = ty + mainH;
  const tx = (CARD_W - TICKET_W) / 2;
  const ticket: TicketBox = { x: tx, y: ty, w: TICKET_W, h: ticketH, cutY };

  // ── The wheel: as large as the room above the ticket allows ──
  let R = 0;
  let cy = ty / 2;
  if (card.wheel) {
    R = Math.max(R_MIN, Math.min(R_MAX, (ty - TOP - 30) / (1 + CLEAR), (CARD_W - 30 - CARD_W / 2) / 1.12));
    cy = TOP + R + Math.max(0, Math.min(24, ty - 30 - (TOP + R * (1 + CLEAR))));
  }

  // ── The wall, its glow in the answer's colour ──
  paintWall(ctx, cx, card.wheel ? cy : ty + mainH / 2, card.wheel ? R : TICKET_W / 2, glowRgb);
  let wheel: ReturnType<typeof drawWheel> | null = null;
  let rotation = 0;
  if (card.wheel) {
    rotation = restingAngle(card.wheel);
    wheel = drawWheel(ctx, card.wheel, sliceRgbs, cx, cy, R, rotation, lang, false, texts);
  }

  // ── The ticket: painted in the answer's colour, a little deeper toward the tear (the answer card's) ──
  drawPaper(ctx, ticket);
  const body = ctx.createLinearGradient(0, ty + BANNER_H, 0, cutY);
  body.addColorStop(0, card.paint);
  body.addColorStop(0.4, card.paint);
  body.addColorStop(1, hex(toward(paintRgb, [0, 0, 0], 0.14)));
  // the banner: the paint, deeper, striped away from its text
  const bar = hex(toward(paintRgb, [0, 0, 0], light ? 0.16 : 0.12));
  drawBanner(ctx, ticket, bar, light ? "rgb(0 0 0 / 0.12)" : "rgb(255 255 255 / 0.2)", BANNER_H, body);
  drawBannerText(ctx, card.banner, lang, card.ink, cx, ticket, put);

  // the question, "The wheel says", the answer, the score: centred, one under the other
  let y = ty + BANNER_H + TOP_GAP;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  if (question.length) {
    font(ctx, 600, qSize, SANS);
    ctx.fillStyle = withAlpha(inkRgb, 0.95);
    for (const line of question) {
      put(line, cx, y + qLead * 0.5 + qSize * 0.36, qSize, "question");
      y += qLead;
    }
    y += 14;
  }
  const kicker = card.kicker.toLocaleUpperCase(lang);
  font(ctx, 700, KICK_SIZE, SANS);
  setSpacing(ctx, spaced(lang) ? 0.16 : 0, KICK_SIZE);
  ctx.fillStyle = withAlpha(inkRgb, light ? 0.86 : 0.8);
  // (the letter spacing is added after each letter: the line moves back by half of one)
  put(kicker, cx + (spaced(lang) ? KICK_SIZE * 0.08 : 0), y + KICK_LEAD * 0.5 + KICK_SIZE * 0.36, KICK_SIZE, "kicker");
  setSpacing(ctx, 0, KICK_SIZE);
  y += KICK_LEAD;

  // the answer: its accent and its letters in the room measured for them
  font(ctx, 800, wordSize, SERIF);
  setSpacing(ctx, spaced(lang) ? 0.02 : 0, wordSize);
  const base = y + wordSize * 0.08 + m.actualBoundingBoxAscent;
  if (light) {
    // the slight shadow under the word of the answer card
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillText(card.word, cx, base + wordSize * 0.03);
  }
  ctx.fillStyle = card.ink;
  put(card.word, cx, base, wordSize, "word");
  setSpacing(ctx, 0, wordSize);
  y += wH;
  if (card.score) {
    font(ctx, 700, SCORE_SIZE, SANS);
    ctx.fillStyle = withAlpha(inkRgb, 0.92);
    put(card.score, cx, y + 4 + SCORE_LEAD * 0.5 + SCORE_SIZE * 0.36, SCORE_SIZE, "score");
  }

  // the tear line, then the stub: the date, the site's name
  drawTear(ctx, ticket);
  drawFacts(ctx, card.facts, ticket, cx, false, put);
  drawSite(ctx, card.site, ticket, cx, put);

  // a point of the paint beside the answer, clear of its letters (left of the word, where the gradient still holds the paint)
  const wordBox = texts.find((t) => t.role === "word")?.box ?? [cx, base, cx, base];
  const bodyY = Math.min(wordBox[1] + 12, ty + BANNER_H + (mainH - BANNER_H) * 0.4 - 2);
  const bodyPoint = { x: tx + 24, y: Math.max(ty + BANNER_H + 12, bodyY), color: card.paint };

  return {
    kind: "verdict",
    wheel: wheel ? { cx, cy, r: R, faceR: wheel.faceR, rotation } : null,
    tip: wheel ? wheel.tip : null,
    probe: wheel ? wheel.probe : null,
    winColor: won?.color ?? "",
    paints: card.wheel ? [...new Set(card.wheel.slices.map((s) => s.color))] : [],
    body: bodyPoint,
    ticket: { x: tx, y: ty, w: TICKET_W, h: ticketH },
    texts,
  };
}

/** The words the card writes in its serif (the fonts to load before drawing). */
export const verdictGlyphs = (card: VerdictCard) => ({
  bold: [card.banner, card.word].join(" "),
  small: card.wheel ? card.wheel.slices.map((s) => s.pseudo).join(" ") : "",
});
