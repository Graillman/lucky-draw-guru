// The result as an image card: 1080 x 1350 (4:5, the tallest picture feeds
// and chats show whole). The wheel as it stopped, drawn from its slices, with
// the flapper on the winner, and the winner's ticket lying on its lower part,
// as the page shows it: the banner in the winning slice's colour, the name in
// very large type, the facts of the draw on the stub, the site's name.
//
// Everything is drawn here, in the visitor's browser, on a canvas: nothing is
// uploaded, and no picture of the page is taken (an SVG loaded as an image
// cannot use the page's web fonts; the canvas draws with them). Pure: it draws
// on the canvas it is given, from the data it is given, and returns where it
// put things (the pointer's tip, every text), which the tests read.
//
// The parts of the card (the wall, the wheel, the ticket's paper, banner, tear
// line, facts and site) are exported: the other cards of the site are drawn
// with them, in the same house style (lib/yesNoCard.ts, the yes or no
// verdict; lib/coinCard.ts, the coin).
import { onTwoLines, type Rows } from "@/lib/twoLines";

export const CARD_W = 1080;
export const CARD_H = 1350;

/** One slice of the wheel, as the wheel drew it (angles in radians, clockwise from 12 o'clock). */
export interface CardSlice { pseudo: string; color: string; startAngle: number; endAngle: number }

/** The wheel as it stopped. */
export interface CardWheel {
  slices: readonly CardSlice[];
  /** The slice under the pointer: the winner's. */
  index: number;
  /** The wheel's angle when it stopped (radians, clockwise). Left out: the winner's slice is centred on the pointer. */
  rotation?: number;
  /** Each slice also shows its chance at the rim ("25 %"): a weighted wheel with its odds shown. */
  percent?: boolean;
  /** The sober look (the percentage wheel's: components/weighted/looks): a flat white dial, the device's sans, a plain wall and a plain ticket. */
  sober?: boolean;
}

/** One fact of the stub: "Date" and "14 Dec 2026". */
export interface CardFact { label: string; value: string }

export interface ShareCard {
  /** The page's language (BCP 47): capitals, number formats, line breaks. */
  lang: string;
  /** Right to left (Arabic): the text is mirrored; the wheel is an object and is not. */
  rtl?: boolean;
  /** The banner's words ("Winner!"), written in capitals between two stars. */
  banner: string;
  /** The banner's paint (the winning slice's colour, deepened or lightened where its text needs it), its text and its stripes. */
  bar: string;
  ink: string;
  stripe: string;
  /** The winning slice's own colour: the glow behind the wheel. */
  glow?: string;
  /** The title the visitor gave the draw. */
  title?: string;
  /** The winners, in order (several are numbered). */
  winners: string[];
  /** Backup winners, numbered after the winners, under their label. */
  backups?: { label: string; names: string[] };
  /** Lines under the name ("4 left", "Weighted wheel: odds hidden"), one per "\n". */
  note?: string;
  /** Elimination: the places from the second on, under their title. */
  ranking?: { title: string; names: string[] };
  facts: CardFact[];
  /** "realwheelpicker.com". */
  site: string;
  wheel: CardWheel;
}

/** A text the card drew: its words, where (its anchor), its size, what it is, its ink's box and colour. */
export interface CardText { text: string; x: number; y: number; size: number; role: string; box: [number, number, number, number]; color: string }

export interface CardLayout {
  wheel: { cx: number; cy: number; r: number; faceR: number; rotation: number };
  /** The flapper's tip, and a point just inside it, on the face: the winner's paint. */
  tip: { x: number; y: number };
  probe: { x: number; y: number };
  /** The colour of the slice under the pointer, and every paint of the wheel. */
  winColor: string;
  /** The wheel's face has no shade along its rim. */
  flat?: boolean;
  paints: string[];
  ticket: { x: number; y: number; w: number; h: number };
  texts: CardText[];
}

// ── The house style (styles/system.css) ─────────────────────────────────────
/** The pale blue wall the homes' wheel stands against (.stage-band). */
export const WALL = "#e8eef9";
export const PAPER = "#ffffff";
export const INK = "#1d1b22";
export const CREAM = "#fffdf8";
export const RIM = "#24212b";
export const BRASS = "#e3bb5c";
export const BRASS_EDGE = "#8f6a1f";
/** Bitter, the painted serif of the wheel and the ticket; the system sans for what it lacks. */
export const SERIF = '"RWP Bitter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
export const SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
/** The fonts to load before drawing (document.fonts.load), with the text that needs them. */
export const CARD_FONTS = ['800 100px "RWP Bitter"', '700 40px "RWP Bitter"'];

// ── The card's measures ─────────────────────────────────────────────────────
export const TOP = 58; // above the wheel
export const BOTTOM = 46; // under the ticket
export const TICKET_W = 912;
export const PAD = 46; // inside the ticket
const RADIUS = 34; // the ticket's corners
const NOTCH = 20;
export const BANNER_H = 112;
/** The stub under the tear line: the facts of the draw, the site's name. */
export const STUB_H = 150;
export const R_MAX = 452;
export const R_MIN = 214;
/** The ticket never rises above this much of the wheel's radius under its centre: the pointer and the winner's name stay in view. */
export const CLEAR = 0.34;

export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

// ── Text: characters, line breaks, fitting ──────────────────────────────────
type Segmenter = { segment(input: string): Iterable<{ segment: string }> };
const segmenters = new Map<string, Segmenter | null>();
function segmenter(lang: string, granularity: "grapheme" | "word"): Segmenter | null {
  const key = `${lang}|${granularity}`;
  if (!segmenters.has(key)) {
    const S = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => Segmenter }).Segmenter;
    let s: Segmenter | null = null;
    try { s = S ? new S(lang, { granularity }) : null; } catch { s = null; }
    segmenters.set(key, s);
  }
  return segmenters.get(key) ?? null;
}
/** The characters a reader sees (a Hindi syllable, an emoji with its skin tone), never cut inside. */
export function graphemes(text: string, lang: string): string[] {
  const s = segmenter(lang, "grapheme");
  return s ? Array.from(s.segment(text), (p) => p.segment) : Array.from(text);
}
/** Where a line may break: after a space, or between words of the scripts that write none (Thai, Japanese, Chinese). */
function breakUnits(text: string, lang: string): string[] {
  const s = segmenter(lang, "word");
  if (!s) return text.split(/(?<=\s)/);
  const out: string[] = [];
  for (const { segment } of s.segment(text)) {
    // a space or a punctuation mark stays with the word before it
    if (out.length && (/^\s+$/.test(segment) || /^[\p{P}\p{S}]+$/u.test(segment))) out[out.length - 1] += segment;
    else out.push(segment);
  }
  return out;
}

