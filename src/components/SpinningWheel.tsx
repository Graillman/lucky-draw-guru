import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState, useMemo } from "react";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { hapticTick, hapticWin } from "@/lib/haptics";
import { useOptionalLanguage } from "@/contexts/LanguageContext";
import { EXTRA_UI } from "@/i18n/extra";
import { spinShortcutLabel } from "@/hooks/useSpinShortcut";
import { SPIN_INVITE, type SpinInvite } from "@/i18n/spinInvite";
import { weighWords } from "@/i18n/weighWords";
import type { CardWheel } from "@/lib/shareCard";
import { onTwoLines, type Rows } from "@/lib/twoLines";

// Label of the hub button, per interface language (kept short: the hub is small).
const HUB_TEXT: Record<string, [string, string, string]> = {
  en: ["SPIN", "tap to play", "Spin the wheel"],
  fr: ["LANCER", "appuyez ici", "Lancer la roue"],
  es: ["GIRAR", "toca aquí", "Girar la ruleta"],
  de: ["DREHEN", "hier tippen", "Rad drehen"],
  pt: ["GIRAR", "toque aqui", "Girar a roleta"],
  it: ["GIRA", "tocca qui", "Gira la ruota"],
};

// Wheel lettering: Bitter (self-hosted, SIL OFL), a slab serif, the lettering
// of painted signs and board games. Letters it does not have (Cyrillic, CJK,
// Arabic…) come from the system sans, which reads well at the same weight.
const LABEL_FONT = "'RWP Bitter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif";
const LABEL_WEIGHT = 700;
const INK = '#1d1b22';
// The rim is lacquered dark wood; its pins are brass.
const RIM = '#24212b';
const BRASS = '#e3bb5c';
const BRASS_EDGE = '#8f6a1f';

// Black or white lettering, whichever reads on the slice colour. White is kept
// while it has a 3:1 contrast (large bold text), ink is used above that.
const darkTextCache = new Map<string, boolean>();
function needsDarkText(color: string): boolean {
  const known = darkTextCache.get(color);
  if (known !== undefined) return known;
  let dark = false;
  try {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 1;
    const x = probe.getContext('2d', { willReadFrequently: true });
    if (x) {
      x.fillStyle = '#000';
      x.fillStyle = color;
      x.fillRect(0, 0, 1, 1);
      const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
      const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      dark = 1.05 / (luminance + 0.05) < 3;
    }
  } catch { /* keep white */ }
  darkTextCache.set(color, dark);
  return dark;
}

// Text is cut between the characters a reader sees (a Hindi or Thai syllable,
// an emoji with its skin tone…), never inside one.
type GraphemeSegmenter = { segment(input: string): Iterable<{ segment: string }> };
let graphemeSegmenter: GraphemeSegmenter | null | undefined;
export function graphemes(text: string): string[] {
  if (graphemeSegmenter === undefined) {
    const Segmenter = (Intl as unknown as {
      Segmenter?: new (locales?: string, options?: { granularity: 'grapheme' }) => GraphemeSegmenter;
    }).Segmenter;
    try { graphemeSegmenter = Segmenter ? new Segmenter(undefined, { granularity: 'grapheme' }) : null; }
    catch { graphemeSegmenter = null; }
  }
  return graphemeSegmenter ? Array.from(graphemeSegmenter.segment(text), (s) => s.segment) : Array.from(text);
}

// A name longer than `max` characters keeps its first max - 1 and an ellipsis.
// Remembered, since the picture wheel draws its names on every frame.
const clippedNames = new Map<string, string>();
function clipName(text: string, max: number): string {
  if (text.length <= max) return text; // never more characters than UTF-16 units
  const key = `${max}|${text}`;
  let out = clippedNames.get(key);
  if (out === undefined) {
    const chars = graphemes(text);
    out = chars.length > max ? chars.slice(0, max - 1).join('') + '…' : text;
    if (clippedNames.size > 500) clippedNames.clear();
    clippedNames.set(key, out);
  }
  return out;
}

/** The hub word's length, for its font size (`--hub-chars`, read by the hub's CSS). */
export function hubCharsStyle(word: string): CSSProperties {
  return { '--hub-chars': Math.max(1, graphemes(word).length) } as CSSProperties;
}

// ─── The invitation around the hub ("Click to spin", and the keys below) ───
// White lettering on two arcs of the wheel, in an SVG laid over it (it does
// not turn with the wheel), set in the site's UI sans. Its units: the wheel
// box is 1000 wide, so its radius is 500.
const INVITE_WEIGHT = 700;
/** Letter spacing of the two lines, in em (also in the CSS of .wheel-invite). */
const INVITE_TOP_TRACK = 0;
const INVITE_SUB_TRACK = 0.02;
/** Cap height of the line above the hub: 6.5 % of the wheel's diameter, 4.5 % at least for a long line. */
const INVITE_CAP = 65;
const INVITE_CAP_MIN = 45;
/** The line below the hub: 58 % of the size of the line above. */
const INVITE_SUB_RATIO = 0.58;
/** Radius of the arc the words stand on: 52 % of the wheel's radius (55 % for a long line). */
const INVITE_R = 260;
const INVITE_R_LONG = 275;
/** The arc each line may take: a short crown over the top (a long language up to the wider one), and below. */
const INVITE_TOP_SPAN = (130 * Math.PI) / 180;
const INVITE_TOP_SPAN_LONG = (150 * Math.PI) / 180;
const INVITE_SUB_SPAN = (110 * Math.PI) / 180;
const INVITE_SUB_SPAN_LONG = (125 * Math.PI) / 180;
/** A wheel narrower than this keeps its word on the hub and shows no invitation. */
export const INVITE_MIN_PX = 260;
/** The site's UI sans (--sans), for measuring before the SVG is drawn. */
const UI_SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif';

let measureCtx: CanvasRenderingContext2D | null | undefined;
const measured = new Map<string, number>();
function measureFont(): CanvasRenderingContext2D | null {
  if (measureCtx === undefined) {
    try { measureCtx = document.createElement('canvas').getContext('2d'); } catch { measureCtx = null; }
  }
  return measureCtx;
}
function uiSans(): string {
  try {
    return getComputedStyle(document.documentElement).getPropertyValue('--sans').trim() || UI_SANS;
  } catch {
    return UI_SANS;
  }
}
/** A line's advance in em, in the UI sans, bold (letter spacing included). */
function emWidth(text: string, track: number, font: string): number {
  const key = `${font}|${track}|${text}`;
  const known = measured.get(key);
  if (known !== undefined) return known;
  const ctx = measureFont();
  const count = graphemes(text).length;
  let em = count * 0.6;
  if (ctx) {
    ctx.font = `${INVITE_WEIGHT} 100px ${font}`;
    em = ctx.measureText(text).width / 100;
  }
  em += track * count;
  if (measured.size > 200) measured.clear();
  measured.set(key, em);
  return em;
}
/** Cap height of the UI sans, per em (0.70 to 0.73 for the usual system faces). */
function capRatio(font: string): number {
  const key = `${font}|cap`;
  const known = measured.get(key);
  if (known !== undefined) return known;
  const ctx = measureFont();
  let cap = 0.71;
  if (ctx) {
    ctx.font = `${INVITE_WEIGHT} 100px ${font}`;
    const m = ctx.measureText('H');
    if (m.actualBoundingBoxAscent > 40 && m.actualBoundingBoxAscent < 95) cap = m.actualBoundingBoxAscent / 100;
  }
  measured.set(key, cap);
  return cap;
}

export interface InviteLine { text: string; fs: number; r: number; span: number }
export interface InviteLayout { top: InviteLine; sub: InviteLine | null }
/**
 * Where the two lines go, in the SVG's units: font size, radius of the
 * baseline, angle taken. Big and bold, halfway between the hub and the rim,
 * a short crown over the top: the line above stands on an arc of 52 % of the
 * radius, its capitals 6.5 % of the diameter high, within 130 degrees. A line
 * that does not fit takes an arc of 55 % and gets smaller until it fits, down
 * to capitals of 4.5 %; a longer language may then take up to 150 degrees.
 * The line below hangs from the same circle on the other side, letters
 * facing the hub, at 58 % of the size of the line above, within 110 degrees
 * by the same rule. Both are centred on 12 and 6 o'clock.
 */
export function inviteLayout(top: string, sub: string, boxPx: number, hubRatio: number, font: string): InviteLayout {
  const u = 1000 / Math.max(1, boxPx); // units per CSS pixel
  const cap = capRatio(font);
  const em = emWidth(top, INVITE_TOP_TRACK, font);
  // never smaller than 14 px, whatever the wheel
  const px14 = 14 * u;
  let fs = INVITE_CAP / cap;
  const least = Math.max(px14, INVITE_CAP_MIN / cap);
  // a large hub (a themed one) pushes the arc out with it
  const base = Math.max(INVITE_R, hubRatio * 500 + 0.3 * fs + 24);
  let r = base;
  if ((em * fs) / r > INVITE_TOP_SPAN) {
    r = Math.max(base, INVITE_R_LONG);
    fs = Math.min(fs, Math.max(least, (INVITE_TOP_SPAN * r) / em));
    // still too long at the smallest size: the wider arc, then smaller still
    if ((em * fs) / r > INVITE_TOP_SPAN_LONG) fs = Math.max(px14, (INVITE_TOP_SPAN_LONG * r) / em);
  }
  const topLine: InviteLine = { text: top, fs, r, span: (em * fs) / r };
  if (!sub) return { top: topLine, sub: null };
  const emSub = emWidth(sub, INVITE_SUB_TRACK, font);
  // its capitals hang from the circle the line above stands on
  const subAt = (size: number) => ({ size, r: r + cap * size, span: (emSub * size) / (r + cap * size) });
  let fsSub = Math.max(Math.min(px14, fs), fs * INVITE_SUB_RATIO);
  if (subAt(fsSub).span > INVITE_SUB_SPAN) {
    const leastSub = Math.max(Math.min(px14, fsSub), least * INVITE_SUB_RATIO);
    // the size that fills 110 degrees (the radius grows a little with the size)
    let fit = fsSub;
    for (let k = 0; k < 4; k++) fit = (INVITE_SUB_SPAN * (r + cap * fit)) / emSub;
    fsSub = Math.max(leastSub, Math.min(fsSub, fit));
    if (subAt(fsSub).span > INVITE_SUB_SPAN_LONG) {
      for (let k = 0; k < 4; k++) fsSub = (INVITE_SUB_SPAN_LONG * (r + cap * fsSub)) / emSub;
    }
  }
  const s = subAt(fsSub);
  return { top: topLine, sub: { text: sub, fs: s.size, r: s.r, span: s.span } };
}

/** Above this many slices the pins are too close to be handles. */
const WEIGH_MAX = 24;

// ─── The engraved hub (invite="hub") ───
// The invitation on the hub's own cap, like the legend round a coin: units of
// the SVG are hundredths of the hub's diameter.
/** Under this many CSS pixels a hub shows its word alone. */
const MEDAL_MIN_PX = 104;
const MEDAL_R = 34.5;
const MEDAL_FS = 10.6;
const MEDAL_TOP_SPAN = (196 * Math.PI) / 180;
const MEDAL_SUB_SPAN = (120 * Math.PI) / 180;
interface MedalLayout { top: { text: string; fs: number }; sub: { text: string; fs: number; r: number } | null }
function medalLayout(top: string, sub: string, font: string): MedalLayout {
  const fs = Math.min(MEDAL_FS, (MEDAL_TOP_SPAN * MEDAL_R) / emWidth(top, INVITE_TOP_TRACK, font));
  if (!sub) return { top: { text: top, fs }, sub: null };
  // its capitals hang from the circle the words above stand on
  const cap = capRatio(font);
  const small = Math.min(fs * 0.8, (MEDAL_SUB_SPAN * MEDAL_R) / emWidth(sub, INVITE_SUB_TRACK, font));
  return { top: { text: top, fs }, sub: { text: sub, fs: small, r: MEDAL_R + cap * small } };
}

/** A whole circle round the centre, from 6 o'clock (`over`: clockwise, its middle at 12) or from 12 (its middle at 6). */
function inviteCircle(r: number, over: boolean, c = 500): string {
  return over
    ? `M ${c} ${c + r} A ${r} ${r} 0 1 1 ${c} ${c - r} A ${r} ${r} 0 1 1 ${c} ${c + r}`
    : `M ${c} ${c - r} A ${r} ${r} 0 1 0 ${c} ${c + r} A ${r} ${r} 0 1 0 ${c} ${c - r}`;
}

interface Participant {
  pseudo: string;
  weight: number;
}

/** One slice of the wheel (angles in radians, clockwise from 12 o'clock). */
interface Segment {
  pseudo: string;
  weight: number;
  color: string;
  startAngle: number;
  endAngle: number;
}

interface SpinningWheelProps {
  participants: Participant[];
  isSpinning: boolean;
  /**
   * Called when the wheel stops, with the winners, the colour of the winning
   * slice, and the wheel as it stopped (its slices, the winner's, its angle:
   * the result's image card draws it again).
   */
  onComplete: (winners: string[], color?: string, stop?: CardWheel) => void;
  mode: "simple" | "advanced";
  winnersCount: number;
  onSpin?: () => void;
  onTick?: () => void;
  colors?: string[];
  borderStyle?: string; // 'default' | 'white' | 'gold' | 'rainbow' | 'none'
  backgroundImage?: string;
  size?: number; // display size in px, default 480
  displaySize?: string; // CSS length for the on-screen size (overrides the default viewport-based formula)
  spinDuration?: number; // seconds, default 7 (the same on every page)
  clickToSpinLabel?: string;
  clickToSpinSub?: string;
  compact?: boolean; // true = reduced padding for multi-wheel mode
  wheelShape?: string; // 'circle' | 'star6' | 'star8' | 'heart' | 'hexagon'
  hubTheme?: string;   // 'default' | 'gold' | 'fire' | 'ice' | 'cosmic' | 'rose' | 'orange' | 'forest' | 'neon' | 'purple' | 'crimson' | 'teal' | 'amber'
  /** The wheel turns slowly until the first spin (a CSS rotation of the canvas: nothing is redrawn). On by default for a single round wheel. */
  idleAnimation?: boolean;
  centerSpinButton?: boolean; // editorial design: replaces the canvas hub + arc text with a React overlay button (.btn-spin-center). Default true when onSpin is provided.
  /** Each slice also shows its chance, e.g. "25 %" (weighted wheels). */
  showPercent?: boolean;
  /** Called with the colour of the slice under the pointer each time it changes. */
  onPointerColor?: (color: string) => void;
  /**
   * Index of the slice the next spin must stop on, for a result that was drawn
   * before the wheel turns (a Secret Santa name already sealed in a link).
   * Without it the wheel draws its own winner, as everywhere else.
   */
  landOnIndex?: number;
  /** Words on the hub button instead of the language's "SPIN": [word, line under it, label read aloud]. */
  hubLabel?: [string, string, string];
  /** The page spins this wheel with Ctrl+Enter (useSpinShortcut): with a mouse, the hub says so. */
  keysHint?: boolean;
  /**
   * Drawn behind the wheel, centred on it, in the wheel's box (it may reach
   * beyond it): a frame that does not turn, such as a wreath around a
   * Christmas wheel. Purely decorative.
   */
  frame?: ReactNode;
  /** A small printed motif on the slices of a colour, like wrapping paper: colour → motif. */
  slicePatterns?: Record<string, SliceMotif>;
  /** A richer paint for a themed wheel (the Christmas wheel of the Secret Santa). */
  skin?: WheelSkin;
  /**
   * The invitation written round the hub while the wheel waits ("Click to
   * spin" above it, the keys below it). Left out: the words of the interface
   * language (i18n/spinInvite). `false`: none, and the hub keeps its word.
   * `"hub"`: the same words, engraved on the hub itself round a play sign, so
   * nothing is written over the names, which stay at full strength.
   */
  invite?: SpinInvite | false | "hub";
  /**
   * Each new value skips the spin under way: the wheel lands at once on the
   * angle it drew when the spin began (the winner was already decided), and
   * calls onComplete as it would have at the end. Nothing happens when the
   * wheel is not turning.
   */
  skipToken?: number;
  /**
   * How the wheel slows down. "coast" (left out): the curve every wheel of the
   * site was given first. "friction": a real wheel's brake, with a flapper that
   * bends on the last pins, so that a second before the end another name can
   * still come (see frictionSpin).
   */
  drive?: "coast" | "friction";
  /**
   * The brass pins become handles: pulling one along the rim gives one slice
   * what it takes from its neighbour. Called when the pin is let go, with a
   * share per participant (percent, 100 in all). Left out: pins are pins.
   * A round wheel with its rim, alone on the stage, of 2 to 24 slices.
   */
  onWeigh?: (shares: number[]) => void;
  /**
   * Long lists (the home tool). A name is written whole down to 10.5 px before it is
   * cut, whatever the size of the wheel: a hundred full names hold on a large wheel
   * (the smallest lettering used to grow with the wheel, and cut them from about
   * sixty). And past CROWDED slices the wheel keeps its colours: no divider is drawn
   * between two slices too thin for a name. Left out: the lettering the wheel had.
   */
  fineNames?: boolean;
}

