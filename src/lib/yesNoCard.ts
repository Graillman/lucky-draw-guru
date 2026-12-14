// The verdict card of the yes or no wheel: an image drawn in the browser
// (canvas), to save or to share. Nothing is sent anywhere: the picture is made
// from what is on the page, on the visitor's device.
//
// 1080 x 1350 (4:5, the tallest picture feeds and chats show whole). Above,
// the paint of the answer with "The wheel says", the question (ONLY when the
// visitor asked for it: a question can be personal) and the answer in very
// large type; below, on white, the site's name and the date.
import type { Answer } from "@/lib/yesNoDraw";

export const CARD_W = 1080;
export const CARD_H = 1350;
const STRIP = 190;

export interface VerdictCard {
  answer: Answer;
  /** The answer as printed (capitals), in the page's language. */
  word: string;
  /** "The wheel says", in the page's language. */
  kicker: string;
  /** The question, or nothing when it stays private. */
  question?: string;
  /** The date, already written the way the language writes it. */
  date: string;
  site: string;
}

/** The paints of the answer card (styles/yesno.css): [background, text]. */
const PAINT: Record<Answer, [string, string]> = {
  yes: ["#14805b", "#ffffff"],
  no: ["#cc3b27", "#ffffff"],
  maybe: ["#f4b72f", "#1d1b22"],
};
const WHEEL = ["#178f66", "#e0452f", "#f4b72f", "#2d5cc8"];
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

/** Breaks a text into lines no wider than `max`; the last line allowed ends with an ellipsis. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= max || !line) { line = next; continue; }
    lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && ctx.measureText(`${last}…`).width > max) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last.trimEnd()}…`;
  return kept;
}

/**
 * Draws the card on `canvas`. `wheelFont` is the family of the wheel's
 * letters (the page's --wheel-font); it must be loaded before the call.
 */
export function drawVerdictCard(canvas: HTMLCanvasElement, card: VerdictCard, wheelFont: string): void {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const [paint, ink] = PAINT[card.answer];
  const top = CARD_H - STRIP;

  // The paint, a little deeper toward the strip, and the ghost of a wheel behind the word.
  const fade = ctx.createLinearGradient(0, 0, 0, top);
  fade.addColorStop(0.35, paint);
  fade.addColorStop(1, card.answer === "maybe" ? "#e9aa1f" : card.answer === "yes" ? "#0f6b4b" : "#b03120");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, CARD_W, top);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CARD_W, top);
  ctx.clip();
  ctx.fillStyle = card.answer === "maybe" ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.055)";
  const cx = CARD_W / 2;
  const cy = top * 0.56;
  for (let i = 0; i < 8; i += 2) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 1400, (i * Math.PI) / 4 + 0.2, ((i + 1) * Math.PI) / 4 + 0.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // The three parts, measured first, then set in the middle of the paint.
  const kickerSize = 40;
  const questionSize = 60;
  const questionLead = 76;
  ctx.font = `700 ${questionSize}px ${SANS}`;
  const question = card.question ? wrap(ctx, card.question, CARD_W - 180, 4) : [];
  let wordSize = 440;
  ctx.font = `800 ${wordSize}px ${wheelFont}`;
  const wide = ctx.measureText(card.word).width;
  if (wide > CARD_W - 150) wordSize = Math.floor((wordSize * (CARD_W - 150)) / wide);
  const wordCap = wordSize * 0.74;
  const gapAfterKicker = question.length ? 56 : 84;
  const gapAfterQuestion = 70;
  const height = kickerSize + gapAfterKicker + (question.length ? question.length * questionLead - (questionLead - questionSize) + gapAfterQuestion : 0) + wordCap;
  let y = Math.max(70, (top - height) / 2) + kickerSize;

  ctx.font = `700 ${kickerSize}px ${SANS}`;
  const kicker = card.kicker.toLocaleUpperCase();
  // (letter-spaced by hand: canvas letterSpacing is not everywhere yet)
  const spaced = kicker.split("").join("  ");
  ctx.fillText(spaced, cx, y);
  y += gapAfterKicker;

  if (question.length) {
    ctx.font = `700 ${questionSize}px ${SANS}`;
    for (const line of question) {
      y += questionSize;
      ctx.fillText(line, cx, y);
      y += questionLead - questionSize;
    }
    y += gapAfterQuestion - (questionLead - questionSize);
  }

  ctx.font = `800 ${wordSize}px ${wheelFont}`;
  if (card.answer !== "maybe") {
    ctx.fillStyle = "rgba(0,0,0,0.16)";
    ctx.fillText(card.word, cx, y + wordCap + wordSize * 0.03);
    ctx.fillStyle = ink;
  }
  ctx.fillText(card.word, cx, y + wordCap);

  // The strip: who made the picture, and when.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, top, CARD_W, STRIP);
  const mid = top + STRIP / 2;
  const r = 36;
  const wx = 70 + r;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(wx, mid);
    ctx.arc(wx, mid, r, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
    ctx.closePath();
    ctx.fillStyle = WHEEL[i % WHEEL.length];
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(wx, mid, r, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#17171f";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(wx, mid, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#17171f";
  ctx.font = `700 40px ${SANS}`;
  ctx.fillText(card.site, wx + r + 26, mid + 2);
  ctx.textAlign = "right";
  ctx.fillStyle = "#55555c";
  ctx.font = `500 34px ${SANS}`;
  ctx.fillText(card.date, CARD_W - 70, mid + 2);
}

/** The card as a PNG file. */
export function cardFile(canvas: HTMLCanvasElement, name: string): Promise<File | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob ? new File([blob], name, { type: "image/png" }) : null), "image/png");
    } catch {
      resolve(null);
    }
  });
}