export function font(ctx: Ctx, weight: number, size: number, family: string) {
  ctx.font = `${weight} ${Math.round(size * 10) / 10}px ${family}`;
}
export const width = (ctx: Ctx, text: string) => ctx.measureText(text).width;

/** The longest start of `text` that fits in `max` with an ellipsis after it. */
export function ellipsize(ctx: Ctx, text: string, max: number, lang: string): string {
  if (width(ctx, text) <= max) return text;
  const chars = graphemes(text, lang);
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (width(ctx, `${chars.slice(0, mid).join("").trimEnd()}…`) <= max) lo = mid; else hi = mid - 1;
  }
  return `${chars.slice(0, lo).join("").trimEnd()}…`;
}

/** Breaks `text` into lines no wider than `max` (a word too long on its own is cut between characters). */
export function wrap(ctx: Ctx, text: string, max: number, lang: string): string[] {
  const lines: string[] = [];
  let line = "";
  const push = () => { if (line.trim()) lines.push(line.trim()); line = ""; };
  for (const unit of breakUnits(text.trim(), lang)) {
    const next = line + unit;
    if (width(ctx, next.trimEnd()) <= max) { line = next; continue; }
    push();
    if (width(ctx, unit.trimEnd()) <= max) { line = unit.trimStart(); continue; }
    for (const ch of graphemes(unit.trim(), lang)) {
      if (width(ctx, line + ch) > max && line) push();
      line += ch;
    }
  }
  push();
  return lines.length ? lines : [""];
}

/** At most `maxLines` lines; the last one kept ends with an ellipsis when text is left over. */
export function clampLines(ctx: Ctx, lines: string[], maxLines: number, max: number, lang: string): string[] {
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  kept[maxLines - 1] = ellipsize(ctx, `${kept[maxLines - 1]} ${lines.slice(maxLines).join(" ")}`, max, lang);
  return kept;
}

/** Letter spacing where the script has letters to space (not Arabic, Devanagari or Thai, whose letters join or stack). */
export function spaced(lang: string): boolean {
  return !/^(ar|fa|he|hi|th|ja|zh|ko)\b/.test(lang);
}
export function setSpacing(ctx: Ctx, em: number, size: number) {
  const c = ctx as unknown as { letterSpacing?: string };
  if ("letterSpacing" in c) c.letterSpacing = `${Math.round(em * size * 10) / 10}px`;
}

// ── Colours ─────────────────────────────────────────────────────────────────
export type RGB = [number, number, number];
/** A colour as the canvas reads it (any CSS syntax), in sRGB 0-255. */
export function rgbOf(ctx: Ctx, color: string): RGB {
  ctx.save();
  ctx.fillStyle = "#000000";
  ctx.fillStyle = color;
  const v = String(ctx.fillStyle);
  ctx.restore();
  const hex = /^#([0-9a-f]{6})$/i.exec(v);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const fn = /^rgba?\(([^)]*)\)$/.exec(v);
  if (fn) {
    const [r, g, b, a = 1] = fn[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return [r, g, b].map((c) => c * a + 255 * (1 - a)) as RGB;
  }
  // any other syntax (oklch, display-p3): painted and read back, on a corner the wall covers afterwards
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  ctx.restore();
  return [r, g, b];
}
export function luminance([r, g, b]: RGB): number {
  const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
/** The wheel's rule: cream lettering while it keeps 3:1 on the slice (large bold text), ink otherwise. */
export function darkText(rgb: RGB): boolean {
  return 1.05 / (luminance(rgb) + 0.05) < 3;
}
export const rgba = ([r, g, b]: RGB, a: number) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;

// ── Shapes ──────────────────────────────────────────────────────────────────
export function star(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const d = i % 2 === 0 ? r : r * 0.45;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    else ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fill();
}

/** The ticket's outline: rounded corners, and a notch on each side where the stub is torn off. */
export function ticketPath(ctx: Ctx, x: number, y: number, w: number, h: number, cutY: number, notch = NOTCH) {
  const r = RADIUS;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, cutY - notch);
  ctx.arc(x + w, cutY, notch, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, cutY + notch);
  ctx.arc(x, cutY, notch, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

// ── The wheel ───────────────────────────────────────────────────────────────
/** The angle the wheel is drawn at: the one it stopped at, the pointer kept well inside the winner's slice. */
export function restingAngle(w: CardWheel): number {
  const s = w.slices[w.index];
  if (!s) return w.rotation ?? 0;
  const span = s.endAngle - s.startAngle;
  // Pointer at 3 o'clock: the slice under it is at π/2 − rotation.
  const at = w.rotation === undefined ? s.startAngle + span / 2 : (((Math.PI / 2 - w.rotation) % TAU) + TAU) % TAU;
  // (an angle a turn away from the slice is brought next to it before it is kept inside)
  let a = at;
  while (a < s.startAngle - Math.PI) a += TAU;
  while (a > s.startAngle + Math.PI) a -= TAU;
  const edge = span >= TAU - 1e-9 ? 0 : Math.min(span * 0.16, 0.12);
  const kept = Math.min(s.endAngle - edge, Math.max(s.startAngle + edge, a));
  return Math.PI / 2 - kept;
}

interface SliceLabel { text: string; fs: number; dark: boolean; pct?: string; pfs?: number; reserve: number; rows?: Rows }

/** The face of the names on the slices, the room kept between them and the rim (on a 480 px wheel) and their largest size (a share of the face's radius): the page's (SpinningWheel, WheelSkin). */
const lettering = (w: CardWheel) => (w.sober
  ? { face: SANS, weight: 600, inset: 16, largest: 0.15 }
  : { face: SERIF, weight: 700, inset: 12, largest: 0.19 });

/** Names (and chances) on the slices, fitted as the page's wheel fits them (SpinningWheel's sliceLabels), at the card's size. */
function sliceLabels(ctx: Ctx, w: CardWheel, rgbs: RGB[], faceR: number, D: number, lang: string): SliceLabel[] {
  const scale = D / 480;
  const { face, weight, inset, largest } = lettering(w);
  const rOut = faceR - Math.round(inset * scale);
  const rMin = Math.max(D * 0.1222 + 12 * scale, faceR * 0.27);
  const minFs = Math.max(7, 9 * scale);
  const readable = Math.max(12, minFs);
  const crowded = w.slices.length > 300;
  let pctFormat: Intl.NumberFormat | null = null;
  let pctFormat1: Intl.NumberFormat | null = null;
  try {
    pctFormat = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 0 });
    pctFormat1 = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1 });
  } catch { /* plain numbers below */ }
  font(ctx, weight, 100, face);
  const cutUnit = Math.max(1, width(ctx, "W…")) / 100;
  const labels = w.slices.map((slice, i): SliceLabel => {
    const seg = slice.endAngle - slice.startAngle;
    const dark = darkText(rgbs[i]);
    let pct: string | undefined;
    let pfs = 0;
    let reserve = 0;
    if (w.percent) {
      pfs = Math.floor(Math.min(faceR * 0.085, 2 * rOut * Math.tan(Math.min(seg, 1.2) / 2) * 0.62));
      if (pfs >= minFs) {
        const share = seg / TAU;
        const f = share < 0.1 ? pctFormat1 : pctFormat;
        pct = f ? f.format(share) : `${Math.round(share * 1000) / 10}%`;
        font(ctx, weight, pfs, face);
        reserve = width(ctx, pct) + pfs * 0.55;
      }
    }
    if (crowded && seg < Math.PI && 2 * (rOut - reserve - cutUnit * readable) * Math.tan(seg / 2) * 0.86 < readable * 0.92) {
      return { text: "", fs: 0, dark, reserve };
    }
    let unit = 1;
    const fit = (t: string) => {
      font(ctx, weight, 100, face);
      unit = Math.max(1, width(ctx, t)) / 100;
      let fs = Math.min(faceR * largest, (rOut - reserve - rMin) / unit);
      if (w.sober && seg < Math.PI) {
        const k = 1.72 * Math.tan(seg / 2);
        return Math.min(fs, (k * (rOut - reserve)) / (0.92 + k * unit));
      }
      for (let k = 0; k < 10; k++) {
        const rIn = rOut - reserve - unit * fs;
        const room = seg >= Math.PI ? Infinity : 2 * rIn * Math.tan(seg / 2) * 0.86;
        if (fs * 0.92 <= room) break;
        fs *= 0.88;
      }
      return fs;
    };
    const base = slice.pseudo.trim();
    let text = base;
    let fs = fit(text);
    if (fs < readable && (rOut - reserve - rMin) / unit < readable) {
      const chars = graphemes(base, lang);
      const cut = (k: number) => `${chars.slice(0, k).join("").trimEnd()}…`;
      if (chars.length > 1 && fit(cut(1)) >= readable) {
        let lo = 1;
        let hi = chars.length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (fit(cut(mid)) >= readable) lo = mid; else hi = mid - 1;
        }
        text = cut(lo);
        fs = fit(text);
      }
    }
    if (fs < minFs) {
      const chars = graphemes(base, lang);
      let len = chars.length;
      while (fs < minFs && len > 3) {
        len = Math.max(3, Math.floor(len * 0.8));
        text = `${chars.slice(0, len).join("").trimEnd()}…`;
        fs = fit(text);
      }
    }
    return { text, fs: Math.max(6, Math.floor(fs)), dark, pct, pfs, reserve };
  });
  if (!w.sober || !w.percent || crowded) return labels;
  // the chance under the name, as on the page (SpinningWheel's sliceLabels)
  font(ctx, weight, 100, face);
  return onTwoLines(labels, w.slices.map((s) => s.pseudo.trim()), w.slices.map((s) => s.endAngle - s.startAngle), {
    rOut, rMin, readable,
    largest: faceR * largest,
    chanceMax: faceR * 0.085,
    chanceFair: faceR * 0.058,
    least: minFs,
    measure: (t) => Math.max(1, width(ctx, t)) / 100,
    characters: (t) => graphemes(t, lang),
  });
}