/** One slice as a skin sees it (angles in radians, clockwise from 12 o'clock). */
export type WheelSlice = Readonly<Segment>;
/** The wheel's measures a skin draws with, in CSS pixels (`scale` = size / 480). */
export interface WheelGeometry { sz: number; center: number; radius: number; faceR: number; scale: number; rimW: number; percent: boolean }
/**
 * A skin paints on the wheel's face, in the bitmaps the wheel is drawn from:
 * it turns with the wheel and costs nothing per frame. A wheel without a skin
 * is drawn exactly as before.
 */
export interface WheelSkin {
  /** Tells two skins apart: the bitmaps are drawn again when it changes. */
  id: string;
  /** Over the flat colours of the slices, under the dividers and the names. */
  paintUnder?: (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, slices: readonly WheelSlice[], g: WheelGeometry) => void;
  /** The lines between slices: colour, and width in px on a 480 px wheel. */
  divider?: { color: string; width: number };
  /** Ink of the names, on dark and on light slices. */
  ink?: { onDark: string; onLight: string };
  /** A soft shade (or light) under the letters, on dark and on light slices: `y` and `blur` in px on a 480 px wheel. */
  halo?: { onDark: string; onLight: string; blur: number; y?: number };
  /** The face of the names, in place of the wheel's own (the device's fonts need no download); `chance`: the weight of the odds. With a face of its own, a wheel that shows its odds letters its slices on two lines when they gain by it (lib/twoLines.ts). */
  font?: { family: string; weight: number; chance?: number };
  /** The largest a name is written, as a share of the face's radius (0.19 without it). */
  labelMax?: number;
  /** The face is flush with its rim: no shade along the edge. */
  flat?: boolean;
  /** Width of the rim on a 480 px wheel (12 without it). */
  rimWidth?: number;
  /** Room kept between the rim and the names, on a 480 px wheel (12 without it): a border painted along the rim. */
  labelInset?: number;
  /**
   * The rim, its pins and what lies over the lines between slices, in place of
   * the dark wood and the brass. `pins`: their centres (x, y, x, y…), one per
   * slice boundary. `g.percent`: the wheel shows its odds.
   */
  paintRim?: (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, slices: readonly WheelSlice[], g: WheelGeometry, pins: readonly number[]) => void;
}

/** Motifs printed on a slice: polka dots, candy stripes, little stars, snowflakes. */
export type SliceMotif = 'dots' | 'stripes' | 'stars' | 'flakes';

/** The page's canvas, or one of the offscreen bitmaps the wheel is drawn into once. */
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

// One tile of a motif, drawn once per size and reused as a fill (cheap during
// a spin). `ink` is the motif's colour; the tile is transparent elsewhere.
function motifTile(kind: SliceMotif, ink: string, cssSize: number, dpr: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const px = Math.max(8, Math.round(cssSize * dpr));
  const tile = document.createElement('canvas');
  tile.width = tile.height = px;
  const c = tile.getContext('2d');
  if (!c) return null;
  c.fillStyle = ink;
  c.strokeStyle = ink;
  const u = px / 24; // the tile is designed on a 24-unit grid
  const star = (x: number, y: number, r: number) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) c.moveTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
      else c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
    }
    c.closePath();
    c.fill();
  };
  const flake = (x: number, y: number, r: number) => {
    c.lineWidth = Math.max(1, 1.1 * u);
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      c.moveTo(x - r * Math.cos(a), y - r * Math.sin(a));
      c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
    }
    c.stroke();
  };
  switch (kind) {
    case 'dots':
      // staggered polka dots: the corners and the centre make a diagonal grid
      for (const [x, y] of [[6, 6], [18, 18]]) { c.beginPath(); c.arc(x * u, y * u, 2.3 * u, 0, Math.PI * 2); c.fill(); }
      break;
    case 'stripes':
      // candy stripes at 45°, drawn over the edges so they join from tile to tile
      c.lineWidth = 4.2 * u;
      c.beginPath();
      for (let k = -24; k <= 48; k += 12) { c.moveTo(k * u, 0); c.lineTo((k + 24) * u, 24 * u); }
      c.stroke();
      break;
    case 'stars':
      star(6 * u, 6.5 * u, 3.2 * u);
      star(18 * u, 18.5 * u, 2.4 * u);
      break;
    case 'flakes':
      flake(6 * u, 6 * u, 3.4 * u);
      flake(18 * u, 18 * u, 2.6 * u);
      break;
  }
  return tile;
}

/** The fill of a motif on a slice of `color`, made once per motif, colour, size and density. */
function motifFill(
  cache: Map<string, CanvasPattern | null>, ctx: Ctx2D,
  kind: SliceMotif, color: string, scale: number, dpr: number,
): CanvasPattern | null {
  const key = `${kind}|${color}|${scale.toFixed(3)}|${dpr}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  if (cache.size > 64) cache.clear();
  // Light paper takes a red print, dark paper a white one; both stay faint
  // enough for the names written over them.
  const ink = needsDarkText(color) ? 'rgba(168, 30, 52, 0.17)' : 'rgba(255, 250, 238, 0.2)';
  let fill: CanvasPattern | null = null;
  const tile = motifTile(kind, ink, 26 * scale, dpr);
  if (tile) {
    fill = ctx.createPattern(tile, 'repeat');
    // the tile was drawn at the screen's density: shown at its size in CSS pixels
    try { fill?.setTransform(new DOMMatrix().scale(1 / dpr)); } catch { /* old browsers: a coarser print */ }
  }
  cache.set(key, fill);
  return fill;
}

// Paint, not neon: eight enamel colours of a painted fairground wheel. Dark and
// light paints alternate, warm and cool too, so two neighbours never look alike
// and the order never reads as a rainbow gradient.
export const DEFAULT_COLORS = [
  '#e0452f', // vermilion
  '#f4b72f', // marigold
  '#2d5cc8', // cobalt
  '#f28c9b', // rose
  '#178f66', // jade
  '#f08a2a', // tangerine
  '#5b47a8', // violet
  '#7cc4d6', // sky
];

/** The flapper's drawing: a lacquered tongue on a brass pivot. */
const FLAPPER = (
  <svg viewBox="0 0 64 40" focusable="false">
    <path className="wheel-flapper-body" d="M2 20 L42 6.5 Q60 6 60 20 Q60 34 42 33.5 Z" fill="currentColor" />
    <path d="M9 17.6 L41 8.9" stroke="rgba(255,255,255,0.22)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    <circle cx="45" cy="20" r="6.2" fill={BRASS} stroke={BRASS_EDGE} strokeWidth="1.4" />
    <circle cx="43.3" cy="18.3" r="2" fill="rgba(255,250,228,0.85)" />
  </svg>
);

/** The wheel before its list is known: the ring, the slices, the pins, and no name. A page is
 *  written with it, in the boxes the wheel takes when its code wakes, so that nothing moves and
 *  nobody is shown an example in place of the list they left on their device. */
export const WheelPoster = () => {
  const n = DEFAULT_COLORS.length;
  const at = (i: number, r: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [(Math.cos(a) * r).toFixed(1), (Math.sin(a) * r).toFixed(1)];
  };
  return (
    <div className="wheel-root wheel-poster" aria-hidden="true">
      <div className="wheel-box is-fluid">
        <div className="wheel-disc has-shadow">
          <svg className="wheel-face" viewBox="-500 -500 1000 1000" focusable="false">
            <circle r="494.5" fill={RIM} />
            {DEFAULT_COLORS.map((c, i) => (
              <path key={c} d={`M0 0L${at(i, 472).join(" ")}A472 472 0 0 1 ${at(i + 1, 472).join(" ")}Z`} fill={c} stroke="#fffdf8" strokeWidth="3" />
            ))}
            {DEFAULT_COLORS.map((c, i) => (
              <circle key={c} cx={at(i, 483)[0]} cy={at(i, 483)[1]} r="7" fill={BRASS} stroke={BRASS_EDGE} strokeWidth="1.5" />
            ))}
          </svg>
        </div>
        <div className="wheel-flapper"><div className="wheel-flapper-arm">{FLAPPER}</div></div>
        <span className="btn-spin-center" />
      </div>
    </div>
  );
};

// Colour of slice i of n: the palette in turn, except that the last slice never
// takes the colour of the first one, which it touches. `band`: how many
// neighbours share a colour (sliceBand: a crowded wheel is painted in bands).
export function sliceColor(palette: string[], i: number, n: number, band = 1): string {
  if (band > 1) { i = Math.floor(i / band); n = Math.ceil(n / band); }
  const k = palette.length;
  if (k > 2 && n > 1 && i === n - 1 && (n - 1) % k === 0) return palette[Math.floor(k / 2)];
  return palette[i % k];
}

// ── Hub theme presets ───────────────────────────────────────────────────────
const HUB_PRESETS: Record<string, { bg: [string, string, string]; border: string; inner: string; dot: string }> = {
  gold:    { bg: ['#4a3800', '#2e2200', '#1a1200'], border: '#ffd700', inner: 'rgba(255,215,0,0.5)',    dot: '#ffd700' },
  fire:    { bg: ['#4a0800', '#2e0400', '#1a0000'], border: '#ff4500', inner: 'rgba(255,69,0,0.5)',     dot: '#ff6d00' },
  ice:     { bg: ['#00203a', '#001020', '#00080f'], border: '#00c8ff', inner: 'rgba(0,200,255,0.5)',    dot: '#7ae7ff' },
  cosmic:  { bg: ['#1a0038', '#0d001f', '#06000f'], border: '#c77dff', inner: 'rgba(199,125,255,0.5)', dot: '#e0aaff' },
  rose:    { bg: ['#2d0015', '#180008', '#0a0003'], border: '#ff85c1', inner: 'rgba(255,133,193,0.5)', dot: '#ff85c1' },
  orange:  { bg: ['#3d1800', '#200d00', '#0f0600'], border: '#ff9e0d', inner: 'rgba(255,158,13,0.5)',  dot: '#ffba08' },
  forest:  { bg: ['#001f08', '#001004', '#000802'], border: '#52b788', inner: 'rgba(82,183,136,0.5)',  dot: '#74c69d' },
  neon:    { bg: ['#00101a', '#000810', '#000408'], border: '#0af5ff', inner: 'rgba(10,245,255,0.5)',   dot: '#0af5ff' },
  purple:  { bg: ['#150030', '#0a0018', '#04000a'], border: '#9d4edd', inner: 'rgba(157,78,221,0.5)',  dot: '#c77dff' },
  crimson: { bg: ['#300000', '#180000', '#080000'], border: '#e53e3e', inner: 'rgba(229,62,62,0.5)',   dot: '#fc8181' },
  teal:    { bg: ['#001820', '#000c10', '#000608'], border: '#14b8a6', inner: 'rgba(20,184,166,0.5)',  dot: '#2dd4bf' },
  amber:   { bg: ['#2e1a00', '#180e00', '#080500'], border: '#f59e0b', inner: 'rgba(245,158,11,0.5)',  dot: '#fbbf24' },
};

// ── Wheel shape path helpers ─────────────────────────────────────────────────
function pathStar(ctx: Ctx2D, cx: number, cy: number, r: number, points: number) {
  const innerR = r * 0.44;
  const step = Math.PI / points;
  ctx.beginPath();
  for (let i = 0; i < 2 * points; i++) {
    const ri = i % 2 === 0 ? r : innerR;
    const angle = i * step - Math.PI / 2;
    const x = cx + ri * Math.cos(angle);
    const y = cy + ri * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function pathHeart(ctx: Ctx2D, cx: number, cy: number, r: number) {
  const s = r / 100; // larger scale to fill the wheel area
  const ox = cx, oy = cy + r * 0.05;
  ctx.beginPath();
  ctx.moveTo(ox, oy + 70 * s);
  ctx.bezierCurveTo(ox - 20 * s, oy + 40 * s, ox - 130 * s, oy + 20 * s, ox - 130 * s, oy - 35 * s);
  ctx.bezierCurveTo(ox - 130 * s, oy - 90 * s, ox - 65 * s, oy - 110 * s, ox, oy - 65 * s);
  ctx.bezierCurveTo(ox + 65 * s, oy - 110 * s, ox + 130 * s, oy - 90 * s, ox + 130 * s, oy - 35 * s);
  ctx.bezierCurveTo(ox + 130 * s, oy + 20 * s, ox + 20 * s, oy + 40 * s, ox, oy + 70 * s);
  ctx.closePath();
}

function pathHexagon(ctx: Ctx2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawShapePath(ctx: Ctx2D, cx: number, cy: number, r: number, shape: string) {
  switch (shape) {
    case 'star6':   pathStar(ctx, cx, cy, r, 6); break;
    case 'star8':   pathStar(ctx, cx, cy, r, 8); break;
    case 'heart':   pathHeart(ctx, cx, cy, r); break;
    case 'hexagon': pathHexagon(ctx, cx, cy, r); break;
    default: ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); break;
  }
}

// ── The wheel's picture ──────────────────────────────────────────────────────
// What turns with the wheel (slices, motifs, names, rim, pins, the canvas hub)
// is drawn once into offscreen bitmaps, at the wheel's angle of the moment.
// A frame of a spin only turns and copies that picture, then draws over it
// what changes from frame to frame (the glint of the pins, the flash of the
// winning slice, the names over a picture, which stay upright) and what stands
// still (a shaped wheel's outline, the hub over a picture). A frame of a wheel
// of 3,000 names costs what a frame of a wheel of 10 costs. When the wheel
// comes to rest the bitmaps are drawn again at its angle: a still wheel is as
// sharp as one drawn straight on the canvas.

/** Everything the wheel's picture depends on, apart from its slices and its angle. */
interface Look {
  /** The canvas, in CSS pixels. */
  sz: number;
  dpr: number;
  /** sz / 480: every fixed size was designed for a 480 px wheel. */
  scale: number;
  center: number;
  radius: number;
  shape: string;
  useShape: boolean;
  rimW: number;
  faceR: number;
  border: string;
  /** A background picture covers the face; the names are written over it. */
  picture: boolean;
  /** The hub is drawn on the canvas (no spin button over it). */
  canvasHub: boolean;
  hub: { bg: [string, string, string]; border: string; inner: string; dot: string };
  patterns?: Record<string, SliceMotif>;
  percent: boolean;
  skin?: WheelSkin;
  /** The lettering of long lists (SpinningWheelProps.fineNames). */
  fine?: boolean;
}

/** The lettering of one slice (an empty text: none). */
interface SliceLabel { text: string; fs: number; dark: boolean; pct?: string; pfs?: number; reserve?: number; rows?: Rows }

/**
 * Past this many slices, a slice too thin to hold readable lettering stays
 * plain paint: no name, and no divider between two such slices. A wheel of a
 * thousand names keeps its colours instead of turning into a beige and grey
 * blur (Wheel of Names caps the names it shows in the same spirit). Up to it,
 * the wheel is drawn as it always was.
 */
const CROWDED = 300;
/**
 * On a crowded wheel (fineNames), how many neighbouring slices share a colour. A
 * thousand slices of 2 px, each of another colour, blend into one dull brown; in
 * bands of seven, about 150 around the wheel, the colours are seen again.
 */
export const sliceBand = (n: number): number => (n > CROWDED ? Math.ceil(n / 150) : 1);
/** The smallest lettering of a name too long for its slice, in CSS px: below
 *  it the name is cut and ends with "…" instead of shrinking to dust. */
const READABLE_PX = 12;
/** The same, for the lettering of long lists (fineNames): small print, still read without effort. */
const FINE_PX = 10.5;
/** In a skin's own face, a name is written whole down to this size rather than cut. */
const LEAST_PX = 11;

// The chance of a slice in the page's language ("25 %", "2,5 %"), one
// formatter per language and precision.
const shareFormats = new Map<string, Intl.NumberFormat | null>();
function formatShare(share: number): string {
  const lang = document.documentElement.lang || 'en';
  // One decimal where there is one: eight equal slices say 12.5 %, not 13 % each.
  const digits = 1;
  const key = `${lang}|${digits}`;
  let format = shareFormats.get(key);
  if (format === undefined) {
    try { format = new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: digits }); }
    catch { format = null; }
    shareFormats.set(key, format);
  }
  return format ? format.format(share) : `${Math.round(share * 1000) / 10}%`;
}

/** The face of the names at a size: the skin's, or the wheel's own. */
function labelFace(skin: WheelSkin | undefined, px: number, weight = skin?.font?.weight ?? LABEL_WEIGHT): string {
  return `${weight} ${px}px ${skin?.font?.family ?? LABEL_FONT}`;
}

/** Words, size and ink of every slice's name (and chance), measured once per list. */
function sliceLabels(ctx: Ctx2D, segs: Segment[], look: Look): SliceLabel[] {
  const { faceR, scale, sz } = look;
  // Lettering runs from the hub to the rim, so the name under the flapper
  // (3 o'clock) reads level, left to right, as on a real prize wheel.
  const rOut = faceR - Math.round((look.skin?.labelInset ?? 12) * scale);
  const rMin = Math.max(sz * 0.1222 + 12 * scale, faceR * 0.27);
  const minFs = look.fine ? Math.max(7, Math.min(9 * scale, FINE_PX)) : Math.max(7, 9 * scale);
  const readable = look.fine ? FINE_PX : Math.max(READABLE_PX, minFs);
  const crowded = segs.length > CROWDED;
  // The shortest a name is ever cut to: a wide letter and "…".
  ctx.font = labelFace(look.skin, 100);
  const cutUnit = Math.max(1, ctx.measureText('W…').width) / 100;
  const labels = segs.map((segment): SliceLabel => {
    const segAngle = segment.endAngle - segment.startAngle;
    const dark = needsDarkText(segment.color);
    // Weighted wheels: the chance sits at the rim, the name just inside it.
    let pct: string | undefined;
    let pfs = 0;
    let reserve = 0;
    if (look.percent) {
      pfs = Math.floor(Math.min(faceR * 0.085, 2 * rOut * Math.tan(Math.min(segAngle, 1.2) / 2) * 0.62));
      if (pfs >= minFs) {
        pct = formatShare(segAngle / (Math.PI * 2));
        ctx.font = labelFace(look.skin, pfs);
        reserve = ctx.measureText(pct).width + pfs * 0.55;
      }
    }
    // A crowded wheel leaves blank a slice too thin to hold readable lettering.
    if (crowded && segAngle < Math.PI &&
      2 * (rOut - reserve - cutUnit * readable) * Math.tan(segAngle / 2) * 0.86 < readable * 0.92) {
      return { text: '', fs: 0, dark };
    }
    let unit = 1;
    const fit = (t: string) => {
      ctx.font = labelFace(look.skin, 100);
      unit = Math.max(1, ctx.measureText(t).width) / 100; // text width per px of font size
      let fs = Math.min(faceR * (look.skin?.labelMax ?? 0.19), (rOut - reserve - rMin) / unit);
      if (look.skin?.font && segAngle < Math.PI) {
        // (the size at which the test below is just met, without its steps)
        const k = 1.72 * Math.tan(segAngle / 2);
        return Math.min(fs, (k * (rOut - reserve)) / (0.92 + k * unit));
      }
      for (let k = 0; k < 10; k++) {
        const rIn = rOut - reserve - unit * fs;
        const room = segAngle >= Math.PI ? Infinity : 2 * rIn * Math.tan(segAngle / 2) * 0.86;
        if (fs * 0.92 <= room) break;
        fs *= 0.88;
      }
      return fs;
    };
    const base = segment.pseudo.trim();
    let text = base;
    let fs = fit(text);
    // A name is never lettered smaller than its own chance while the chance
    // can give it room: the two end close to one size.
    for (let k = 0; pct && k < 4 && fs < pfs && pfs > readable; k++) {
      pfs = Math.max(readable, Math.floor((fs + pfs) / 2));
      ctx.font = labelFace(look.skin, pfs);
      reserve = ctx.measureText(pct).width + pfs * 0.55;
      fs = fit(text);
    }
    if (fs < readable && (rOut - reserve - rMin) / unit < (look.skin?.font ? LEAST_PX : readable)) {
      // Too long to be read whole, on a slice wide enough for readable
      // lettering: as many characters as fit at that size, then "…".
      const chars = graphemes(base);
      const cut = (k: number) => chars.slice(0, k).join('').trimEnd() + '…';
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
      // Too long to read at the smallest size: shortened, a whole
      // character at a time (see graphemes).
      const chars = graphemes(base);
      let len = chars.length;
      while (fs < minFs && len > 3) {
        len = Math.max(3, Math.floor(len * 0.8));
        text = chars.slice(0, len).join('').trimEnd() + '…';
        fs = fit(text);
      }
    }
    return { text, fs: Math.max(6, Math.floor(fs)), dark, pct, pfs, reserve };
  });
  if (!look.percent || !look.skin?.font || crowded) return labels;
  // The odds shown, in a skin's own face: the chance goes under the name.
  ctx.font = labelFace(look.skin, 100);
  return onTwoLines(labels, segs.map((seg) => seg.pseudo.trim()), segs.map((seg) => seg.endAngle - seg.startAngle), {
    rOut, rMin, readable,
    largest: faceR * (look.skin.labelMax ?? 0.19),
    chanceMax: faceR * 0.085,
    chanceFair: faceR * 0.058,
    least: LEAST_PX,
    measure: (t) => Math.max(1, ctx.measureText(t).width) / 100,
    characters: graphemes,
  });
}

/** The paint of the slices: flat colour, no gradient (white under a picture). */
function drawUnder(ctx: Ctx2D, segs: Segment[], look: Look, motifs: Map<string, CanvasPattern | null>) {
  const { center, faceR, picture, patterns, scale, dpr } = look;
  segs.forEach((segment) => {
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, faceR, segment.startAngle - Math.PI / 2, segment.endAngle - Math.PI / 2);
    ctx.closePath();
    // With a picture, slices are white so the image drawn afterwards covers them.
    ctx.fillStyle = picture ? 'rgba(255,255,255,1)' : segment.color;
    ctx.fill();
    // A printed motif, like wrapping paper (same path, filled with the tile).
    const motif = !picture && patterns ? patterns[segment.color] : undefined;
    if (motif) {
      const fill = motifFill(motifs, ctx, motif, segment.color, scale, dpr);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    }
  });
  if (!picture && look.skin?.paintUnder) {
    ctx.save();
    try { look.skin.paintUnder(ctx, segs, look); } catch { /* a skin never stops the wheel */ }
    ctx.restore();
  }
}

/** The winning slice flashes when the wheel stops (over its paint, under its name). */
function drawFlash(ctx: Ctx2D, sg: Segment, look: Look, alpha: number) {
  const { center, faceR } = look;
  ctx.beginPath();
  ctx.moveTo(center, center);
  ctx.arc(center, center, faceR, sg.startAngle - Math.PI / 2, sg.endAngle - Math.PI / 2);
  ctx.closePath();
  ctx.fillStyle = `rgba(255,252,236,${alpha.toFixed(3)})`;
  ctx.fill();
}

/** A four-pointed twinkle, white, with a little bloom. */
function drawTwinkle(ctx: Ctx2D, x: number, y: number, r: number, alpha: number) {
  if (alpha <= 0.01 || r <= 0.5) return;
  const star = (rr: number) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const d = i % 2 === 0 ? rr : rr * 0.26;
      if (i === 0) ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      else ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
  };
  ctx.fillStyle = `rgba(255,246,214,${(alpha * 0.35).toFixed(3)})`;
  star(r * 1.6);
  ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
  star(r);
  ctx.fill();
}

/**
 * The quiet sparkle round the winning slice, for a second (`k` from 0 to 1):
 * its outline lights up, a bright line on a soft bloom with a faint dark
 * edge under it, so it shows on pale paints and on every skin too; three
 * twinkles run along its rim. Drawn in the wheel's turned space, over the
 * names. (The bloom is a few wide strokes, not a blur: light on a phone.)
 */
function drawWinGlow(ctx: Ctx2D, sg: Segment, look: Look, k: number) {
  const { center, faceR, scale } = look;
  const env = k < 0.16 ? k / 0.16 : k > 0.68 ? Math.max(0, (1 - k) / 0.32) : 1;
  if (env <= 0) return;
  const r = faceR - Math.max(1.5, 2.5 * scale);
  const a0 = sg.startAngle - Math.PI / 2;
  const a1 = sg.endAngle - Math.PI / 2;
  const outline = () => {
    ctx.beginPath();
    if (a1 - a0 < Math.PI * 2 - 1e-6) ctx.moveTo(center, center);
    ctx.arc(center, center, r, a0, a1);
    ctx.closePath();
  };
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  outline();
  ctx.strokeStyle = `rgba(22,14,34,${(0.3 * env).toFixed(3)})`;
  ctx.lineWidth = Math.max(3, 5.5 * scale);
  ctx.stroke();
  for (const [w, a] of [[18, 0.12], [10, 0.24], [5, 0.55], [2.6, 1]] as const) {
    outline();
    ctx.strokeStyle = `rgba(255,${w > 4 ? 244 : 255},${w > 4 ? 206 : 255},${(a * env).toFixed(3)})`;
    ctx.lineWidth = Math.max(w / 4, w * scale);
    ctx.stroke();
  }
  // twinkles along the rim of the slice, each brightening and fading in turn
  for (let i = 0; i < 3; i++) {
    const p = (0.12 + i / 3 + k * 0.5) % 1;
    const a = a0 + (a1 - a0) * p;
    const tw = Math.sin(Math.PI * ((k * 1.6 + i * 0.33) % 1));
    drawTwinkle(ctx, center + Math.cos(a) * r, center + Math.sin(a) * r, (5 + 7 * tw) * scale, env * (0.4 + 0.6 * tw));
  }
  ctx.restore();
}

function drawLabels(ctx: Ctx2D, segs: Segment[], labels: SliceLabel[], look: Look) {
  const { center, faceR, scale } = look;
  const rOut = faceR - Math.round((look.skin?.labelInset ?? 12) * scale);
  labels.forEach((label, i) => {
    const segment = segs[i];
    if (!segment || !label.text) return;
    const mid = (segment.startAngle + segment.endAngle) / 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(mid);
    ctx.font = labelFace(look.skin, label.fs);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = label.dark ? (look.skin?.ink?.onLight ?? INK) : (look.skin?.ink?.onDark ?? '#fffdf8');
    const halo = look.skin?.halo;
    if (halo) {
      ctx.shadowColor = label.dark ? halo.onLight : halo.onDark;
      ctx.shadowBlur = halo.blur * scale * look.dpr;
      ctx.shadowOffsetY = (halo.y ?? 0) * scale * look.dpr;
    }
    const [up, down] = label.rows ?? [0, 0];
    ctx.fillText(label.text, rOut - (label.reserve ?? 0), up + label.fs * 0.06);
    if (label.pct && label.pfs) {
      // quieter than the name: a lighter weight of the skin's face, or a paler ink
      const light = look.skin?.font?.chance;
      ctx.font = labelFace(look.skin, label.pfs, light);
      if (!light) ctx.globalAlpha = 0.85;
      ctx.fillText(label.pct, rOut, down + label.pfs * 0.04);
    }
    ctx.restore();
  });
}

/** The rim is the skin's: only while the visitor has not chosen another one in the settings. */
function ownRim(look: Look): boolean {
  return !!look.skin?.paintRim && look.border === 'default';
}

function pegRadius(look: Look): number {
  return Math.max(1.6, Math.min(look.rimW * 0.3, 3.4 * look.scale));
}

/** Centres of the pins (x, y, x, y…): one per slice boundary, 60 at most. */
function pinPoints(segs: Segment[], look: Look): number[] {
  const out: number[] = [];
  if (look.rimW <= 0) return out;
  const ringR = look.radius - look.rimW / 2;
  const step = Math.max(1, Math.ceil(segs.length / 60));
  segs.forEach((segment, i) => {
    if (i % step) return;
    const a = segment.startAngle - Math.PI / 2;
    out.push(look.center + Math.cos(a) * ringR, look.center + Math.sin(a) * ringR);
  });
  return out;
}

/** Center circle (hub), themed: drawn when no spin button covers the centre. */
function drawHub(ctx: Ctx2D, look: Look) {
  const { center, scale, hub } = look;
  const hubR = Math.round(30 * scale);
  const centerGrad = ctx.createRadialGradient(center - Math.round(5 * scale), center - Math.round(5 * scale), 0, center, center, Math.round(35 * scale));
  centerGrad.addColorStop(0, hub.bg[0]);
  centerGrad.addColorStop(0.5, hub.bg[1]);
  centerGrad.addColorStop(1, hub.bg[2]);
  ctx.beginPath();
  ctx.arc(center, center, hubR, 0, Math.PI * 2);
  ctx.fillStyle = centerGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(center, center, hubR, 0, Math.PI * 2);
  ctx.strokeStyle = hub.border;
  ctx.lineWidth = Math.round(4 * scale);
  ctx.shadowColor = hub.border;
  ctx.shadowBlur = Math.round(15 * scale);
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(center, center, Math.round(18 * scale), 0, Math.PI * 2);
  ctx.strokeStyle = hub.inner;
  ctx.lineWidth = Math.round(2 * scale);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(center, center, Math.round(6 * scale), 0, Math.PI * 2);
  ctx.fillStyle = hub.dot;
  ctx.fill();
}

/** What turns with the wheel over its paint: the shade under the rim, the
 *  dividers, the names, the rim and its pins (their glint is drawn per frame:
 *  drawGlints), and the hub when the canvas draws it. */
function drawOver(ctx: Ctx2D, segs: Segment[], labels: SliceLabel[] | null, look: Look, pins: number[], lettered: SliceLabel[] | null = null) {
  const { center, faceR, rimW, radius, scale, border } = look;
  if (!look.picture) {
    // The face sits a little below the rim: a narrow shade along its edge.
    // (Round, so it looks the same at every angle of the wheel.)
    if (rimW > 0 && !look.skin?.flat) {
      const shade = ctx.createRadialGradient(center, center, faceR * 0.9, center, center, faceR);
      shade.addColorStop(0, 'rgba(20,14,6,0)');
      shade.addColorStop(1, 'rgba(20,14,6,0.2)');
      ctx.beginPath();
      ctx.arc(center, center, faceR, 0, Math.PI * 2);
      ctx.fillStyle = shade;
      ctx.fill();
    }

    // Dividers: thin painted lines between slices. On a crowded wheel, only
    // along the slices that carry a name.
    if (segs.length > 1) {
      const n = segs.length;
      // (`lettered`: the names are drawn apart, on a bitmap of their own; which slices carry one is still known)
      const named = n > CROWDED ? labels ?? (look.fine ? lettered : null) : null;
      const line = look.skin?.divider;
      ctx.strokeStyle = line?.color ?? 'rgba(255,251,242,0.9)';
      ctx.lineWidth = Math.max(1, (n > 40 ? 1 : line?.width ?? 1.6) * scale);
      ctx.beginPath();
      segs.forEach((segment, i) => {
        if (named && !named[i]?.text && !named[(i + n - 1) % n]?.text) return;
        const a = segment.startAngle - Math.PI / 2;
        ctx.moveTo(center, center);
        ctx.lineTo(center + Math.cos(a) * faceR, center + Math.sin(a) * faceR);
      });
      ctx.stroke();
    }

    if (labels) drawLabels(ctx, segs, labels, look);
  }

  // Rim with one pin per slice boundary: the flapper clicks on the pins.
  if (rimW > 0 && ownRim(look)) {
    ctx.save();
    try { look.skin?.paintRim?.(ctx, segs, look, pins); } catch { /* a skin never stops the wheel */ }
    ctx.restore();
  } else if (rimW > 0) {
    const ringR = radius - rimW / 2;
    ctx.beginPath();
    ctx.arc(center, center, ringR, 0, Math.PI * 2);
    ctx.strokeStyle = border === 'gold' ? '#c99a2e' : border === 'white' ? '#fbf8f1' : RIM;
    ctx.lineWidth = rimW;
    ctx.stroke();
    // the turned inner edge of the rim catches a little light
    ctx.beginPath();
    ctx.arc(center, center, faceR + Math.max(0.5, 0.6 * scale), 0, Math.PI * 2);
    ctx.strokeStyle = border === 'white' ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.18)';
    ctx.lineWidth = Math.max(1, scale);
    ctx.stroke();
    if (border === 'rainbow') {
      const steps = 12;
      for (let ri = 0; ri < steps; ri++) {
        ctx.beginPath();
        ctx.arc(center, center, radius - rimW / 2, (ri / steps) * Math.PI * 2 - Math.PI / 2, ((ri + 1) / steps) * Math.PI * 2 - Math.PI / 2);
        ctx.strokeStyle = `hsl(${ri * (360 / steps)}, 100%, 55%)`;
        ctx.lineWidth = rimW * 0.45;
        ctx.stroke();
      }
    }
    // Brass pin heads.
    const pegR = pegRadius(look);
    ctx.beginPath();
    for (let k = 0; k < pins.length; k += 2) {
      ctx.moveTo(pins[k] + pegR, pins[k + 1]);
      ctx.arc(pins[k], pins[k + 1], pegR, 0, Math.PI * 2);
    }
    ctx.fillStyle = border === 'white' ? INK : BRASS;
    ctx.fill();
    if (border !== 'white') {
      ctx.strokeStyle = BRASS_EDGE;
      ctx.lineWidth = Math.max(0.6, 0.7 * scale);
      ctx.stroke();
    }
  }

  if (look.canvasHub) drawHub(ctx, look);
}

/** The glint of the brass pins stays up and to the left whatever the angle of
 *  the wheel, like a light in the room: drawn at each frame, in the turned space. */
function drawGlints(ctx: Ctx2D, pins: number[], look: Look, rotation: number) {
  const pegR = pegRadius(look);
  const off = pegR * 0.38;
  const gx = -off * Math.cos(rotation) - off * Math.sin(rotation);
  const gy = off * Math.sin(rotation) - off * Math.cos(rotation);
  const gr = Math.max(0.6, pegR * 0.34);
  ctx.beginPath();
  for (let k = 0; k < pins.length; k += 2) {
    ctx.moveTo(pins[k] + gx + gr, pins[k + 1] + gy);
    ctx.arc(pins[k] + gx, pins[k + 1] + gy, gr, 0, Math.PI * 2);
  }
  ctx.fillStyle = 'rgba(255,250,228,0.85)';
  ctx.fill();
}

/** A name over a picture reads upside down on the left half of the wheel: it is turned half a turn there. */
function upsideDown(textMidAngle: number, rotation: number): boolean {
  const visualAngle = ((textMidAngle + rotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  return visualAngle > Math.PI / 2 && visualAngle < Math.PI * 3 / 2;
}

/** On a crowded wheel, a name over a picture is written only where its slice is as wide as its letters are tall. */
function pictureNameFits(seg: Segment, look: Look): boolean {
  const segAngle = seg.endAngle - seg.startAngle;
  if (segAngle >= Math.PI) return true;
  const textR = look.radius * 0.6;
  const name = clipName(seg.pseudo, 15);
  const fontSize = Math.max(8, Math.round(Math.min((2 * textR * Math.sin(segAngle / 2) * 0.82) / (name.length * 0.52), look.radius * 0.22)));
  return 2 * textR * Math.sin(segAngle / 2) >= fontSize;
}

/**
 * Over a picture: the dividers and the names, white with a dark halo, drawn
 * turned by `rotation`. `flip` turns every name half a turn (true) or none
 * (false), for the two bitmaps a spin is drawn from; null decides name by
 * name, so that each reads upright at this angle.
 */
function drawPictureWords(ctx: Ctx2D, segs: Segment[], look: Look, rotation: number, flip: boolean | null) {
  const { center, radius, scale } = look;
  const n = segs.length;
  const shown = n > CROWDED ? segs.map((seg) => pictureNameFits(seg, look)) : null;
  ctx.save();
  ctx.translate(center, center);
  ctx.rotate(rotation);
  ctx.translate(-center, -center);
  segs.forEach((seg, i) => {
    // Dividers
    if (!shown || shown[i] || shown[(i + n - 1) % n]) {
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(
        center + Math.cos(seg.startAngle - Math.PI / 2) * radius,
        center + Math.sin(seg.startAngle - Math.PI / 2) * radius
      );
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = Math.max(1, Math.round(scale));
      ctx.stroke();
    }
    if (shown && !shown[i]) return;
    // Text
    const textMidAngle2 = (seg.startAngle + seg.endAngle) / 2 - Math.PI / 2;
    const segAngle2 = seg.endAngle - seg.startAngle;
    const textR2 = radius * 0.6;
    const arcChord2 = 2 * textR2 * Math.sin(segAngle2 / 2) * 0.82;
    const displayName2 = clipName(seg.pseudo, 15);
    const fontSize2 = Math.max(8, Math.round(Math.min(arcChord2 / (displayName2.length * 0.52), radius * 0.22)));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius - 2, seg.startAngle - Math.PI / 2, seg.endAngle - Math.PI / 2);
    ctx.closePath();
    ctx.clip();
    ctx.font = `700 ${fontSize2}px 'Space Grotesk', sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tx2 = center + Math.cos(textMidAngle2) * textR2;
    const ty2 = center + Math.sin(textMidAngle2) * textR2;
    ctx.save();
    ctx.translate(tx2, ty2);
    const turned = flip ?? upsideDown(textMidAngle2, rotation);
    ctx.rotate(turned ? textMidAngle2 + Math.PI : textMidAngle2);
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = Math.round(3 * scale);
    ctx.fillStyle = '#fff';
    ctx.fillText(displayName2, 0, 0);
    ctx.restore();
    ctx.restore(); // end segment clip
  });
  ctx.restore();
}