/** The wheel at (cx, cy), outer radius R (its rim included), turned by `rotation`, the flapper at 3 o'clock. */
export function drawWheel(ctx: Ctx, w: CardWheel, rgbs: RGB[], cx: number, cy: number, R: number, rotation: number, lang: string, rtl: boolean, texts: CardText[]) {
  const D = R * 2;
  const scale = D / 480;
  const rimW = Math.max(5, Math.round(12 * scale));
  const faceR = R - rimW;
  const n = w.slices.length;

  // the wheel's shadow on the wall
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 46 * scale;
  ctx.shadowOffsetY = 22 * scale;
  ctx.beginPath();
  ctx.arc(cx, cy, R - 1, 0, TAU);
  ctx.fillStyle = RIM;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);

  // the paint of the slices
  w.slices.forEach((s) => {
    ctx.beginPath();
    if (s.endAngle - s.startAngle >= TAU - 1e-9) ctx.arc(0, 0, faceR, 0, TAU);
    else {
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, faceR, s.startAngle - Math.PI / 2, s.endAngle - Math.PI / 2);
      ctx.closePath();
    }
    ctx.fillStyle = s.color;
    ctx.fill();
  });
  // the face sits a little below the rim: a narrow shade along its edge
  const shade = ctx.createRadialGradient(0, 0, faceR * 0.9, 0, 0, faceR);
  shade.addColorStop(0, "rgba(20,14,6,0)");
  shade.addColorStop(1, "rgba(20,14,6,0.2)");
  ctx.beginPath();
  ctx.arc(0, 0, faceR, 0, TAU);
  ctx.fillStyle = shade;
  ctx.fill();

  // the painted lines between the slices, and the names
  const labels = sliceLabels(ctx, w, rgbs, faceR, D, lang);
  if (n > 1) {
    ctx.strokeStyle = "rgba(255,251,242,0.9)";
    ctx.lineWidth = Math.max(1, (n > 40 ? 1 : 1.6) * scale);
    ctx.beginPath();
    w.slices.forEach((s, i) => {
      if (n > 300 && !labels[i]?.text && !labels[(i + n - 1) % n]?.text) return;
      const a = s.startAngle - Math.PI / 2;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * faceR, Math.sin(a) * faceR);
    });
    ctx.stroke();
  }
  const rOut = faceR - Math.round(12 * scale);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  // (in the page's direction, as the page's wheel writes them)
  ctx.direction = rtl ? "rtl" : "ltr";
  labels.forEach((label, i) => {
    const s = w.slices[i];
    if (!label.text) return;
    const mid = (s.startAngle + s.endAngle) / 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(mid);
    font(ctx, 700, label.fs, SERIF);
    ctx.fillStyle = label.dark ? INK : CREAM;
    ctx.fillText(label.text, rOut - label.reserve, label.fs * 0.06);
    if (i === w.index) {
      const a = mid + rotation;
      const x = cx + Math.cos(a) * (rOut - label.reserve);
      const y = cy + Math.sin(a) * (rOut - label.reserve);
      texts.push({ text: label.text, x, y, size: label.fs, role: "slice", box: [x, y, x, y], color: String(ctx.fillStyle) });
    }
    if (label.pct && label.pfs) {
      font(ctx, 700, label.pfs, SERIF);
      ctx.globalAlpha = 0.85;
      ctx.fillText(label.pct, rOut, label.pfs * 0.04);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  });

  // the rim, lacquered, with a brass pin at each slice boundary (60 at most)
  const ringR = R - rimW / 2;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, TAU);
  ctx.strokeStyle = RIM;
  ctx.lineWidth = rimW;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, faceR + Math.max(0.5, 0.6 * scale), 0, TAU);
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = Math.max(1, scale);
  ctx.stroke();
  const pegR = Math.max(1.6, Math.min(rimW * 0.3, 3.4 * scale));
  const step = Math.max(1, Math.ceil(n / 60));
  const pins: [number, number][] = [];
  w.slices.forEach((s, i) => {
    if (i % step || n < 2) return;
    const a = s.startAngle - Math.PI / 2;
    pins.push([Math.cos(a) * ringR, Math.sin(a) * ringR]);
  });
  ctx.beginPath();
  for (const [x, y] of pins) { ctx.moveTo(x + pegR, y); ctx.arc(x, y, pegR, 0, TAU); }
  ctx.fillStyle = BRASS;
  ctx.fill();
  ctx.strokeStyle = BRASS_EDGE;
  ctx.lineWidth = Math.max(0.6, 0.7 * scale);
  ctx.stroke();
  ctx.restore();
  // the pins catch the light up and to the left, whatever the wheel's angle
  ctx.save();
  ctx.fillStyle = "rgba(255,250,228,0.85)";
  for (const [x, y] of pins) {
    const a = Math.atan2(y, x) + rotation;
    const px = cx + Math.cos(a) * ringR;
    const py = cy + Math.sin(a) * ringR;
    ctx.beginPath();
    ctx.arc(px - pegR * 0.38, py - pegR * 0.38, pegR * 0.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // the hub: a cream cap set in a ring of the rim's colour (.btn-spin-center)
  const hubR = D * 0.105;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = D * 0.03;
  ctx.shadowOffsetY = D * 0.012;
  ctx.beginPath();
  ctx.arc(cx, cy, hubR + D * 0.006, 0, TAU);
  ctx.fillStyle = RIM;
  ctx.fill();
  ctx.restore();
  const cap = ctx.createRadialGradient(cx, cy - hubR * 0.28, 0, cx, cy - hubR * 0.28, hubR * 1.28);
  cap.addColorStop(0, CREAM);
  cap.addColorStop(0.55, CREAM);
  cap.addColorStop(1, "#f3ead9");
  ctx.beginPath();
  ctx.arc(cx, cy, hubR, 0, TAU);
  ctx.fillStyle = cap;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, hubR - D * 0.0108, 0, TAU);
  ctx.strokeStyle = "rgba(29,27,34,0.16)";
  ctx.lineWidth = Math.max(1, D * 0.0015);
  ctx.stroke();

  // the flapper: a lacquered tongue on a brass pivot, its tip on the rim at 3 o'clock
  // (SpinningWheel's SVG, viewBox 64 x 40, 9.6 % of the wheel wide, 6 % past its edge)
  const fw = D * 0.096;
  const u = fw / 64;
  const fx = cx + R + D * 0.06 - fw;
  const fy = cy - 20 * u;
  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(u, u);
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 3;
  ctx.shadowOffsetY = 2;
  ctx.beginPath();
  ctx.moveTo(2, 20);
  ctx.lineTo(42, 6.5);
  ctx.quadraticCurveTo(60, 6, 60, 20);
  ctx.quadraticCurveTo(60, 34, 42, 33.5);
  ctx.closePath();
  ctx.fillStyle = RIM;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.beginPath();
  ctx.moveTo(9, 17.6);
  ctx.lineTo(41, 8.9);
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(45, 20, 6.2, 0, TAU);
  ctx.fillStyle = BRASS;
  ctx.fill();
  ctx.strokeStyle = BRASS_EDGE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(43.3, 18.3, 2, 0, TAU);
  ctx.fillStyle = "rgba(255,250,228,0.85)";
  ctx.fill();
  ctx.restore();

  const tipX = fx + 2 * u;
  // just inside the tip, past the end of the name, clear of the flapper's shadow: the winner's paint
  const probeR = rOut + 0.4 * (tipX - cx - rOut);
  return { faceR, tip: { x: tipX, y: cy }, probe: { x: cx + Math.min(probeR, faceR - 2 * scale), y: cy } };
}