/** The face's outline (the round frame, or the shape): what a picture is clipped to. */
function clipToFace(ctx: Ctx2D, look: Look) {
  ctx.beginPath();
  if (look.useShape) drawShapePath(ctx, look.center, look.center, look.radius, look.shape);
  else ctx.arc(look.center, look.center, look.radius, 0, Math.PI * 2);
  ctx.clip();
}

/** A shaped wheel's outline, with its glow, over everything. */
function drawOutline(ctx: Ctx2D, look: Look) {
  ctx.save();
  drawShapePath(ctx, look.center, look.center, look.radius, look.shape);
  const shapeStroke = look.border === 'gold' ? '#FFD700' : look.border === 'white' ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.18)';
  ctx.strokeStyle = shapeStroke;
  ctx.lineWidth = Math.round(5 * look.scale);
  ctx.shadowColor = shapeStroke;
  ctx.shadowBlur = Math.round(18 * look.scale);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();
}

/** One offscreen bitmap and its 2D context. */
interface Surface { canvas: HTMLCanvasElement | OffscreenCanvas; ctx: Ctx2D }

// The bitmaps are OffscreenCanvas where the browser has one that letters with
// the page's fonts (checked once per face, when it has loaded), canvases kept
// off the page otherwise.
const offscreenOk = new Map<string, boolean>();
function offscreenUsable(fontReady: boolean, face: string): boolean {
  const known = offscreenOk.get(face);
  if (known !== undefined) return known;
  if (typeof OffscreenCanvas === 'undefined') return false;
  if (!fontReady) return true; // both draw the fallback face until it has loaded
  let ok = false;
  try {
    const off = new OffscreenCanvas(4, 4).getContext('2d');
    const page = document.createElement('canvas').getContext('2d');
    if (off && page) {
      off.font = page.font = face;
      const sample = 'Wheel 2026 Agé';
      ok = Math.abs(off.measureText(sample).width - page.measureText(sample).width) < 0.05;
    }
  } catch { /* canvases, then */ }
  offscreenOk.set(face, ok);
  return ok;
}

function isOffscreen(s: Surface): boolean {
  return typeof OffscreenCanvas !== 'undefined' && s.canvas instanceof OffscreenCanvas;
}

/** A bitmap of w × h pixels: the old one when it is of the right kind, else a new one. */
function makeSurface(old: Surface | null | undefined, w: number, h: number, offscreen: boolean): Surface | null {
  if (old && isOffscreen(old) === offscreen) {
    if (old.canvas.width !== w) old.canvas.width = w;
    if (old.canvas.height !== h) old.canvas.height = h;
    return old;
  }
  if (old) freeSurface(old);
  try {
    if (offscreen) {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext('2d');
      if (ctx) return { canvas, ctx };
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    return ctx ? { canvas, ctx } : null;
  } catch {
    return null;
  }
}

/** Gives a bitmap's memory back at once (Safari counts canvas memory per page). */
function freeSurface(s: Surface | null | undefined) {
  if (!s) return;
  try { s.canvas.width = 0; s.canvas.height = 0; } catch { /* already gone */ }
}

/** Clears a bitmap and sets it to draw in CSS pixels. */
function blank(s: Surface, dpr: number): Ctx2D {
  const c = s.ctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  c.shadowBlur = 0;
  c.clearRect(0, 0, s.canvas.width, s.canvas.height);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return c;
}

/** The same slices (names, colours, angles), whether or not in the same array. */
function sameSlices(a: Segment[], b: Segment[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (x.pseudo !== y.pseudo || x.color !== y.color || x.startAngle !== y.startAngle || x.endAngle !== y.endAngle) return false;
  }
  return true;
}

/** The bitmaps a wheel is drawn from, and what they were drawn for. */
interface Layers {
  key: string;
  w: number;
  h: number;
  segs: Segment[];
  img: HTMLImageElement | null;
  patterns?: Record<string, SliceMotif>;
  /** The wheel's angle they were drawn at. */
  angle: number;
  labels: SliceLabel[] | null;
  pins: number[];
  /** The paint of the slices and their motifs. */
  under: Surface;
  /** Shade, dividers, rim, pins, canvas hub. */
  over: Surface;
  /** The names of the slices, apart: they are dimmed while the invitation shows. */
  lettering: Surface | null;
  /** The three, for every frame without a flash (the names at `faceAlpha`). */
  face: Surface;
  faceAlpha: number;
  /** Over a picture: the picture at the wheel's size, and the names read from either side. */
  picture: Surface | null;
  upright: Surface | null;
  flipped: Surface | null;
  /** Where the names of a frame are put together from those two. */
  names: Surface | null;
  /** What stands still on top: the hub over a picture, a shape's outline. */
  front: Surface | null;
}

interface LayerJob {
  w: number;
  h: number;
  key: string;
  segs: Segment[];
  look: Look;
  img: HTMLImageElement | null;
  angle: number;
  /** Same list and look as `prev`: its names and pins are kept (only the angle changed). */
  keepLabels: boolean;
  /** Opacity of the names on the face (0.5 under the invitation). */
  namesAlpha: number;
  offscreen: boolean;
  motifs: (ctx: Ctx2D) => Map<string, CanvasPattern | null>;
}

/** Draws the bitmaps of a wheel at `job.angle`, reusing the previous ones' memory. Null: no bitmap could be had. */
function buildLayers(prev: Layers | null, job: LayerJob): Layers | null {
  const { w, h, segs, look, img, angle, offscreen } = job;
  const under = makeSurface(prev?.under, w, h, offscreen);
  const over = makeSurface(prev?.over, w, h, offscreen);
  const face = makeSurface(prev?.face, w, h, offscreen);
  if (!under || !over || !face) return null;
  const labels = job.keepLabels && prev ? prev.labels : look.picture ? null : sliceLabels(over.ctx, segs, look);
  const pins = job.keepLabels && prev ? prev.pins : pinPoints(segs, look);
  const turn = (c: Ctx2D) => {
    c.translate(look.center, look.center);
    c.rotate(angle);
    c.translate(-look.center, -look.center);
    return c;
  };
  const u = turn(blank(under, look.dpr));
  drawUnder(u, segs, look, job.motifs(u));
  drawOver(turn(blank(over, look.dpr)), segs, null, look, pins, labels);
  // The names on a bitmap of their own, over the dividers.
  let lettering: Surface | null = null;
  if (labels) {
    lettering = makeSurface(prev?.lettering, w, h, offscreen);
    if (!lettering) return null;
    drawLabels(turn(blank(lettering, look.dpr)), segs, labels, look);
  } else if (prev) {
    freeSurface(prev.lettering);
  }

  let picture: Surface | null = null;
  let upright: Surface | null = null;
  let flipped: Surface | null = null;
  let names: Surface | null = null;
  if (look.picture && img) {
    picture = makeSurface(prev?.picture, w, h, offscreen);
    upright = makeSurface(prev?.upright, w, h, offscreen);
    flipped = makeSurface(prev?.flipped, w, h, offscreen);
    names = makeSurface(prev?.names, w, h, offscreen);
    if (!picture || !upright || !flipped || !names) return null;
    blank(picture, look.dpr).drawImage(img, look.center - look.radius, look.center - look.radius, look.radius * 2, look.radius * 2);
    drawPictureWords(blank(upright, look.dpr), segs, look, angle, false);
    drawPictureWords(blank(flipped, look.dpr), segs, look, angle, true);
  } else if (prev) {
    freeSurface(prev.picture);
    freeSurface(prev.upright);
    freeSurface(prev.flipped);
    freeSurface(prev.names);
  }

  let front: Surface | null = null;
  const hubOnTop = look.picture && !!img && look.canvasHub;
  if (look.useShape || hubOnTop) {
    front = makeSurface(prev?.front, w, h, offscreen);
    if (!front) return null;
    const c = blank(front, look.dpr);
    if (hubOnTop) {
      // Redrawn over the picture so it's always visible.
      c.save();
      drawHub(c, look);
      c.restore();
    }
    if (look.useShape) drawOutline(c, look);
  } else if (prev) {
    freeSurface(prev.front);
  }

  const layers: Layers = { key: job.key, w, h, segs, img, patterns: look.patterns, angle, labels, pins, under, over, lettering, face, faceAlpha: -1, picture, upright, flipped, names, front };
  composeFace(layers, job.namesAlpha);
  return layers;
}

/** The face most frames show: the paint, what turns over it, and the names at `alpha` (three copies, no drawing). */
function composeFace(layers: Layers, alpha: number) {
  const f = blank(layers.face, 1);
  f.setTransform(1, 0, 0, 1, 0, 0);
  f.drawImage(layers.under.canvas, 0, 0);
  f.drawImage(layers.over.canvas, 0, 0);
  if (layers.lettering) {
    f.globalAlpha = alpha;
    f.drawImage(layers.lettering.canvas, 0, 0);
    f.globalAlpha = 1;
  }
  layers.faceAlpha = alpha;
}

// Draw a rounded rectangle using arcTo (compatible with all browsers)
function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y,     x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x,     y + h, r);
  ctx.arcTo(x,     y + h, x,     y,     r);
  ctx.arcTo(x,     y,     x + w, y,     r);
  ctx.closePath();
}

// ── Cubic-bezier easing — matches CSS `cubic-bezier(x1, y1, x2, y2)` ──
// Replaces the legacy 2-phase (gentle push + exp friction) easing with the
// editorial spin curve from the zip prototype: cubic-bezier(0.17, 0.67, 0.16,
// 0.99). Visually: fast initial kick, then a long very-smooth deceleration —
// the deceleration tail matches CSS transitions, which is what makes the spin
// feel premium / "Apple-like" rather than mechanical.
function bezierEasing(x1: number, y1: number, x2: number, y2: number) {
  const A = (a1: number, a2: number) => 1 - 3 * a2 + 3 * a1;
  const B = (a1: number, a2: number) => 3 * a2 - 6 * a1;
  const C = (a1: number) => 3 * a1;
  const calc = (t: number, a1: number, a2: number) =>
    ((A(a1, a2) * t + B(a1, a2)) * t + C(a1)) * t;
  const slope = (t: number, a1: number, a2: number) =>
    3 * A(a1, a2) * t * t + 2 * B(a1, a2) * t + C(a1);

  // Newton-Raphson, max 8 iterations — plenty given our 60fps timestep.
  const getTForX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const cs = slope(t, x1, x2);
      if (cs === 0) return t;
      const cx = calc(t, x1, x2) - x;
      t -= cx / cs;
    }
    return t;
  };

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return calc(getTForX(x), y1, y2);
  };
}

// Pre-built easing curve for the editorial spin — instantiated once at module
// load so the animate() loop doesn't allocate closures per frame.
const ED_SPIN_EASING = bezierEasing(0.17, 0.67, 0.16, 0.99);

// Reduced motion (prefers-reduced-motion: reduce): a short spin of one turn and
// a bit, gently slowing down (sine ease-out), as the shared wheel core does.
const REDUCED_SPIN_MS = 1200;

/**
 * The spin starts from rest: over its first `a` (a share of the duration) the
 * wheel picks up speed, then follows `ease`, as a hand pushes a real wheel
 * (anticipation, one of the principles of animation). A cubic joins the curve
 * at `a` with the same position and the same speed, so nothing jerks and the
 * wheel still lands where `ease` takes it.
 */
function withWindup(ease: (x: number) => number, a: number): (x: number) => number {
  const ya = ease(a);
  const h = 1e-4;
  const slope = (ease(a + h) - ease(a - h)) / (2 * h);
  return (x: number) => {
    if (x >= a) return ease(x);
    if (x <= 0) return 0;
    const t = x / a;
    const t2 = t * t;
    const t3 = t2 * t;
    // Hermite: starts at 0 with no speed, ends at (a, ya) with the curve's speed.
    return (3 * t2 - 2 * t3) * ya + (t3 - t2) * slope * a;
  };
}
const REDUCED_SPIN_TURNS = 1;

/**
 * The spin of a real wheel (drive="friction"). Suspense is how much the next
 * moment can still change what we believe (Ely, Frankel & Kamenica, "Suspense
 * and Surprise", 2015): it lives in the last pins, not in the length of the
 * spin. The first curve crept inside the winning slice for its whole last
 * second: with 8 names, one spin in two was already settled by then.
 *
 * Here the speed falls as on an axle, w' = -(a + b w): the air (b) takes the
 * first turns, the axle (a) stops the wheel for good. `brake` is a, in turns
 * per second squared: a second before the end the wheel still has a/2 of a turn
 * to go. It is set from the number of slices so that this is about 0.8 slice
 * (4 in 5 spins still open), within what looks natural.
 * Returns the share of the way done at the share x of the time.
 */
function frictionSpin(seconds: number, turns: number, slices: number): (x: number) => number {
  const brake = Math.min(Math.max(1.6 / Math.max(1, slices), 0.14), 0.3, (1.8 * turns) / (seconds * seconds));
  // the share of the air (r = b w0 / a) that gives this brake: a falls as r grows
  const shape = (r: number) => {
    const b = Math.log(1 + r) / seconds;
    const w0 = turns / (1 / b - seconds / r);
    return { b, w0, a: (b * w0) / r };
  };
  let lo = 0.01;
  let hi = 400;
  for (let i = 0; i < 50; i++) {
    const mid = Math.sqrt(lo * hi);
    if (shape(mid).a > brake) lo = mid;
    else hi = mid;
  }
  const { a, b, w0 } = shape(Math.sqrt(lo * hi));
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const t = x * seconds;
    return Math.min(1, (((w0 + a / b) * (1 - Math.exp(-b * t))) / b - (a * t) / b) / turns);
  };
}

// The flapper on the last pins, in radians of the wheel. Its arm is 6.4 % of the
// wheel's diameter and its tip stands on the ring of pins (47 % from the centre):
// a pin meets it a little before the pointer's line (PIN_MEETS), drags it down to
// 24 degrees, then slips past (PIN_SLIPS) and the tongue springs back.
const PIN_MEETS = 0.0157;
const PIN_SLIPS = 0.0556;
const ARM_PER_RADIAN = 0.47 / 0.0642;
/** Slower than this (radians per second), the eye can follow the tongue pin by pin. */
const FOLLOW_UNDER = 1.92;
/** What the bent tongue holds the wheel back by, at most: it catches up as the pin slips. */
const PIN_HOLD = 0.0157;
const GENTLE_EASE_OUT = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.sin((x * Math.PI) / 2));