// ── The ticket's blocks ─────────────────────────────────────────────────────
interface Line { text: string; size: number; weight: number; family: string; color: string; lead: number; role: string }

/** The winner's name: as large as it fits on one line, else on two or three. */
function nameLines(ctx: Ctx, name: string, max: number, budget: number, lang: string, face = SERIF, weight = 800): Line[] {
  const make = (text: string, size: number): Line => ({ text, size, weight, family: face, color: INK, lead: size * 1.1, role: "name" });
  font(ctx, weight, 100, face);
  const one = (max / Math.max(1, width(ctx, name))) * 100;
  const big = Math.min(176, one, budget / 1.1);
  if (big >= 92) return [make(name, big)];
  for (let size = Math.min(124, budget / 2.2); size >= 52; size *= 0.94) {
    font(ctx, weight, size, face);
    const lines = wrap(ctx, name, max, lang);
    if (lines.length <= 3 && lines.length * size * 1.1 <= budget) return lines.map((l) => make(l, size));
  }
  const size = 52;
  font(ctx, weight, size, face);
  const lines = clampLines(ctx, wrap(ctx, name, max, lang), Math.max(1, Math.min(3, Math.floor(budget / (size * 1.1)))), max, lang);
  return lines.map((l) => make(l, size));
}

/** Numbered names (winners, backups, a ranking), in one or two columns, as large as the room allows. */
interface ListBlock { label?: string; start: number; names: string[] }
interface ListLayout { size: number; cols: number; rows: { label?: string; items: { num: string; name: string }[] }[]; height: number }
function listLayout(ctx: Ctx, blocks: ListBlock[], max: number, budget: number, lang: string, face = SERIF): ListLayout {
  const total = blocks.reduce((n, b) => n + b.names.length, 0);
  const tryLayout = (size: number, cols: number, keep: number): ListLayout | null => {
    const gap = 40;
    const colW = (max - gap * (cols - 1)) / cols;
    const lead = size * 1.22;
    const labelSize = Math.max(24, size * 0.5);
    let height = 0;
    let left = keep;
    const rows: ListLayout["rows"] = [];
    for (const b of blocks) {
      if (left <= 0) break;
      const names = b.names.slice(0, left);
      left -= names.length;
      font(ctx, 700, size, face);
      const items = names.map((name, k) => {
        const num = `${b.start + k}.`;
        const numW = width(ctx, `${num} `);
        return { num, name: ellipsize(ctx, name, colW - numW, lang) };
      });
      if (b.label) height += labelSize * 1.5;
      height += Math.ceil(items.length / cols) * lead;
      rows.push({ label: b.label, items });
    }
    if (keep < total) height += lead; // the "+12" line
    return height <= budget ? { size, cols, rows, height } : null;
  };
  for (let size = 78; size >= 34; size *= 0.93) {
    const one = tryLayout(size, 1, total);
    if (one) return one;
    if (total > 3) {
      const two = tryLayout(size * 0.96, 2, total);
      if (two && size < 56) return two;
    }
  }
  // too many to show: the first ones, then how many more
  for (let keep = total - 1; keep >= 1; keep--) {
    const l = tryLayout(34, 2, keep);
    if (l) return l;
  }
  return { size: 34, cols: 1, rows: [], height: 0 };
}

// ── The parts every card shares ─────────────────────────────────────────────
/** Writes a text and keeps where it went, its size, its role and its ink (read by the tests). */
export type Put = (text: string, x: number, y: number, size: number, role: string) => void;
export function textRecorder(ctx: Ctx, texts: CardText[]): Put {
  return (text, x, y, size, role) => {
    ctx.fillText(text, x, y);
    const m = ctx.measureText(text);
    const box: CardText["box"] = [x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent];
    texts.push({ text, x, y, size, role, box, color: String(ctx.fillStyle) });
  };
}

/** The wall: pale blue, the glow of `glow` behind the object at (cx, cy) of radius R, and light rays. */
export function paintWall(ctx: Ctx, cx: number, cy: number, R: number, glow: RGB) {
  ctx.fillStyle = WALL;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const reach = Math.hypot(CARD_W, CARD_H);
  const halo = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.75);
  halo.addColorStop(0, rgba(glow, 0.34));
  halo.addColorStop(1, rgba(glow, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const rays = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, reach * 0.62);
  rays.addColorStop(0, "rgba(255,255,255,0.62)");
  rays.addColorStop(0.45, "rgba(255,255,255,0.3)");
  rays.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = rays;
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const a = (i * TAU) / 20 - Math.PI / 2;
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, reach, a, a + (7 * Math.PI) / 180);
    ctx.closePath();
  }
  ctx.fill();
}

/** Where the ticket lies: its corner, its size and its tear line. */
export interface TicketBox { x: number; y: number; w: number; h: number; cutY: number }

/** The ticket's paper, white, with its shadow on the wall. */
export function drawPaper(ctx: Ctx, t: TicketBox) {
  ctx.save();
  ctx.shadowColor = "rgba(20,16,30,0.42)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 26;
  ticketPath(ctx, t.x, t.y, t.w, t.h, t.cutY);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.restore();
}

/**
 * The banner along the top of the ticket, `height` tall, in `bar`, striped
 * (12 px on and off at 135°, at the card's size), with a shade at its foot.
 * `paint`: the rest of the ticket's upper part is painted too, in that paint
 * (a card whose answer is a colour: the yes or no verdict).
 */