export function SpinningWheel({
  participants, isSpinning, onComplete, mode, winnersCount,
  onSpin, onTick, colors, borderStyle = 'default', backgroundImage, onPointerColor, showPercent = false,
  size = 480, spinDuration = 7, clickToSpinLabel, clickToSpinSub, compact = false,
  wheelShape = 'circle', hubTheme = 'default', idleAnimation = true,
  centerSpinButton = true, displaySize, landOnIndex, hubLabel, frame, slicePatterns, keysHint = false, skin, onWeigh,
  invite, skipToken, drive = 'coast', fineNames = false,
}: SpinningWheelProps) {
  const uiLang = useOptionalLanguage()?.language ?? "en";
  const hubText = hubLabel ?? HUB_TEXT[uiLang] ?? EXTRA_UI[uiLang]?.hub ?? HUB_TEXT.en;
  // A mouse or a finger: "Click to spin" or "Tap to spin", and the keys only
  // with a mouse. Unknown until the page runs (the server draws no invitation).
  const [pointerFine, setPointerFine] = useState<boolean | null>(null);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") { setPointerFine(true); return; }
    const mq = window.matchMedia("(pointer: fine)");
    const read = () => setPointerFine(mq.matches);
    read();
    // a tablet that gets a keyboard and a trackpad, or loses them
    mq.addEventListener?.("change", read);
    return () => mq.removeEventListener?.("change", read);
  }, []);
  // Under the hub word (wheels without the invitation): "tap here" on a touch
  // screen; with a mouse, the keys that spin the wheel where the page has
  // them, and nothing otherwise ("tap" would be wrong).
  const hubSub = pointerFine === null ? hubText[1] : pointerFine ? (keysHint ? spinShortcutLabel() : "") : hubText[1];
  const medal = invite === "hub";
  const ownInvite = typeof invite === "object" ? invite : undefined;
  const inviteWords = invite === false || medal ? null : ownInvite ?? SPIN_INVITE[uiLang] ?? SPIN_INVITE.en;
  // Ids of the arcs the invitation follows (useId's own characters are not all safe in a url).
  const inviteId = `wi${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  // Read when a spin starts, like the callbacks below.
  const landOnRef = useRef(landOnIndex);
  landOnRef.current = landOnIndex;
  // Editorial overlay: when a spin handler is provided, swap the canvas-drawn
  // hub + "Click to spin" arc text for a React `.btn-spin-center` button (with
  // animated conic-gradient halo, defined in editorial.css). Pass
  // `centerSpinButton={false}` to opt back into the legacy canvas hub.
  const showCenterSpin = centerSpinButton && !!onSpin;
  const COLORS = colors && colors.length > 0 ? colors : DEFAULT_COLORS;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(0);
  const [isAnimating, setIsAnimating] = useState(false);
  // The pin under the pointer, or in the hand (onWeigh).
  const [grip, setGrip] = useState<{ i: number; held: boolean } | null>(null);
  const [nearWheel, setNearWheel] = useState(false);
  // While a pin is held every slice says its chance, whatever the page shows at rest.
  const percentOn = showPercent || !!grip?.held;
  // Read by the spin loop and the gestures, which must not wait for a render.
  const animatingRef = useRef(false);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>(0);
  const lastTickSegmentRef = useRef(-1);
  const hasSpunRef = useRef(false);
  // The slices a spin was started with. The wheel draws them until the win
  // has been shown, whatever the parent passes meanwhile.
  const spinRef = useRef<{ segments: Segment[] } | null>(null);

  // The latest callbacks, read when they are called: a parent that renders
  // again with new functions never restarts or stops a spin.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;
  const onPointerColorRef = useRef(onPointerColor);
  onPointerColorRef.current = onPointerColor;

  // A pin being pulled: the shares it started from, the angle its pair of
  // slices starts at, the wheel's angle then; and when the last one was let go.
  const pullRef = useRef<{ i: number; from: number[]; start: number; rotation: number; last: number; next: number[]; moved: boolean } | null>(null);
  const pulledAtRef = useRef(0);

  // Swipe-to-spin: where the finger came down, and where the page and the
  // wheel were then (a finger that scrolled the page must not spin).
  const touchStartRef = useRef<{ x: number; y: number; scrollX: number; scrollY: number; left: number; top: number } | null>(null);

  // The ink of the canvas hub. Both modes wear the same colours: the mode only
  // changes the size of the slices (equal, or by weight).
  const themeColor = 'hsl(240, 3%, 12%)';
  const themeColorHalf = 'hsla(240, 3%, 12%, 0.5)';

  // While a pin is pulled the wheel follows the hand on its own (`live`: a
  // share per slice, percent); the page hears of it once, when it is let go.
  const [live, setLive] = useState<number[] | null>(null);
  const shares = live && live.length === participants.length ? live : null;
  const segments = useMemo<Segment[]>(() => {
    const weightOf = (p: Participant, i: number) => (shares ? shares[i] : mode === "simple" ? 1 : p.weight);
    const totalWeight = participants.reduce((sum, p, i) => sum + weightOf(p, i), 0);
    let currentAngle = 0;
    return participants.map((p, i) => {
      const weight = weightOf(p, i);
      const segmentAngle = (weight / totalWeight) * Math.PI * 2;
      const segment = {
        pseudo: p.pseudo,
        weight,
        color: sliceColor(COLORS, i, participants.length, fineNames ? sliceBand(participants.length) : 1),
        startAngle: currentAngle,
        endAngle: currentAngle + segmentAngle,
      };
      currentAngle += segmentAngle;
      return segment;
    });
  }, [participants, mode, colors, shares, fineNames]);

  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const [bgImgVersion, setBgImgVersion] = useState(0);
  useEffect(() => {
    if (!backgroundImage) { bgImgRef.current = null; return; }
    const img = new Image();
    img.onload = () => { bgImgRef.current = img; setBgImgVersion(v => v + 1); };
    img.src = backgroundImage;
  }, [backgroundImage]);

  // Sharp on retina screens: the canvas is drawn at up to 2x. It starts at 1
  // (what the server renders) and is raised after mount. Very long lists stay
  // at 1 so the spin stays smooth on modest phones.
  const [pixelRatio, setPixelRatio] = useState(1);
  useEffect(() => {
    setPixelRatio(participants.length > 80 ? 1 : Math.min(2, window.devicePixelRatio || 1));
  }, [participants.length]);
  const dpr = pixelRatio;
  // Redraw once the wheel typeface has loaded: the fallback has other widths.
  // (A skin lettered with the device's fonts has nothing to wait for.)
  const ownFace = !!skin?.font;
  const [fontReady, setFontReady] = useState(ownFace);
  useEffect(() => {
    if (ownFace) return;
    let alive = true;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (!fonts || typeof fonts.load !== 'function') return;
    fonts.load(`${LABEL_WEIGHT} 24px 'RWP Bitter'`).then(() => { if (alive) setFontReady(true); }).catch(() => { /* fallback face */ });
    return () => { alive = false; };
  }, [ownFace]);
  // The bitmaps the wheel is drawn from (see buildLayers), made again only
  // when what they show changes, or at rest for the angle.
  const layersRef = useRef<Layers | null>(null);
  // Without bitmaps (the browser refused one): the names, measured once per list.
  const plainLabelsRef = useRef<{ key: string; segs: Segment[]; labels: SliceLabel[] } | null>(null);
  // The flapper: knocked by each peg, it springs back.
  const pointerRef = useRef<HTMLDivElement>(null);
  const lastKickRef = useRef(0);
  const kickPointer = () => {
    const el = pointerRef.current;
    if (!el || typeof el.animate !== 'function') return;
    const now = performance.now();
    if (now - lastKickRef.current < 45) return;
    lastKickRef.current = now;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate(
      [{ transform: 'rotate(-19deg)' }, { transform: 'rotate(4deg)', offset: 0.62 }, { transform: 'rotate(0deg)' }],
      { duration: 180, easing: 'ease-out' },
    );
  };
  /** The tongue resting on a pin: its angle follows the pin's (degrees, 0: at rest). */
  const armRef = useRef(0);
  const holdPointer = (degrees: number) => {
    const el = pointerRef.current;
    if (!el || armRef.current === degrees) return;
    if (armRef.current === 0) el.getAnimations?.().forEach((a) => a.cancel());
    armRef.current = degrees;
    el.style.transform = degrees ? `rotate(${(-degrees).toFixed(2)}deg)` : '';
  };
  /** The pin slips past: the tongue springs back from where it was bent. */
  const releasePointer = () => {
    const el = pointerRef.current;
    const from = armRef.current;
    holdPointer(0);
    if (!el || from < 2 || typeof el.animate !== 'function') return;
    lastKickRef.current = performance.now();
    el.animate(
      [{ transform: `rotate(${-from}deg)` }, { transform: `rotate(${from * 0.34}deg)`, offset: 0.36 }, { transform: `rotate(${-from * 0.14}deg)`, offset: 0.68 }, { transform: 'rotate(0deg)' }],
      { duration: 260, easing: 'ease-out' },
    );
  };
  // Drawn at the size it is shown (the canvas fills the wrapper), in steps of
  // 40px: sharp on a big screen, light on a phone. Compact wheels keep their
  // fixed size.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [shownSize, setShownSize] = useState<number | null>(null);
  // The invitation is measured on the wheel as shown: its width, and the
  // share of it the hub takes (a themed hub may be larger).
  const [boxPx, setBoxPx] = useState<number | null>(null);
  const [hubRatio, setHubRatio] = useState(0.21);
  useEffect(() => {
    const el = wrapRef.current;
    if ((compact && !displaySize) || !el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((items) => {
      const w = items[0]?.contentRect.width ?? 0;
      if (w <= 0) return;
      setShownSize(Math.max(240, Math.min(960, Math.ceil(w / 40) * 40)));
      setBoxPx(Math.round(w));
      const hub = el.querySelector<HTMLElement>('.btn-spin-center');
      if (hub && hub.offsetWidth > 0) setHubRatio(Math.round((hub.offsetWidth / w) * 200) / 200);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact, displaySize]);
  const canvasDisplaySize = compact && !displaySize ? size : (shownSize ?? size);
  const canvasPixelSize = canvasDisplaySize * dpr;

  // The invitation, on a single wheel large enough to read it. With it, the
  // hub is a plain cap: the words around it say what it does. A wheel side by
  // side with others, or a small one, keeps the word on its hub instead.
  const inviteOn = !!inviteWords && showCenterSpin && !compact && (boxPx === null ? !displaySize : boxPx >= INVITE_MIN_PX);
  const invitation = useMemo(() => {
    if (!inviteOn || !inviteWords || pointerFine === null || boxPx === null) return null;
    let keys = '';
    if (pointerFine && keysHint) {
      // "Ctrl+Entrée", "Strg+Enter", "⌘+Enter" on a Mac, kept left to right
      // inside a right-to-left line (an isolate: "+" and the key must not move).
      const mod = spinShortcutLabel().startsWith('⌘') ? '⌘' : inviteWords.ctrl ?? 'Ctrl';
      keys = inviteWords.keys.replace('{keys}', `\u2066${mod}+${inviteWords.enter ?? 'Enter'}\u2069`);
    }
    return inviteLayout(pointerFine ? inviteWords.click : inviteWords.tap, keys, boxPx, hubRatio, uiSans());
  }, [inviteOn, inviteWords, pointerFine, keysHint, boxPx, hubRatio]);
  // The engraving of the hub (invite="hub"): the invitation above the play
  // sign, the keys below it with a mouse. A small wheel (a phone) has no room
  // for lettering on its hub: it keeps the word alone.
  const medalOn = medal && showCenterSpin && !compact && (boxPx ?? 0) * hubRatio >= MEDAL_MIN_PX;
  const engraving = useMemo(() => {
    if (!medalOn || pointerFine === null) return null;
    const words = SPIN_INVITE[uiLang] ?? SPIN_INVITE.en;
    let keys = '';
    if (pointerFine && keysHint) {
      const mod = spinShortcutLabel().startsWith('⌘') ? '⌘' : words.ctrl ?? 'Ctrl';
      keys = `\u2066${mod}\u202f+\u202f${words.enter ?? 'Enter'}\u2069`;
    }
    return medalLayout(pointerFine ? words.click : words.tap, keys, uiSans());
  }, [medalOn, pointerFine, keysHint, uiLang]);
  // From the start of a spin until its win has been shown, the invitation
  // steps aside, and while a result covers the wheel (the island's veil in
  // the same stage: .ws-result, or the truth-or-dare veil).
  const [resting, setResting] = useState(false);
  const [covered, setCovered] = useState(false);
  const hasWheel = participants.length > 0;
  useEffect(() => {
    const stage = wrapRef.current?.closest('.ws-stage, .tod-stage');
    if (!stage || typeof MutationObserver === 'undefined') return;
    const read = () => setCovered(!!stage.querySelector('.ws-result, .tod-veil') || stage.classList.contains('has-veil'));
    read();
    const mo = new MutationObserver(read);
    mo.observe(stage, { childList: true, attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, [hasWheel]);
  const inviteShown = !!invitation && !isSpinning && !isAnimating && !resting && !covered;
  // While the invitation shows, the names on the slices are drawn at half
  // their strength, so the invitation reads as the one message; they are
  // whole again the moment the wheel starts (and under a result).
  const namesAlphaRef = useRef(1);
  const dimRafRef = useRef<number>();

  // ─── Draw function — extracted from the useEffect so we can call it directly
  // during the spin animation (bypassing React state and avoiding 60fps re-renders).
  const drawRef = useRef<((rotation: number) => void) | null>(null);
  // Motif fills, made once per motif, colour and wheel size.
  const motifCacheRef = useRef<Map<string, CanvasPattern | null>>(new Map());
  // Winning slice flash, read by the draw function.
  // (alpha: the slice's soft brightening; k: how far into the second of the sparkle)
  const highlightRef = useRef<{ index: number; alpha: number; k: number } | null>(null);
  const flashRafRef = useRef<number>();
  const resumeIdleRef = useRef<number>();

  // Motif fills belong to the context they were made with.
  const motifOwnerRef = useRef<Ctx2D | null>(null);
  const motifsFor = (c: Ctx2D) => {
    if (motifOwnerRef.current !== c) {
      motifCacheRef.current.clear();
      motifOwnerRef.current = c;
    }
    return motifCacheRef.current;
  };
  // The bitmaps the browser refused (for this look and size): drawn straight instead.
  const refusedRef = useRef<string | null>(null);

  // ─── Draw effect ──────────────────────────────────────────────────────────
  useEffect(() => {
    const sz = canvasDisplaySize;
    const scale = sz / 480; // all fixed pixel values were designed for 480px canvas
    const center = sz / 2;
    const useShape = wheelShape !== 'circle';
    // The rim reaches the edge of the round frame; shaped wheels keep a margin for their glow.
    const radius = wheelShape === 'circle' ? sz / 2 - Math.max(2, Math.round(2 * scale)) : sz / 2 - 20;
    const rimW = (borderStyle === 'none' || useShape) ? 0 : Math.max(5, Math.round((borderStyle === 'default' && skin?.paintRim && skin.rimWidth || 12) * scale));
    // Center circle (hub) — themed. Not drawn when `showCenterSpin` is on: the
    // React `.btn-spin-center` overlay sits on a clean wheel center.
    const preset = HUB_PRESETS[hubTheme];
    const plain: Look = {
      sz, dpr, scale, center, radius, shape: wheelShape, useShape, rimW, faceR: radius - rimW,
      border: borderStyle, picture: false, canvasHub: !showCenterSpin,
      hub: {
        bg: [preset?.bg[0] ?? 'hsl(222, 47%, 15%)', preset?.bg[1] ?? 'hsl(222, 47%, 8%)', preset?.bg[2] ?? 'hsl(222, 47%, 4%)'],
        border: preset?.border ?? themeColor,
        inner: preset?.inner ?? themeColorHalf,
        dot: preset?.dot ?? themeColor,
      },
      patterns: slicePatterns,
      percent: percentOn,
      skin,
      fine: fineNames,
    };
    const withPicture: Look = { ...plain, picture: true };
    // What the bitmaps depend on, besides the slices, the picture and the angle.
    const key = [sz, dpr, wheelShape, borderStyle, showCenterSpin, hubTheme, themeColor, percentOn, fontReady, document.documentElement.lang, skin?.id ?? '', fineNames].join('|');

    const paint = (rotation: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      // During a spin and its win flash, the slices the spin was started with.
      const segs = spinRef.current?.segments ?? segments;
      const img = bgImgRef.current;
      const look = img ? withPicture : plain;
      const layerKey = img ? `${key}|picture` : key;
      const hl = highlightRef.current;
      const flash = hl ? segs[hl.index] : undefined;

      // The bitmaps are drawn again when what they show has changed, and when
      // the wheel rests at another angle than theirs (never mid-spin for that:
      // a spin only turns them).
      let layers = layersRef.current;
      const sameList = !!layers && layers.key === layerKey && layers.patterns === slicePatterns && sameSlices(layers.segs, segs);
      if (layers && sameList) layers.segs = segs;
      const fresh = !!layers && sameList && layers.w === canvas.width && layers.h === canvas.height && layers.img === img;
      if (!fresh || (layers && !animatingRef.current && layers.angle !== rotation)) {
        const attempt = `${layerKey}|${canvas.width}x${canvas.height}`;
        layers = refusedRef.current === attempt ? null : buildLayers(layers, {
          w: canvas.width, h: canvas.height, key: layerKey, segs, look, img, angle: rotation,
          keepLabels: sameList, offscreen: offscreenUsable(fontReady, labelFace(skin, 100)), motifs: motifsFor,
          namesAlpha: namesAlphaRef.current,
        });
        if (!layers) refusedRef.current = attempt;
        layersRef.current = layers;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, sz, sz);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      // ── Shape clip (wraps wheel body; pointer + click text stay outside) ──
      if (useShape) {
        ctx.save();
        drawShapePath(ctx, center, center, radius, wheelShape);
        ctx.clip();
        // Dark background so the shape doesn't show transparent holes
        drawShapePath(ctx, center, center, radius, wheelShape);
        ctx.fillStyle = 'hsl(222, 40%, 8%)';
        ctx.fill();
      }
      // The wheel's turned space, at this frame's angle.
      const toWheel = () => {
        ctx.translate(center, center);
        ctx.rotate(rotation);
        ctx.translate(-center, -center);
      };
      // A bitmap, turned from its own angle to this frame's (copied pixel for
      // pixel when they agree, as at rest).
      const pivot = center * dpr;
      const blit = (src: Surface, turnBy: number) => {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        if (turnBy) {
          ctx.translate(pivot, pivot);
          ctx.rotate(turnBy);
          ctx.translate(-pivot, -pivot);
        }
        ctx.drawImage(src.canvas, 0, 0);
        ctx.restore();
      };

      // The names, dimmed while the invitation is written over the wheel.
      const namesAlpha = namesAlphaRef.current;
      if (layers) {
        const turnBy = rotation - layers.angle;
        if (hl && flash) {
          // The winning slice flashes when the wheel stops (labels stay on top).
          blit(layers.under, turnBy);
          ctx.save();
          toWheel();
          if (hl.alpha > 0) drawFlash(ctx, flash, look, hl.alpha);
          ctx.restore();
          blit(layers.over, turnBy);
          if (layers.lettering) blit(layers.lettering, turnBy);
          ctx.save();
          toWheel();
          drawWinGlow(ctx, flash, look, hl.k);
          ctx.restore();
        } else {
          if (layers.faceAlpha !== namesAlpha) composeFace(layers, namesAlpha);
          blit(layers.face, turnBy);
        }
        if (rimW > 0 && borderStyle !== 'white' && !ownRim(look)) {
          ctx.save();
          toWheel();
          drawGlints(ctx, layers.pins, look, rotation);
          ctx.restore();
        }
        if (img && layers.picture && layers.upright && layers.flipped) {
          // ── Background image — FIXED (does not rotate with wheel) ──
          // Drawn atop the turned face, inside its frame.
          ctx.save();
          clipToFace(ctx, look);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.drawImage(layers.picture.canvas, 0, 0);
          ctx.restore();
          // The dividers and names turn over it, each name upright: taken from
          // the bitmap of names read from outside where that reads right, from
          // the half-turned one elsewhere (one arc of the wheel each). The two
          // are joined in a third bitmap, the second copied over the first
          // inside its arcs (a divider on the join stays as it is), then turned.
          const n = segs.length;
          const turned = segs.map((seg) => upsideDown((seg.startAngle + seg.endAngle) / 2 - Math.PI / 2, rotation));
          let from = -1;
          for (let i = 0; i < n; i++) if (turned[i] !== turned[(i + n - 1) % n]) { from = i; break; }
          ctx.globalAlpha = namesAlpha;
          if (from < 0 || !layers.names) {
            blit(turned[0] ? layers.flipped : layers.upright, turnBy);
          } else {
            const join = blank(layers.names, dpr);
            join.setTransform(1, 0, 0, 1, 0, 0);
            join.drawImage(layers.upright.canvas, 0, 0);
            join.setTransform(dpr, 0, 0, dpr, 0, 0);
            // the arcs of half-turned names, in the bitmaps' own turned space
            join.translate(center, center);
            join.rotate(layers.angle);
            join.translate(-center, -center);
            join.beginPath();
            for (let k = 0; k < n;) {
              let len = 0;
              while (k + len < n && turned[(from + k + len) % n]) len++;
              if (!len) { k++; continue; }
              const first = segs[(from + k) % n];
              const last = segs[(from + k + len - 1) % n];
              const end = last.endAngle > first.startAngle ? last.endAngle : last.endAngle + Math.PI * 2;
              join.moveTo(center, center);
              join.arc(center, center, radius + 4, first.startAngle - Math.PI / 2, end - Math.PI / 2);
              join.closePath();
              k += len;
            }
            join.save();
            join.clip();
            join.globalCompositeOperation = 'copy';
            join.setTransform(1, 0, 0, 1, 0, 0);
            join.drawImage(layers.flipped.canvas, 0, 0);
            join.restore();
            blit(layers.names, turnBy);
          }
          ctx.globalAlpha = 1;
        }
      } else {
        // No bitmap (the browser refused one): the wheel is drawn straight,
        // every frame, as it was before the bitmaps.
        let named = plainLabelsRef.current;
        if (!img && (!named || named.key !== layerKey || !sameSlices(named.segs, segs))) {
          named = { key: layerKey, segs, labels: sliceLabels(ctx, segs, look) };
          plainLabelsRef.current = named;
        }
        const pins = pinPoints(segs, look);
        ctx.save();
        toWheel();
        drawUnder(ctx, segs, look, motifsFor(ctx));
        if (hl && flash && hl.alpha > 0) drawFlash(ctx, flash, look, hl.alpha);
        drawOver(ctx, segs, null, look, pins, img ? null : named?.labels ?? null);
        if (!img && named) {
          ctx.globalAlpha = hl && flash ? 1 : namesAlpha;
          drawLabels(ctx, segs, named.labels, look);
          ctx.globalAlpha = 1;
        }
        if (hl && flash) drawWinGlow(ctx, flash, look, hl.k);
        if (rimW > 0 && borderStyle !== 'white' && !ownRim(look)) drawGlints(ctx, pins, look, rotation);
        ctx.restore();
        if (img) {
          ctx.save();
          clipToFace(ctx, look);
          ctx.globalCompositeOperation = 'source-atop';
          ctx.drawImage(img, center - radius, center - radius, radius * 2, radius * 2);
          ctx.restore();
          ctx.globalAlpha = namesAlpha;
          drawPictureWords(ctx, segs, look, rotation, null);
          ctx.globalAlpha = 1;
        }
      }

      if (useShape) ctx.restore(); // end shape clip
      // What stands still on top: the hub over a picture, a shape's outline.
      if (layers) {
        if (layers.front) blit(layers.front, 0);
      } else {
        if (img && !showCenterSpin) {
          ctx.save();
          drawHub(ctx, look);
          ctx.restore();
        }
        if (useShape) drawOutline(ctx, look);
      }

      // The pointer is an element outside the round frame (see the markup below).

      // ── "Click to spin" — arc text following the wheel curve (wheelofnames style) ──
      // Skipped on dense wheels (6+ segments) where the labels already crowd the
      // center area: arc text would visually collide with names like "Hannah" /
      // "Alice" that extend inward from the segment midline. The pointer cursor
      // + hub click affordance are enough on dense wheels.
      // Also skipped when `showCenterSpin` is on — the React `.btn-spin-center`
      // overlay already says "SPIN / tap to play", so arc text would be redundant.
      if (clickToSpinLabel && !isAnimating && segs.length <= 5 && !showCenterSpin) {
        ctx.save();
        ctx.translate(center, center);

        const fs    = Math.max(11, Math.round(sz * 0.038));
        const subFs = Math.max(7,  Math.round(sz * 0.020));
        // Push the arc closer to the hub (0.34 → was 0.42) so it sits in the
        // ring between hub border and label inner edge.
        const arcR  = radius * 0.34;

        // Subtle dark backdrop ring so the white text stays legible above the
        // segment colors. Drawn before text so it sits behind it.
        ctx.beginPath();
        ctx.arc(0, 0, arcR + fs * 0.7, 0, Math.PI * 2);
        ctx.arc(0, 0, arcR - fs * 0.7, 0, Math.PI * 2, true);
        ctx.fillStyle = 'rgba(10, 15, 26, 0.28)';
        ctx.fill();

        const drawArcText = (text: string, fontSize: number, fontWeight: string, arcRadius: number, color: string) => {
          ctx.font = `${fontWeight} ${fontSize}px 'Space Grotesk', 'Inter', 'Arial', sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const gap = fontSize * 0.22; // spacing between characters
          const charWidths: number[] = [];
          let totalWidth = 0;
          for (const ch of text) {
            const w = ctx.measureText(ch).width + gap;
            charWidths.push(w);
            totalWidth += w;
          }

          const totalAngle = totalWidth / arcRadius;
          let angle = -Math.PI / 2 - totalAngle / 2;

          for (let i = 0; i < text.length; i++) {
            const charAngle = charWidths[i] / arcRadius;
            const a = angle + charAngle / 2;
            ctx.save();
            ctx.translate(arcRadius * Math.cos(a), arcRadius * Math.sin(a));
            ctx.rotate(a + Math.PI / 2);
            // Subtle shadow only
            ctx.shadowColor = 'rgba(0,0,0,0.55)';
            ctx.shadowBlur = 4;
            ctx.fillStyle = color;
            ctx.fillText(text[i], 0, 0);
            ctx.shadowBlur = 0;
            ctx.restore();
            angle += charAngle;
          }
        };

        drawArcText(clickToSpinLabel, fs, '600', arcR, '#ffffff');

        if (clickToSpinSub) {
          drawArcText(clickToSpinSub, subFs, '500', arcR * 0.68, 'rgba(255,255,255,0.75)');
        }

        ctx.restore();
      }
    };
    // A frame that fails (an odd size while the page resizes) must never stop a spin.
    drawRef.current = (rotation: number) => { try { paint(rotation); } catch { /* skip this frame */ } };

    // Initial draw — use the ref to avoid stale `rotation` state in the closure
    // (after a spin, rotation state catches up; we draw with whatever ref says now).
    drawRef.current(rotationRef.current);
  }, [dpr, fontReady, segments, participants.length, mode, themeColor, themeColorHalf, borderStyle, bgImgVersion, isAnimating, clickToSpinLabel, clickToSpinSub, wheelShape, hubTheme, canvasDisplaySize, showCenterSpin, percentOn, slicePatterns, skin, fineNames]);

  // Redraw when the controlled `rotation` state changes (after-spin sync,
  // initial render, deliberate setRotation calls). The spin animation itself
  // writes directly to drawRef.current without going through React state.
  useEffect(() => {
    drawRef.current?.(rotation);
  }, [rotation]);
  // ─────────────────────────────────────────────────────────────────────────

  // Idle: until the first spin the wheel turns slowly on its own, as on the
  // stand of a fair. It is a CSS rotation of the canvas element, so nothing is
  // redrawn; on the first spin its angle is folded into the drawn rotation and
  // the CSS rotation is dropped in the same frame. Not for wheels side by side,
  // shaped wheels or wheels with a picture (their outline or picture stays
  // still), nor when the system asks for reduced motion.
  const idleOk = idleAnimation && !compact && wheelShape === 'circle' && !backgroundImage;
  const idleOkRef = useRef(idleOk);
  idleOkRef.current = idleOk;
  const idleRef = useRef(false);
  const reducedMotion = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The names fade to half in 0.3 s as the invitation comes (at once with
  // reduced motion), and are whole again at once when it goes.
  useEffect(() => {
    const target = inviteShown ? 0.5 : 1;
    if (dimRafRef.current) cancelAnimationFrame(dimRafRef.current);
    const from = namesAlphaRef.current;
    if (from === target) return;
    if (target === 1 || reducedMotion()) {
      namesAlphaRef.current = target;
      if (!animatingRef.current) drawRef.current?.(rotationRef.current);
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 300);
      namesAlphaRef.current = from + (target - from) * k;
      if (!animatingRef.current) drawRef.current?.(rotationRef.current);
      if (k < 1) dimRafRef.current = requestAnimationFrame(step);
    };
    dimRafRef.current = requestAnimationFrame(step);
    return () => { if (dimRafRef.current) cancelAnimationFrame(dimRafRef.current); };
  }, [inviteShown]); // eslint-disable-line react-hooks/exhaustive-deps
  function startIdle() {
    const canvas = canvasRef.current;
    if (!canvas || !idleOkRef.current || reducedMotion()) return;
    canvas.classList.add('is-idle');
    canvas.getAnimations?.().forEach((a) => a.play());
    idleRef.current = true;
  }
  useEffect(() => {
    if (idleOk && !hasSpunRef.current) startIdle();
    else if (!idleOk) foldIdle();
  }, [idleOk]); // eslint-disable-line react-hooks/exhaustive-deps
  // Entering or leaving full screen, or coming back to the tab, must not leave
  // the wheel standing still.
  useEffect(() => {
    const again = () => { if (idleRef.current) startIdle(); };
    document.addEventListener('fullscreenchange', again);
    document.addEventListener('visibilitychange', again);
    window.addEventListener('resize', again);
    return () => {
      document.removeEventListener('fullscreenchange', again);
      document.removeEventListener('visibilitychange', again);
      window.removeEventListener('resize', again);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The win: the wheel gives a small jolt and, for a second, the winning
  // slice brightens softly while its outline sparkles (drawWinGlow). Then it
  // stays on the winner, as a real wheel does: the pointer keeps showing the
  // name the ticket shows (a screenshot or a video of the draw must agree with
  // itself). The slow turn is only for a wheel that has not been spun yet.
  function celebrate(index: number) {
    window.clearTimeout(resumeIdleRef.current);
    if (reducedMotion()) { showLiveList(); return; }
    const box = wrapRef.current;
    if (box) {
      box.classList.remove('is-landed');
      void box.offsetWidth;
      box.classList.add('is-landed');
      window.setTimeout(() => box.classList.remove('is-landed'), 650);
    }
    const start = performance.now();
    const step = (now: number) => {
      const t = (now - start) / 1100;
      if (t >= 1) { highlightRef.current = null; showLiveList(); return; }
      highlightRef.current = { index, alpha: 0.3 * Math.sin(Math.PI * Math.min(1, t / 0.75)), k: t };
      drawRef.current?.(rotationRef.current);
      flashRafRef.current = requestAnimationFrame(step);
    };
    flashRafRef.current = requestAnimationFrame(step);
  }
  // Once the win has been shown, the wheel shows the list as it is now (it may
  // have changed while the wheel was turning).
  function showLiveList() {
    spinRef.current = null;
    drawRef.current?.(rotationRef.current);
    setResting(false);
  }
  // Only taking the wheel off the page stops a spin.
  useEffect(() => () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    window.clearTimeout(resumeIdleRef.current);
    if (flashRafRef.current) cancelAnimationFrame(flashRafRef.current);
    // The bitmaps' memory goes back at once.
    const layers = layersRef.current;
    layersRef.current = null;
    if (layers) [layers.under, layers.over, layers.lettering, layers.face, layers.picture, layers.upright, layers.flipped, layers.names, layers.front].forEach(freeSurface);
  }, []);

  // Fold the CSS idle angle into the drawn rotation and stop the CSS rotation.
  function foldIdle() {
    const canvas = canvasRef.current;
    if (!idleRef.current || !canvas) return;
    idleRef.current = false;
    const m = getComputedStyle(canvas).transform;
    let angle = 0;
    const parts = m && m !== 'none' ? m.slice(m.indexOf('(') + 1, -1).split(',').map(Number) : [];
    if (parts.length >= 4 && parts.every(Number.isFinite)) angle = Math.atan2(parts[1], parts[0]);
    canvas.classList.remove('is-idle');
    rotationRef.current += angle;
    drawRef.current?.(rotationRef.current);
  }

  // The spin. Everything it needs is taken when it starts: the slices (names,
  // weights, colours), the winners, the duration, the easing. The parent may
  // render again while the wheel turns (a new array with the same names, the
  // confetti ending, a field that recomputes the list…): the wheel keeps
  // turning, lands on the winner it drew and calls onComplete once.
  function spin() {
    const segs = segments;
    if (segs.length === 0) {
      // Nothing to draw from: answer anyway, so the parent is not left waiting.
      animationRef.current = requestAnimationFrame(() => onCompleteRef.current([]));
      return;
    }
    hasSpunRef.current = true;
    window.clearTimeout(resumeIdleRef.current);
    if (flashRafRef.current) cancelAnimationFrame(flashRafRef.current);
    highlightRef.current = null;
    spinRef.current = null;
    // Turning from here on: the idle angle folded in below is only turned
    // from the bitmaps, not drawn again.
    animatingRef.current = true;
    foldIdle();
    setIsAnimating(true);
    setResting(true);
    startTimeRef.current = Date.now();

    // Reduced motion: one short, gentle turn instead of the long spin.
    const reduce = reducedMotion();
    const currentRotation = rotationRef.current;
    const real = drive === 'friction' && !reduce && spinDuration > 0;
    // (a little more than a turn per second: the names stay names, not a blur)
    const spins = reduce ? REDUCED_SPIN_TURNS : real ? Math.max(3, spinDuration * 1.15 + cryptoRandom() - 0.5) : 10 + cryptoRandom() * 5;
    let randomAngle = cryptoRandom() * Math.PI * 2;
    // A result drawn beforehand: stop somewhere inside its slice (never on an
    // edge), after the same number of turns as any other spin.
    const landOn = landOnRef.current;
    const target = landOn !== undefined && Number.isInteger(landOn) ? segs[landOn] : undefined;
    if (target) {
      const TWO_PI = Math.PI * 2;
      const inSlice = target.startAngle + (0.14 + cryptoRandom() * 0.72) * (target.endAngle - target.startAngle);
      // Pointer on the right: the slice under it is at π/2 − rotation.
      const wantedMod = (((Math.PI / 2 - inSlice) % TWO_PI) + TWO_PI) % TWO_PI;
      const afterTurns = (((currentRotation + spins * TWO_PI) % TWO_PI) + TWO_PI) % TWO_PI;
      randomAngle = (((wantedMod - afterTurns) % TWO_PI) + TWO_PI) % TWO_PI;
    }
    let totalRotation = spins * Math.PI * 2 + randomAngle;
    const finalRotation = currentRotation + totalRotation;

    const finalRotMod = ((finalRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    // Right pointer: segment angle = π/2 - finalRotation
    const pointerInWheelSpace = ((Math.PI / 2 - finalRotMod) + Math.PI * 2) % (Math.PI * 2);

    let winnerIndex = segs.length - 1;
    for (let i = 0; i < segs.length; i++) {
      if (pointerInWheelSpace >= segs[i].startAngle && pointerInWheelSpace < segs[i].endAngle) {
        winnerIndex = i; break;
      }
    }

    // The winner is drawn. A real tongue never rests bent under a pin that has just
    // passed: it slips, and the wheel ends a hair further, in the same slice.
    if (real && !target) {
      const won = segs[winnerIndex];
      const past = won.endAngle - pointerInWheelSpace;
      const clear = PIN_SLIPS * 1.06;
      if (past >= 0 && past < clear && won.endAngle - won.startAngle > clear * 2.4) totalRotation += clear - past;
    }

    let winners = [segs[winnerIndex].pseudo];

    if (winnersCount > 1) {
      const additionalWinners: string[] = [];
      const availableIndices = segs.map((_, i) => i).filter(i => i !== winnerIndex);
      for (let i = 1; i < winnersCount && availableIndices.length > 0; i++) {
        const availableSegments = availableIndices.map(idx => segs[idx]);
        const availableTotalWeight = availableSegments.reduce((sum, s) => sum + s.weight, 0);
        const rand = cryptoRandom() * availableTotalWeight;
        let cum = 0;
        for (let j = 0; j < availableSegments.length; j++) {
          cum += availableSegments[j].weight;
          if (rand <= cum) {
            additionalWinners.push(availableSegments[j].pseudo);
            availableIndices.splice(j, 1);
            break;
          }
        }
      }
      winners = [segs[winnerIndex].pseudo, ...additionalWinners];
    }
    const winColor = segs[winnerIndex]?.color;
    // The wheel draws these slices until the win has been shown.
    spinRef.current = { segments: segs };

    const duration = reduce ? REDUCED_SPIN_MS : spinDuration * 1000;
    // Editorial spin curve — `cubic-bezier(0.17, 0.67, 0.16, 0.99)`.
    // Snappy initial kick (segments fly past), then a very long smooth
    // deceleration as the wheel coasts toward the winning slice. Matches
    // the `transition` declared on the SVG <g> in the zip prototype.
    // About 0.3 s of push before the long coast.
    const ease = reduce ? GENTLE_EASE_OUT : withWindup(real ? frictionSpin(spinDuration, totalRotation / (Math.PI * 2), segs.length) : ED_SPIN_EASING, Math.min(0.12, 320 / Math.max(1, duration)));
    const startRotation = currentRotation;
    // the last frame's angle and time, for the speed; the slice whose pin the tongue is on
    let seen = { rotation: startRotation, at: startTimeRef.current };
    let bent = -1;
    holdPointer(0);

    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const progress = duration > 0 ? Math.min(elapsed / duration, 1) : 1;
      const easeOut = ease(progress);

      let newRotation = startRotation + totalRotation * easeOut;
      // The last pins of a real wheel, slow enough to be followed one by one: the
      // tongue bends under the pin and holds the wheel back a hair, then slips.
      let onPin = false;
      if (real) {
        const now = Date.now();
        const speed = (newRotation - seen.rotation) / Math.max(1, now - seen.at) * 1000;
        seen = { rotation: newRotation, at: now };
        const at = ((Math.PI / 2 - newRotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const here = segs.findIndex((sg) => at >= sg.startAngle && at < sg.endAngle);
        const slice = segs[here];
        if (slice && progress > 0.4 && progress < 1 && speed < FOLLOW_UNDER && segs.length > 1 && slice.endAngle - slice.startAngle > PIN_SLIPS * 2.4) {
          onPin = true;
          // how far the pin that comes, or the one that has just come, is past the pointer's line
          const passed = slice.endAngle - at;
          const coming = at - slice.startAngle;
          const past = coming < PIN_MEETS ? -coming : passed;
          const slow = Math.min(1, (FOLLOW_UNDER - speed) / (FOLLOW_UNDER * 0.6));
          const hold = PIN_HOLD * slow;
          const pin = past < 0 ? here : (here + 1) % segs.length;
          if (past < PIN_SLIPS + hold) {
            const share = (past + PIN_MEETS) / (PIN_SLIPS + hold + PIN_MEETS);
            newRotation -= hold * share * share;
            bent = pin;
            holdPointer(Math.atan((past + PIN_MEETS - hold * share * share) * ARM_PER_RADIAN) * (180 / Math.PI));
          } else {
            newRotation -= hold * Math.exp(-(past - PIN_SLIPS - hold) / 0.012);
            if (bent >= 0) {
              bent = -1;
              releasePointer();
              hapticTick();
              onTickRef.current?.();
            }
          }
        }
      }
      rotationRef.current = newRotation;
      // Bypass React state during the spin — draw directly to canvas via the ref.
      // This avoids 60fps full component re-renders + 60fps full canvas redraws
      // (the draw effect would re-fire on every rotation state change). We sync
      // the React state once at the end of the spin below.
      // Every frame is drawn, and costs the same whatever the number of names:
      // the face is a bitmap drawn once (buildLayers), turned and copied.
      drawRef.current?.(newRotation);

      {
        const pointerAngle = ((Math.PI / 2 - newRotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        let currentSeg = segs.length - 1;
        for (let i = 0; i < segs.length; i++) {
          if (pointerAngle >= segs[i].startAngle && pointerAngle < segs[i].endAngle) {
            currentSeg = i; break;
          }
        }
        if (currentSeg !== lastTickSegmentRef.current) {
          const first = lastTickSegmentRef.current === -1;
          lastTickSegmentRef.current = currentSeg;
          // (a pin the tongue is resting on clicks when it slips, above)
          if (!onPin) {
            if (!first && segs.length > 1) {
              bent = -1;
              holdPointer(0);
              kickPointer();
              hapticTick(); // a light tap on phones, as each peg hits the flapper
            }
            onTickRef.current?.();
          }
          onPointerColorRef.current?.(segs[currentSeg]?.color ?? '#ffffff');
        }
      }

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      // Landed: this branch runs once per spin, so onComplete is called once.
      // Sync React state with the final rotation (we bypassed setState during
      // the animation to avoid re-renders; this catches the state up), and
      // paint the final angle so the wheel rests exactly on the winner.
      animationRef.current = undefined;
      animatingRef.current = false;
      // The tongue at rest: straight, or leaning on the pin that was about to come.
      if (bent >= 0) {
        const at = ((Math.PI / 2 - newRotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const coming = at - (segs.find((sg) => at >= sg.startAngle && at < sg.endAngle)?.startAngle ?? 0);
        if (coming < PIN_MEETS) holdPointer(Math.atan((PIN_MEETS - coming) * ARM_PER_RADIAN) * (180 / Math.PI));
        else releasePointer();
      }
      drawRef.current?.(newRotation);
      setRotation(newRotation);
      setIsAnimating(false);
      // (with the real brake the page brings the ticket a moment later, and the double tap with it)
      if (drive === 'friction') hapticTick();
      else hapticWin();
      onCompleteRef.current(winners, winColor, { slices: segs, index: winnerIndex, rotation: newRotation, percent: showPercent });
      celebrate(winnerIndex);
    };

    animationRef.current = requestAnimationFrame(animate);
  }

  // A spin starts when isSpinning turns true and the wheel is not already
  // turning. New props never stop it (see the clean-up above, run on unmount).
  useEffect(() => {
    if (isSpinning && !animatingRef.current) spin();
  }, [isSpinning]); // eslint-disable-line react-hooks/exhaustive-deps

  // Skip: the spin's clock is set past its end, so its next frame is the last
  // one (the landing branch of animate(): final angle, onComplete once).
  useEffect(() => {
    if (skipToken && animatingRef.current) startTimeRef.current = 0;
  }, [skipToken]);

  // The page has taken the shares it was given: the wheel reads them from it again.
  useEffect(() => { setLive(null); }, [participants]);
  // Other slices, other pins: the tongue has nothing left to lean on.
  useEffect(() => { if (!animatingRef.current) holdPointer(0); }, [segments]); // eslint-disable-line react-hooks/exhaustive-deps

  if (participants.length === 0) return null;

  // ── The pins as handles (onWeigh) ─────────────────────────────────────────
  // A pie whose slices are resized by hand (direct manipulation: the thing and
  // its control are the same object, and the change shows as it is made). The
  // pin between two slices moves along the rim; what one gains the other
  // loses, the rest of the wheel does not move. Half-percent steps, 1 % at
  // least. The keyboard and screen readers have the list's own sliders.
  const weighable = !!onWeigh && !compact && !displaySize && wheelShape === 'circle' && borderStyle !== 'none'
    && participants.length >= 2 && participants.length <= WEIGH_MAX;
  const canGrip = weighable && !isSpinning && !isAnimating;
  /** The ring the pins stand on, as a share of the box's width (see pinPoints). */
  const pinRing = (() => {
    const sz = canvasDisplaySize, k = sz / 480;
    return (sz / 2 - Math.max(2, Math.round(2 * k)) - Math.max(5, Math.round(12 * k)) / 2) / sz;
  })();
  /** A point of the window seen from the wheel: distance to the centre (1 = the box's half width) and angle in the wheel's own space. */
  const fromCentre = (x: number, y: number, rotation: number) => {
    const box = wrapRef.current!.getBoundingClientRect();
    const dx = x - box.left - box.width / 2, dy = y - box.top - box.height / 2;
    const turn = Math.PI * 2;
    return { px: Math.hypot(dx, dy), half: box.width / 2, angle: (((Math.atan2(dy, dx) + Math.PI / 2 - rotation) % turn) + turn) % turn };
  };
  /** The pin within reach of a pointer, if there is one. */
  const pinNear = (x: number, y: number, reach: number): number | null => {
    const at = fromCentre(x, y, rotationRef.current);
    const ring = pinRing * 2 * at.half;
    if (Math.abs(at.px - ring) > reach) return null;
    let best: number | null = null, bestGap = reach;
    segments.forEach((sg, i) => {
      const d = Math.abs(at.angle - sg.startAngle);
      const gap = Math.min(d, Math.PI * 2 - d) * ring;
      if (gap <= bestGap) { best = i; bestGap = gap; }
    });
    return best;
  };
  const enterWheel = (e: React.PointerEvent) => {
    // a wheel that is being aimed at stands still, and its pins come forward
    if (!canGrip || e.pointerType !== 'mouse') return;
    foldIdle();
    setNearWheel(true);
  };
  const leaveWheel = (e: React.PointerEvent) => {
    if (pullRef.current || e.pointerType !== 'mouse') return;
    setGrip(null);
    setNearWheel(false);
    if (weighable && !hasSpunRef.current && !animatingRef.current) startIdle();
  };
  const movePointer = (e: React.PointerEvent) => {
    const pull = pullRef.current;
    if (!pull) {
      if (!canGrip || e.pointerType !== 'mouse' || e.buttons) return;
      const i = pinNear(e.clientX, e.clientY, 20);
      if (i !== (grip?.i ?? null)) setGrip(i === null ? null : { i, held: false });
      return;
    }
    const { i, from, start, rotation } = pull;
    const n = from.length, p = (i - 1 + n) % n;
    const turn = Math.PI * 2;
    const pair = from[p] + from[i];
    // how much of the turn lies between the start of the first of the two and the pointer
    let part = ((((fromCentre(e.clientX, e.clientY, rotation).angle - start) % turn) + turn) % turn) / turn * 100;
    // past either end of the pair: held at the end that is closer
    if (part > pair) part = part - pair < 100 - part ? pair : 0;
    const mine = Math.min(pair - 1, Math.max(1, Math.round(part * 2) / 2));
    if (mine === pull.last) return;
    pull.last = mine;
    pull.moved = true;
    const next = [...from];
    next[p] = mine;
    next[i] = Math.round((pair - mine) * 100) / 100;
    // the first slice starts at the wheel's zero: moving that pin turns the zero, not the others
    if (i === 0) rotationRef.current = rotation + ((mine - from[p]) / 100) * turn;
    pull.next = next;
    hapticTick();
    onTickRef.current?.();
    setLive(next);
  };
  const takePin = (e: React.PointerEvent) => {
    if (!canGrip || (e.pointerType === 'mouse' && e.button !== 0)) return;
    // a finger takes a handle it can see, never a bare pin: a swipe across the
    // rim spins the wheel, it does not change anyone's chances
    if (e.pointerType !== 'mouse' && !(e.target as Element).closest?.('.wheel-grip')) return;
    const i = pinNear(e.clientX, e.clientY, e.pointerType === 'mouse' ? 20 : 30);
    if (i === null) return;
    e.preventDefault();
    foldIdle();
    const total = segments.reduce((sum, sg) => sum + sg.weight, 0) || 1;
    const from = segments.map((sg) => (sg.weight / total) * 100);
    const p = (i - 1 + from.length) % from.length;
    pullRef.current = { i, from, start: segments[p].startAngle, rotation: rotationRef.current, last: from[p], next: from, moved: false };
    try { wrapRef.current?.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
    setGrip({ i, held: true });
  };
  const dropPin = (e: React.PointerEvent) => {
    const pull = pullRef.current;
    if (!pull) return;
    pullRef.current = null;
    // (the click that ends the pull must not spin the wheel)
    pulledAtRef.current = Date.now();
    setGrip(e.pointerType === 'mouse' ? { i: pull.i, held: false } : null);
    if (pull.moved) { setRotation(rotationRef.current); onWeigh?.(pull.next); }
  };
  // Where the handles are drawn: the pin under the mouse; every pin on a touch
  // screen once the slices are unequal (there is no hover to find them with).
  const showAllGrips = canGrip && pointerFine === false && mode === 'advanced';
  const gripAt = (i: number) => {
    const a = segments[i].startAngle + (idleRef.current ? 0 : rotationRef.current) - Math.PI / 2;
    return { left: `${50 + Math.cos(a) * pinRing * 100}%`, top: `${50 + Math.sin(a) * pinRing * 100}%`, '--turn': `${a + Math.PI / 2}rad`, '--cx': Math.cos(a).toFixed(3), '--cy': Math.sin(a).toFixed(3) } as CSSProperties;
  };
  const grips = !canGrip ? [] : showAllGrips ? segments.map((_, i) => i) : grip ? [grip.i] : [];
  // The mouse is over the wheel: every pin shows it can be taken.
  const knobs = canGrip && nearWheel && pointerFine !== false ? segments.map((_, i) => i).filter((i) => i !== grip?.i) : [];

  // A sideways flick on the wheel spins it. A tap is a click (see below); a
  // finger that goes up or down scrolls the page, as anywhere else on it.
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    if (e.touches.length !== 1 || !touch) { touchStartRef.current = null; return; }
    const box = wrapRef.current?.getBoundingClientRect();
    touchStartRef.current = {
      x: touch.clientX, y: touch.clientY,
      scrollX: window.scrollX, scrollY: window.scrollY,
      left: box?.left ?? 0, top: box?.top ?? 0,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    if (!start || !touch || e.touches.length > 0 || !onSpin || isSpinning || animatingRef.current) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Mostly sideways, and long enough not to be a tap.
    if (Math.abs(dx) <= 40 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return;
    // The page, or a scrolling row around the wheel, moved: that was a scroll.
    if (window.scrollY !== start.scrollY || window.scrollX !== start.scrollX) return;
    const box = wrapRef.current?.getBoundingClientRect();
    if (box && (Math.abs(box.left - start.left) > 8 || Math.abs(box.top - start.top) > 8)) return;
    e.preventDefault(); // no click after the flick: one gesture, one spin
    onSpin();
  };

  const handleTouchCancel = () => { touchStartRef.current = null; };

  // A click inside the round face spins. The round frame is measured, not the
  // canvas, whose box grows while the idle rotation turns it.
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSpin || isSpinning || isAnimating || animatingRef.current) return;
    // a pin was being moved, or pressed: that is not a launch
    if (Date.now() - pulledAtRef.current < 350) return;
    const rect = (e.currentTarget.parentElement ?? e.currentTarget).getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    // Display radius in CSS pixels
    const displayRadius = rect.width / 2;
    if (dx * dx + dy * dy <= displayRadius * displayRadius) {
      onSpin();
    }
  };

  return (
    <div className={compact ? 'wheel-root is-compact' : 'wheel-root'}>
      {/* The box is the wheel's size; the flapper reaches a little beyond it on the right. */}
      <div
        ref={wrapRef}
        className={compact || displaySize ? 'wheel-box' : 'wheel-box is-fluid'}
        style={displaySize
          ? { width: displaySize, height: displaySize }
          : compact ? { width: `${canvasDisplaySize}px`, height: `${canvasDisplaySize}px` } : undefined}
        {...(weighable ? {
          onPointerEnter: enterWheel, onPointerLeave: leaveWheel, onPointerMove: movePointer,
          onPointerDown: takePin, onPointerUp: dropPin, onPointerCancel: dropPin,
          'data-weigh': grip?.held ? 'held' : grip ? 'near' : 'on',
        } : {})}
      >
        {frame && <div className="wheel-frame" aria-hidden="true">{frame}</div>}
        <div className={compact ? 'wheel-disc' : 'wheel-disc has-shadow'}>
          <canvas
            ref={canvasRef}
            className="wheel-face"
            width={canvasPixelSize}
            height={canvasPixelSize}
            style={{ cursor: onSpin && !isSpinning && !isAnimating ? 'pointer' : 'default' }}
            onClick={handleCanvasClick}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
          />
        </div>

        {/* The invitation: words on two arcs round the hub, still while the
            wheel turns under them. Read out by the hub's own name instead. */}
        {invitation && (
          <div className={inviteShown ? 'wheel-invite' : 'wheel-invite is-hidden'} aria-hidden="true">
            <svg className="wheel-invite-words" viewBox="0 0 1000 1000" focusable="false">
              <defs>
                <path id={`${inviteId}-a`} d={inviteCircle(invitation.top.r, true)} />
                {invitation.sub && <path id={`${inviteId}-b`} d={inviteCircle(invitation.sub.r, false)} />}
              </defs>
              <text className="wheel-invite-top" fontSize={invitation.top.fs.toFixed(1)} textAnchor="middle">
                <textPath href={`#${inviteId}-a`} startOffset="50%">{invitation.top.text}</textPath>
              </text>
              {invitation.sub && (
                <text className="wheel-invite-sub" fontSize={invitation.sub.fs.toFixed(1)} textAnchor="middle">
                  <textPath href={`#${inviteId}-b`} startOffset="50%">{invitation.sub.text}</textPath>
                </text>
              )}
            </svg>
          </div>
        )}

        {/* Flapper: a lacquered tongue on a brass pivot; its tip rests on the pins. */}
        <div className="wheel-flapper" aria-hidden="true">
          <div ref={pointerRef} className="wheel-flapper-arm">
            {FLAPPER}
          </div>
        </div>

        {/* The pins come forward under the mouse; the one within reach is a
            handle, and says what pulling it does until it is pulled. */}
        {knobs.map((i) => <i key={`k${i}`} className="wheel-knob" style={gripAt(i)} aria-hidden="true" />)}
        {grip && !grip.held && canGrip && !showAllGrips && (
          <span className="wheel-tip" style={gripAt(grip.i)} aria-hidden="true">{weighWords(uiLang).pull}</span>
        )}
        {grips.map((i) => (
          <span key={i} className={`wheel-grip${grip?.held && grip.i === i ? ' is-held' : ''}`} style={gripAt(i)} aria-hidden="true">
            <svg viewBox="0 0 32 32" focusable="false"><path d="M12.5 10.5 L7 16 L12.5 21.5 M19.5 10.5 L25 16 L19.5 21.5" /></svg>
          </span>
        ))}

        {/* The hub is the spin button. Under the invitation it is a plain
            cap (its name, read out, says what it does). */}
        {showCenterSpin && (
          <button
            type="button"
            onClick={onSpin}
            disabled={isSpinning}
            className={inviteOn ? 'btn-spin-center is-plain' : medalOn ? 'btn-spin-center is-medal' : 'btn-spin-center'}
            aria-label={hubText[2]}
          >
            {inviteOn ? null : medalOn ? (
              <svg className="spin-medal" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                {engraving && (
                  <>
                    <defs>
                      <path id={`${inviteId}-m`} d={inviteCircle(MEDAL_R, true, 50)} />
                      {engraving.sub && <path id={`${inviteId}-n`} d={inviteCircle(engraving.sub.r, false, 50)} />}
                    </defs>
                    <text className="spin-medal-top" fontSize={engraving.top.fs.toFixed(2)} textAnchor="middle">
                      <textPath href={`#${inviteId}-m`} startOffset="50%">{engraving.top.text}</textPath>
                    </text>
                    {engraving.sub && (
                      <text className="spin-medal-sub" fontSize={engraving.sub.fs.toFixed(2)} textAnchor="middle">
                        <textPath href={`#${inviteId}-n`} startOffset="50%">{engraving.sub.text}</textPath>
                      </text>
                    )}
                  </>
                )}
                <path className="spin-medal-play" d="M43.2 36.2 Q43.2 33.4 45.7 34.8 L66.4 47.3 Q68.8 48.8 66.4 50.3 L45.7 62.8 Q43.2 64.2 43.2 61.4 Z" />
              </svg>
            ) : isSpinning ? (
              <span className="spin-loading"><span /><span /><span /></span>
            ) : (
              <>
                <span className="spin-label" style={hubCharsStyle(hubText[0])}>{hubText[0]}</span>
                {hubSub && <span className="spin-sub">{hubSub}</span>}
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