export function drawBanner(ctx: Ctx, t: TicketBox, bar: string, stripe: string, height = BANNER_H, paint?: CanvasGradient | string) {
  ctx.save();
  ticketPath(ctx, t.x, t.y, t.w, t.h, t.cutY);
  ctx.clip();
  if (paint) {
    ctx.fillStyle = paint;
    ctx.fillRect(t.x, t.y, t.w, t.cutY - t.y);
  }
  ctx.fillStyle = bar;
  ctx.fillRect(t.x, t.y, t.w, height);
  ctx.beginPath();
  ctx.rect(t.x, t.y, t.w, height);
  ctx.clip();
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 27;
  for (let k = -height - 40; k < t.w + height; k += 54 * Math.SQRT2) {
    ctx.beginPath();
    ctx.moveTo(t.x + k, t.y + height + 20);
    ctx.lineTo(t.x + k + height + 40, t.y - 20);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(t.x, t.y + height - 6, t.w, 6);
  ctx.restore();
}

/**
 * The banner's words, in capitals, letter-spaced where the script allows,
 * between two stars, as large as the banner holds (54 px, 30 at least).
 * Leaves the text baseline in the middle and the alignment centred.
 */
export function drawBannerText(ctx: Ctx, text: string, lang: string, ink: string, cx: number, t: TicketBox, put: Put, height = BANNER_H) {
  const bannerText = text.toLocaleUpperCase(lang);
  let bs = 54;
  const track = spaced(lang) ? 0.12 : 0;
  const bMax = t.w - 120 - 2 * (bs * 0.72 + bs * 0.6);
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  // the ink of the words, measured (letter spacing and side bearings left out), set in the middle
  const measure = () => {
    font(ctx, 800, bs, SERIF);
    setSpacing(ctx, track, bs);
    const m = ctx.measureText(bannerText);
    return { left: m.actualBoundingBoxLeft, right: m.actualBoundingBoxRight };
  };
  let box = measure();
  if (box.left + box.right > bMax) {
    bs = Math.max(30, (bs * bMax) / (box.left + box.right));
    box = measure();
  }
  const by = t.y + height / 2 - 3;
  const inkW = box.left + box.right;
  ctx.fillStyle = ink;
  put(bannerText, cx + (box.left - box.right) / 2, by + bs * 0.04, bs, "banner");
  setSpacing(ctx, 0, bs);
  const sr = bs * 0.36;
  const starGap = bs * 0.6;
  star(ctx, cx - inkW / 2 - starGap - sr, by, sr);
  star(ctx, cx + inkW / 2 + starGap + sr, by, sr);
}

/** The tear line between the ticket and its stub. */
export function drawTear(ctx: Ctx, t: TicketBox) {
  ctx.save();
  ctx.strokeStyle = "#cfcfd8";
  ctx.lineWidth = 4;
  ctx.setLineDash([13, 10]);
  ctx.beginPath();
  ctx.moveTo(t.x + NOTCH + 22, t.cutY);
  ctx.lineTo(t.x + t.w - NOTCH - 22, t.cutY);
  ctx.stroke();
  ctx.restore();
}

/** The facts on the stub, on one line ("Date 14 Dec 2026"), each label in grey before its value; two lines when they do not hold on one. */
export function drawFacts(ctx: Ctx, facts: CardFact[], t: TicketBox, cx: number, rtl: boolean, put: Put) {
  const inner = t.w - 2 * PAD;
  let fs = 30;
  const factGap = () => fs * 1.25;
  const pairW = (f: CardFact) => {
    font(ctx, 400, fs * 0.84, SANS);
    const lw = width(ctx, f.label);
    font(ctx, 700, fs, SANS);
    return { lw, vw: width(ctx, f.value), sp: fs * 0.36 };
  };
  const rowW = () => facts.reduce((s, f, i) => { const p = pairW(f); return s + p.lw + p.sp + p.vw + (i ? factGap() : 0); }, 0);
  while (rowW() > inner && fs > 20) fs -= 1;
  // still too long (long words, many facts): two lines
  const factRows: CardFact[][] = rowW() <= inner ? [facts] : [facts.slice(0, Math.ceil(facts.length / 2)), facts.slice(Math.ceil(facts.length / 2))];
  let fy = t.cutY + (factRows.length > 1 ? 50 : 62);
  for (const row of factRows) {
    const total = row.reduce((s, f, i) => { const p = pairW(f); return s + p.lw + p.sp + p.vw + (i ? factGap() : 0); }, 0);
    // left to right, or right to left: the first fact where reading starts
    let x = rtl ? cx + total / 2 : cx - total / 2;
    ctx.textBaseline = "alphabetic";
    for (const f of row) {
      const p = pairW(f);
      ctx.textAlign = rtl ? "right" : "left";
      font(ctx, 400, fs * 0.84, SANS);
      ctx.fillStyle = "#64646f";
      put(f.label, x, fy, fs * 0.84, "fact-label");
      x += (rtl ? -1 : 1) * (p.lw + p.sp);
      font(ctx, 700, fs, SANS);
      ctx.fillStyle = INK;
      put(f.value, x, fy, fs, "fact");
      x += (rtl ? -1 : 1) * (p.vw + factGap());
    }
    fy += fs * 1.45;
  }
}

/** The site at the foot of the stub: a small painted wheel and its name. */
export function drawSite(ctx: Ctx, site: string, t: TicketBox, cx: number, put: Put) {
  const siteY = t.y + t.h - 42;
  font(ctx, 600, 28, SANS);
  const sw = width(ctx, site);
  const mr = 15;
  const markX = cx - (sw + mr * 2 + 14) / 2 + mr;
  const paints = ["#e0452f", "#f4b72f", "#2d5cc8", "#f28c9b", "#178f66", "#f08a2a", "#5b47a8", "#7cc4d6"];
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo(markX, siteY);
    ctx.arc(markX, siteY, mr, (i * TAU) / 8 - Math.PI / 2, ((i + 1) * TAU) / 8 - Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = paints[i];
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(markX, siteY, mr, 0, TAU);
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(markX, siteY, 4.5, 0, TAU);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.direction = "ltr";
  ctx.fillStyle = "#4c4c57";
  put(site, markX + mr + 14, siteY + 1, 28, "site");
}

// ── The sober card (the percentage wheel) ───────────────────────────────────
const SOBER_WALL = "#f4f4f7";
const SOBER_INK = "#1d1d1f";
const SOBER_LINE = "#dcdce2";
const SOBER_BANNER_H = 88;

/** The dial at (cx, cy), radius R: the wheel of the percentage page (components/weighted/looks/sobre.ts), at the card's size. */
function drawDial(ctx: Ctx, w: CardWheel, rgbs: RGB[], cx: number, cy: number, R: number, rotation: number, lang: string, rtl: boolean, texts: CardText[]) {
  const D = R * 2;
  const scale = D / 480;
  const rimW = Math.round(17 * scale);
  const faceR = R - rimW;
  const n = w.slices.length;
  const { face, weight, inset } = lettering(w);

  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, TAU);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.strokeStyle = SOBER_LINE;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  w.slices.forEach((s) => {
    ctx.beginPath();
    if (s.endAngle - s.startAngle >= TAU - 1e-9) ctx.arc(0, 0, faceR, 0, TAU);
    else {
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, faceR, s.startAngle - Math.PI / 2, s.endAngle - Math.PI / 2);
      ctx.closePath();
    }
    ctx.fillStyle = s.color;
    ctx.fill();
  });
  // the line of air between two slices
  if (n > 1) {
    ctx.beginPath();
    w.slices.forEach((s) => {
      const a = s.startAngle - Math.PI / 2;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (faceR + 2), Math.sin(a) * (faceR + 2));
    });
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = Math.max(1, (n > 40 ? 1 : 3) * scale);
    ctx.stroke();
  }
  // odds shown: a hundred marks, one per percent
  if (w.percent) {
    for (let k = 0; k < 100; k++) {
      const ten = k % 10 === 0;
      const a = (k / 100) * TAU - Math.PI / 2;
      const r1 = faceR + rimW * (ten ? 0.82 : k % 5 === 0 ? 0.68 : 0.55);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (faceR + rimW * 0.26), Math.sin(a) * (faceR + rimW * 0.26));
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.strokeStyle = ten ? "#73737d" : "#85858f";
      ctx.lineWidth = (ten ? 2.1 : 1.25) * scale;
      ctx.stroke();
    }
  }
  const labels = sliceLabels(ctx, w, rgbs, faceR, D, lang);
  const rOut = faceR - Math.round(inset * scale);
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.direction = rtl ? "rtl" : "ltr";
  labels.forEach((label, i) => {
    const s = w.slices[i];
    if (!label.text) return;
    const mid = (s.startAngle + s.endAngle) / 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(mid);
    font(ctx, weight, label.fs, face);
    ctx.fillStyle = label.dark ? SOBER_INK : PAPER;
    const [up, down] = label.rows ?? [0, 0];
    ctx.fillText(label.text, rOut - label.reserve, up + label.fs * 0.06);
    if (i === w.index) {
      const a = mid + rotation;
      const x = cx + Math.cos(a) * (rOut - label.reserve);
      const y = cy + Math.sin(a) * (rOut - label.reserve);
      texts.push({ text: label.text, x, y, size: label.fs, role: "slice", box: [x, y, x, y], color: String(ctx.fillStyle) });
    }
    if (label.pct && label.pfs) {
      font(ctx, 500, label.pfs, face);
      ctx.fillText(label.pct, rOut, down + label.pfs * 0.04);
    }
    ctx.restore();
  });
  ctx.restore();

  // the hub, and the pointer: a drop of ink whose tip reaches the slices
  // (SpinningWheel's SVG, viewBox 64 x 40, 9.6 % of the wheel wide, 4.5 % past its edge)
  ctx.beginPath();
  ctx.arc(cx, cy, D * 0.112, 0, TAU);
  ctx.fillStyle = PAPER;
  ctx.fill();
  const u = (D * 0.096) / 64;
  const fx = cx + R + D * 0.045 - 64 * u;
  ctx.save();
  ctx.translate(fx, cy - 20 * u);
  ctx.scale(u, u);
  ctx.beginPath();
  ctx.moveTo(2, 20);
  ctx.lineTo(42, 6.5);
  ctx.quadraticCurveTo(60, 6, 60, 20);
  ctx.quadraticCurveTo(60, 34, 42, 33.5);
  ctx.closePath();
  ctx.fillStyle = SOBER_INK;
  ctx.fill();
  ctx.restore();

  const tipX = fx + 2 * u;
  return { faceR, tip: { x: tipX, y: cy }, probe: { x: cx + rOut + 0.45 * (tipX - cx - rOut), y: cy } };
}

/** The ticket, plain: white, a hairline round it, the winner's colour along the top with its word, a hairline over the facts. */
function drawSoberTicket(ctx: Ctx, t: TicketBox, bar: string, ink: string, banner: string, cx: number, put: Put) {
  ctx.save();
  ctx.shadowColor = "rgba(20,20,30,0.16)";
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  ticketPath(ctx, t.x, t.y, t.w, t.h, t.cutY, 0);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ticketPath(ctx, t.x, t.y, t.w, t.h, t.cutY, 0);
  ctx.clip();
  ctx.fillStyle = bar;
  ctx.fillRect(t.x, t.y, t.w, SOBER_BANNER_H);
  ctx.fillStyle = "#e3e3e8";
  ctx.fillRect(t.x + PAD, t.cutY - 1, t.w - 2 * PAD, 2);
  ctx.restore();
  let size = 40;
  font(ctx, 600, size, SANS);
  while (width(ctx, banner) > t.w - 2 * PAD && size > 24) font(ctx, 600, (size -= 2), SANS);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  put(banner, cx, t.y + SOBER_BANNER_H / 2 + 2, size, "banner");
}

// ── The card ────────────────────────────────────────────────────────────────
/** Draws the card on `canvas` (resized to 1080 x 1350). The fonts must be loaded first (CARD_FONTS). */
export function drawShareCard(canvas: HTMLCanvasElement, card: ShareCard): CardLayout | null {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const { lang } = card;
  const rtl = !!card.rtl;
  // (the percentage wheel's card: the same measures, its own look)
  const sober = !!card.wheel.sober;
  const face = sober ? SANS : SERIF;
  const bannerH = sober ? SOBER_BANNER_H : BANNER_H;
  const texts: CardText[] = [];
  const put = textRecorder(ctx, texts);

  // ── Measure the ticket first: the wheel takes the room left above it ──
  const tx = (CARD_W - TICKET_W) / 2;
  const inner = TICKET_W - 2 * PAD;
  const maxTicket = CARD_H - BOTTOM - (TOP + R_MIN * (1 + CLEAR) + 30);
  const stubH = STUB_H;
  const fixed = bannerH + 34 + 38 + stubH;
  let room = maxTicket - fixed;

  ctx.direction = rtl ? "rtl" : "ltr";
  const blocks: Line[][] = [];
  // the title of the draw
  if (card.title) {
    font(ctx, 600, 36, SANS);
    const lines = clampLines(ctx, wrap(ctx, card.title, inner, lang), 2, inner, lang);
    blocks.push(lines.map((text) => ({ text, size: 36, weight: 600, family: SANS, color: "#55555f", lead: 46, role: "title" })));
    room -= lines.length * 46 + 10;
  }
  // the note under the name
  const noteLines: Line[] = [];
  if (card.note) {
    font(ctx, 600, 31, SANS);
    for (const part of card.note.split("\n").filter(Boolean)) {
      for (const text of clampLines(ctx, wrap(ctx, part, inner, lang), 2, inner, lang)) {
        noteLines.push({ text, size: 31, weight: 600, family: SANS, color: "#4a4854", lead: 42, role: "note" });
      }
    }
    room -= noteLines.length * 42 + 16;
  }
  // the winner, or the winners (and backups, and a ranking)
  const single = card.winners.length === 1 && !card.backups?.names.length;
  const listBlocks: ListBlock[] = [];
  if (!single) {
    listBlocks.push({ start: 1, names: card.winners });
    if (card.backups?.names.length) listBlocks.push({ label: card.backups.label, start: card.winners.length + 1, names: card.backups.names });
  }
  let rankLayout: ListLayout | null = null;
  if (card.ranking?.names.length) {
    // a ranking takes two fifths of the room at most, under the winner
    rankLayout = listLayout(ctx, [{ label: card.ranking.title, start: 2, names: card.ranking.names }], inner, Math.min(room * 0.42, 330), lang, face);
    room -= rankLayout.height + 18;
  }
  const name = single ? nameLines(ctx, card.winners[0] ?? "", inner, Math.max(60, room), lang, face, sober ? 700 : 800) : null;
  const list = single ? null : listLayout(ctx, listBlocks, inner, Math.max(60, room), lang, face);
  const nameH = name ? name.reduce((h, l) => h + l.lead, 0) : list ? list.height : 0;

  const titleH = blocks.length ? blocks[0].length * 46 + 10 : 0;
  const noteH = noteLines.length ? noteLines.length * 42 + 16 : 0;
  const rankH = rankLayout ? rankLayout.height + 18 : 0;
  const mainH = bannerH + 34 + titleH + nameH + noteH + rankH + 38;
  const ticketH = mainH + stubH;
  const ty = CARD_H - BOTTOM - ticketH;
  const cutY = ty + mainH;

  // ── The wheel: as large as the room above the ticket allows ──
  const R = Math.max(R_MIN, Math.min(R_MAX, (ty - TOP - 30) / (1 + CLEAR), (CARD_W - 30 - CARD_W / 2) / 1.12));
  const cx = CARD_W / 2;
  // (room to spare goes above the wheel, up to a point: the ticket then covers less of it)
  const cy = TOP + R + Math.max(0, Math.min(24, ty - 30 - (TOP + R * (1 + CLEAR))));
  const rotation = restingAngle(card.wheel);

  // ── The wall: pale blue, light rays and the winner's glow behind the wheel ──
  // (the colours are read before anything is painted: an unusual syntax is read from a pixel)
  const sliceRgbs = card.wheel.slices.map((sl) => rgbOf(ctx, sl.color));
  const glowRgb = rgbOf(ctx, card.glow || card.bar);
  if (sober) {
    ctx.fillStyle = SOBER_WALL;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
  } else {
    paintWall(ctx, cx, cy, R, glowRgb);
  }

  const wheel = (sober ? drawDial : drawWheel)(ctx, card.wheel, sliceRgbs, cx, cy, R, rotation, lang, rtl, texts);

  // ── The ticket ──
  const ticket: TicketBox = { x: tx, y: ty, w: TICKET_W, h: ticketH, cutY };
  if (sober) {
    drawSoberTicket(ctx, ticket, card.bar, card.ink, card.banner, cx, put);
  } else {
    drawPaper(ctx, ticket);
    // the banner, in the winning slice's colour, striped, along the top of the ticket
    drawBanner(ctx, ticket, card.bar, card.stripe);
    drawBannerText(ctx, card.banner, lang, card.ink, cx, ticket, put);
  }

  // the title, the name(s), the note, the ranking: centred, one under the other
  let y = ty + bannerH + 34;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const drawLine = (l: Line) => {
    font(ctx, l.weight, l.size, l.family);
    ctx.fillStyle = l.color;
    put(l.text, cx, y + l.lead * 0.5 + l.size * 0.36, l.size, l.role);
    y += l.lead;
  };
  if (blocks.length) {
    blocks[0].forEach(drawLine);
    y += 10;
  }
  const drawList = (layout: ListLayout, role: string, total: number) => {
    const gap = 40;
    const colW = (inner - gap * (layout.cols - 1)) / layout.cols;
    const lead = layout.size * 1.22;
    const labelSize = Math.max(24, layout.size * 0.5);
    let shown = 0;
    for (const row of layout.rows) {
      if (row.label) {
        font(ctx, 600, labelSize, SANS);
        ctx.fillStyle = "#62626d";
        ctx.textAlign = "center";
        put(row.label, cx, y + labelSize * 1.5 * 0.5 + labelSize * 0.36, labelSize, `${role}-label`);
        y += labelSize * 1.5;
      }
      const perCol = Math.ceil(row.items.length / layout.cols);
      font(ctx, 700, layout.size, face);
      // one column: each line centred, as on the ticket; two: each column's lines start on one
      // axis, and the two columns together are centred
      const lineWidth = (it: { num: string; name: string }) => width(ctx, `${it.num} `) + width(ctx, it.name);
      const colWidths = Array.from({ length: layout.cols }, (_, c) =>
        Math.min(colW, Math.max(0, ...row.items.slice(c * perCol, (c + 1) * perCol).map(lineWidth))));
      const blockW = colWidths.reduce((a, b) => a + b, 0) + gap * (layout.cols - 1);
      row.items.forEach((item, k) => {
        const col = Math.floor(k / perCol);
        const r = k % perCol;
        const numW = width(ctx, `${item.num} `);
        const nameW = width(ctx, item.name);
        const lineW = numW + nameW;
        // (right to left: the first column on the right)
        const order = rtl ? layout.cols - 1 - col : col;
        const shownFirst = rtl ? [...colWidths].reverse() : colWidths;
        const colLeft = cx - blockW / 2 + shownFirst.slice(0, order).reduce((a, b) => a + b, 0) + gap * order;
        const thisW = colWidths[col];
        const left = layout.cols === 1 ? cx - lineW / 2 : rtl ? colLeft + thisW - lineW : colLeft;
        const baseY = y + r * lead + lead * 0.5 + layout.size * 0.36;
        ctx.textAlign = "left";
        ctx.fillStyle = "#84848f";
        put(item.num, rtl ? left + nameW + (numW - width(ctx, item.num)) : left, baseY, layout.size, `${role}-num`);
        ctx.fillStyle = INK;
        put(item.name, rtl ? left : left + numW, baseY, layout.size, role);
      });
      y += perCol * lead;
      shown += row.items.length;
    }
    if (shown < total) {
      font(ctx, 700, layout.size * 0.8, SANS);
      ctx.fillStyle = "#62626d";
      ctx.textAlign = "center";
      put(`+${(total - shown).toLocaleString(lang)}`, cx, y + lead * 0.5 + layout.size * 0.3, layout.size * 0.8, `${role}-more`);
      y += lead;
    }
    ctx.textAlign = "center";
  };
  if (name) {
    const track2 = sober ? -0.025 : -0.01;
    for (const l of name) {
      font(ctx, l.weight, l.size, l.family);
      setSpacing(ctx, spaced(lang) ? track2 : 0, l.size);
      ctx.fillStyle = l.color;
      put(l.text, cx, y + l.lead * 0.5 + l.size * 0.36, l.size, l.role);
      y += l.lead;
    }
    setSpacing(ctx, 0, 10);
  } else if (list) {
    drawList(list, "winner", listBlocks.reduce((k, b) => k + b.names.length, 0));
  }
  if (noteLines.length) {
    y += 16;
    noteLines.forEach(drawLine);
  }
  if (rankLayout) {
    y += 18;
    drawList(rankLayout, "ranking", card.ranking?.names.length ?? 0);
  }

  // the tear line, then the stub: the facts of the draw, the site's name
  if (!sober) drawTear(ctx, ticket);
  drawFacts(ctx, card.facts, ticket, cx, rtl, put);
  drawSite(ctx, card.site, ticket, cx, put);

  const s = card.wheel.slices[card.wheel.index];
  return {
    wheel: { cx, cy, r: R, faceR: wheel.faceR, rotation },
    tip: wheel.tip,
    probe: wheel.probe,
    winColor: s?.color ?? "",
    flat: sober,
    paints: [...new Set(card.wheel.slices.map((sl) => sl.color))],
    ticket: { x: tx, y: ty, w: TICKET_W, h: ticketH },
    texts,
  };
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

/** "resultat-2026-12-14.png": the language's word, then the day of the draw. */
export function cardFileName(base: string, at: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${base}-${at.getFullYear()}-${p(at.getMonth() + 1)}-${p(at.getDate())}.png`;
}
