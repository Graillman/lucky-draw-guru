import { type CSSProperties, type ReactNode, useEffect, useRef, useState, useMemo } from "react";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { hapticTick, hapticWin } from "@/lib/haptics";
import { useOptionalLanguage } from "@/contexts/LanguageContext";
import { EXTRA_UI } from "@/i18n/extra";
import { spinShortcutLabel } from "@/hooks/useSpinShortcut";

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
  /** Called when the wheel stops, with the winners and the colour of the winning slice. */
  onComplete: (winners: string[], color?: string) => void;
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
}

/** Motifs printed on a slice: polka dots, candy stripes, little stars, snowflakes. */
export type SliceMotif = 'dots' | 'stripes' | 'stars' | 'flakes';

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
  cache: Map<string, CanvasPattern | null>, ctx: CanvasRenderingContext2D,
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

// Colour of slice i of n: the palette in turn, except that the last slice never
// takes the colour of the first one, which it touches.
export function sliceColor(palette: string[], i: number, n: number): string {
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
function pathStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, points: number) {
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

function pathHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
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

function pathHexagon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawShapePath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, shape: string) {
  switch (shape) {
    case 'star6':   pathStar(ctx, cx, cy, r, 6); break;
    case 'star8':   pathStar(ctx, cx, cy, r, 8); break;
    case 'heart':   pathHeart(ctx, cx, cy, r); break;
    case 'hexagon': pathHexagon(ctx, cx, cy, r); break;
    default: ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); break;
  }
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
const GENTLE_EASE_OUT = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.sin((x * Math.PI) / 2));

export function SpinningWheel({
  participants, isSpinning, onComplete, mode, winnersCount,
  onSpin, onTick, colors, borderStyle = 'default', backgroundImage, onPointerColor, showPercent = false,
  size = 480, spinDuration = 7, clickToSpinLabel, clickToSpinSub, compact = false,
  wheelShape = 'circle', hubTheme = 'default', idleAnimation = true,
  centerSpinButton = true, displaySize, landOnIndex, hubLabel, frame, slicePatterns, keysHint = false,
}: SpinningWheelProps) {
  const uiLang = useOptionalLanguage()?.language ?? "en";
  const hubText = hubLabel ?? HUB_TEXT[uiLang] ?? EXTRA_UI[uiLang]?.hub ?? HUB_TEXT.en;
  // Under the hub: "tap here" on a touch screen. With a mouse, the keys that spin
  // the wheel where the page has them, and nothing otherwise ("tap" would be wrong).
  const [hubSub, setHubSub] = useState<string>(hubText[1]);
  useEffect(() => {
    const fine = typeof window.matchMedia === "function" && window.matchMedia("(pointer: fine)").matches;
    setHubSub(fine ? (keysHint ? spinShortcutLabel() : "") : hubText[1]);
  }, [keysHint, hubText]);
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

  // Swipe-to-spin: where the finger came down, and where the page and the
  // wheel were then (a finger that scrolled the page must not spin).
  const touchStartRef = useRef<{ x: number; y: number; scrollX: number; scrollY: number; left: number; top: number } | null>(null);

  const isAdvanced = mode === "advanced";

  const themeColor = isAdvanced ? 'hsl(215, 92%, 44%)' : 'hsl(240, 3%, 12%)';
  const themeColorLight = isAdvanced ? 'hsl(215, 92%, 56%)' : 'hsl(240, 3%, 30%)';
  const themeColorDark = isAdvanced ? 'hsl(215, 92%, 36%)' : 'hsl(240, 3%, 8%)';
  const themeColorGlow = isAdvanced ? 'hsla(215, 92%, 44%, 0.3)' : 'hsla(240, 3%, 12%, 0.3)';
  const themeColorHalf = isAdvanced ? 'hsla(215, 92%, 44%, 0.5)' : 'hsla(240, 3%, 12%, 0.5)';
  const themeStroke = isAdvanced ? 'hsl(215, 92%, 36%)' : 'hsl(240, 3%, 8%)';

  const segments = useMemo<Segment[]>(() => {
    const totalWeight = participants.reduce((sum, p) => sum + (mode === "simple" ? 1 : p.weight), 0);
    let currentAngle = 0;
    return participants.map((p, i) => {
      const weight = mode === "simple" ? 1 : p.weight;
      const segmentAngle = (weight / totalWeight) * Math.PI * 2;
      const segment = {
        pseudo: p.pseudo,
        weight,
        color: sliceColor(COLORS, i, participants.length),
        startAngle: currentAngle,
        endAngle: currentAngle + segmentAngle,
      };
      currentAngle += segmentAngle;
      return segment;
    });
  }, [participants, mode, colors]);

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
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (!fonts || typeof fonts.load !== 'function') return;
    fonts.load(`${LABEL_WEIGHT} 24px 'RWP Bitter'`).then(() => { if (alive) setFontReady(true); }).catch(() => { /* fallback face */ });
    return () => { alive = false; };
  }, []);
  // Size and wording of each label, computed once per list (not per frame).
  const labelCacheRef = useRef<{ segs: Segment[]; labels: { text: string; fs: number; dark: boolean; pct?: string; pfs?: number; reserve?: number }[] } | null>(null);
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
  // Drawn at the size it is shown (the canvas fills the wrapper), in steps of
  // 40px: sharp on a big screen, light on a phone. Compact wheels keep their
  // fixed size.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [shownSize, setShownSize] = useState<number | null>(null);
  useEffect(() => {
    const el = wrapRef.current;
    if ((compact && !displaySize) || !el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((items) => {
      const w = items[0]?.contentRect.width ?? 0;
      if (w > 0) setShownSize(Math.max(240, Math.min(960, Math.ceil(w / 40) * 40)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact, displaySize]);
  const canvasDisplaySize = compact && !displaySize ? size : (shownSize ?? size);
  const canvasPixelSize = canvasDisplaySize * dpr;

  // ─── Draw function — extracted from the useEffect so we can call it directly
  // during the spin animation (bypassing React state and avoiding 60fps re-renders).
  const drawRef = useRef<((rotation: number) => void) | null>(null);
  // Motif fills, made once per motif, colour and wheel size.
  const motifCacheRef = useRef<Map<string, CanvasPattern | null>>(new Map());
  // Winning slice flash, read by the draw function.
  const highlightRef = useRef<{ index: number; alpha: number } | null>(null);
  const flashRafRef = useRef<number>();
  const resumeIdleRef = useRef<number>();

  // ─── Draw effect ──────────────────────────────────────────────────────────
  useEffect(() => {
    labelCacheRef.current = null;
    const paint = (rotation: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // During a spin and its win flash, the slices the spin was started with.
    const segs = spinRef.current?.segments ?? segments;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sz = canvasDisplaySize;
    const scale = sz / 480; // all fixed pixel values were designed for 480px canvas
    const center = sz / 2;
    // The rim reaches the edge of the round frame; shaped wheels keep a margin for their glow.
    const radius = wheelShape === 'circle' ? sz / 2 - Math.max(2, Math.round(2 * scale)) : sz / 2 - 20;

    ctx.clearRect(0, 0, sz, sz);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // ── Shape clip (wraps wheel body; pointer + click text stay outside) ──
    const useShape = wheelShape !== 'circle';
    if (useShape) {
      ctx.save();
      drawShapePath(ctx, center, center, radius, wheelShape);
      ctx.clip();
      // Dark background so the shape doesn't show transparent holes
      drawShapePath(ctx, center, center, radius, wheelShape);
      ctx.fillStyle = 'hsl(222, 40%, 8%)';
      ctx.fill();
    }

    // ── Rotated context (wheel body) ──
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(rotation);
    ctx.translate(-center, -center);

    // (outer glow removed — clip handled by CSS border-radius on wrapper)

    // ── Wheel face ──────────────────────────────────────────────────────────
    const rimW = (borderStyle === 'none' || useShape) ? 0 : Math.max(5, Math.round(12 * scale));
    const faceR = radius - rimW;
    const hasImage = !!bgImgRef.current;

    // Slices: flat paint, no gradient.
    segs.forEach((segment) => {
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, faceR, segment.startAngle - Math.PI / 2, segment.endAngle - Math.PI / 2);
      ctx.closePath();
      // With a picture, slices are white so the image drawn afterwards covers them.
      ctx.fillStyle = hasImage ? 'rgba(255,255,255,1)' : segment.color;
      ctx.fill();
      // A printed motif, like wrapping paper (same path, filled with the tile).
      const motif = !hasImage && slicePatterns ? slicePatterns[segment.color] : undefined;
      if (motif) {
        const fill = motifFill(motifCacheRef.current, ctx, motif, segment.color, scale, dpr);
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      }
    });
    // The winning slice flashes when the wheel stops (labels stay on top).
    const hl = highlightRef.current;
    if (hl && hl.alpha > 0 && segs[hl.index]) {
      const sg = segs[hl.index];
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, faceR, sg.startAngle - Math.PI / 2, sg.endAngle - Math.PI / 2);
      ctx.closePath();
      ctx.fillStyle = `rgba(255,252,236,${hl.alpha.toFixed(3)})`;
      ctx.fill();
    }

    if (!hasImage) {
      // The face sits a little below the rim: a narrow shade along its edge.
      // (Round, so it looks the same at every angle of the wheel.)
      if (rimW > 0) {
        const shade = ctx.createRadialGradient(center, center, faceR * 0.9, center, center, faceR);
        shade.addColorStop(0, 'rgba(20,14,6,0)');
        shade.addColorStop(1, 'rgba(20,14,6,0.2)');
        ctx.beginPath();
        ctx.arc(center, center, faceR, 0, Math.PI * 2);
        ctx.fillStyle = shade;
        ctx.fill();
      }

      // Dividers: thin painted lines between slices.
      if (segs.length > 1) {
        ctx.strokeStyle = 'rgba(255,251,242,0.9)';
        ctx.lineWidth = Math.max(1, (segs.length > 40 ? 1 : 1.6) * scale);
        ctx.beginPath();
        segs.forEach((segment) => {
          const a = segment.startAngle - Math.PI / 2;
          ctx.moveTo(center, center);
          ctx.lineTo(center + Math.cos(a) * faceR, center + Math.sin(a) * faceR);
        });
        ctx.stroke();
      }

      // Lettering runs from the hub to the rim, so the name under the flapper
      // (3 o'clock) reads level, left to right, as on a real prize wheel.
      const rOut = faceR - Math.round(12 * scale);
      const rMin = Math.max(sz * 0.1222 + 12 * scale, faceR * 0.27);
      if (!labelCacheRef.current || labelCacheRef.current.segs !== segs) {
        const minFs = Math.max(7, 9 * scale);
        const labels = segs.map((segment) => {
          const segAngle = segment.endAngle - segment.startAngle;
          // Weighted wheels: the chance sits at the rim, the name just inside it.
          let pct: string | undefined;
          let pfs = 0;
          let reserve = 0;
          if (showPercent) {
            const share = segAngle / (Math.PI * 2);
            try { pct = new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'percent', maximumFractionDigits: share < 0.1 ? 1 : 0 }).format(share); }
            catch { pct = `${Math.round(share * 1000) / 10}%`; }
            pfs = Math.floor(Math.min(faceR * 0.085, 2 * rOut * Math.tan(Math.min(segAngle, 1.2) / 2) * 0.62));
            if (pfs >= minFs) { ctx.font = `${LABEL_WEIGHT} ${pfs}px ${LABEL_FONT}`; reserve = ctx.measureText(pct).width + pfs * 0.55; }
            else pct = undefined;
          }
          const fit = (t: string) => {
            ctx.font = `${LABEL_WEIGHT} 100px ${LABEL_FONT}`;
            const unit = Math.max(1, ctx.measureText(t).width) / 100; // text width per px of font size
            let fs = Math.min(faceR * 0.19, (rOut - reserve - rMin) / unit);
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
          return { text, fs: Math.max(6, Math.floor(fs)), dark: needsDarkText(segment.color), pct, pfs, reserve };
        });
        labelCacheRef.current = { segs, labels };
      }
      labelCacheRef.current.labels.forEach((label, i) => {
        const segment = segs[i];
        if (!segment || !label.text) return;
        const mid = (segment.startAngle + segment.endAngle) / 2 - Math.PI / 2;
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(mid);
        ctx.font = `${LABEL_WEIGHT} ${label.fs}px ${LABEL_FONT}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = label.dark ? INK : '#fffdf8';
        ctx.fillText(label.text, rOut - (label.reserve ?? 0), label.fs * 0.06);
        if (label.pct && label.pfs) {
          ctx.font = `${LABEL_WEIGHT} ${label.pfs}px ${LABEL_FONT}`;
          ctx.globalAlpha = 0.85;
          ctx.fillText(label.pct, rOut, label.pfs * 0.04);
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      });
    }

    // Rim with one pin per slice boundary: the flapper clicks on the pins.
    if (rimW > 0) {
      const ringR = radius - rimW / 2;
      ctx.beginPath();
      ctx.arc(center, center, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = borderStyle === 'gold' ? '#c99a2e' : borderStyle === 'white' ? '#fbf8f1' : RIM;
      ctx.lineWidth = rimW;
      ctx.stroke();
      // the turned inner edge of the rim catches a little light
      ctx.beginPath();
      ctx.arc(center, center, faceR + Math.max(0.5, 0.6 * scale), 0, Math.PI * 2);
      ctx.strokeStyle = borderStyle === 'white' ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = Math.max(1, scale);
      ctx.stroke();
      if (borderStyle === 'rainbow') {
        const steps = 12;
        for (let ri = 0; ri < steps; ri++) {
          ctx.beginPath();
          ctx.arc(center, center, radius - rimW / 2, (ri / steps) * Math.PI * 2 - Math.PI / 2, ((ri + 1) / steps) * Math.PI * 2 - Math.PI / 2);
          ctx.strokeStyle = `hsl(${ri * (360 / steps)}, 100%, 55%)`;
          ctx.lineWidth = rimW * 0.45;
          ctx.stroke();
        }
      }
      // Brass pin heads; their glint stays up and to the left whatever the
      // angle of the wheel, like a light in the room.
      const step = Math.max(1, Math.ceil(segs.length / 60));
      const pegR = Math.max(1.6, Math.min(rimW * 0.3, 3.4 * scale));
      const pins: [number, number][] = [];
      segs.forEach((segment, i) => {
        if (i % step) return;
        const a = segment.startAngle - Math.PI / 2;
        pins.push([center + Math.cos(a) * ringR, center + Math.sin(a) * ringR]);
      });
      ctx.beginPath();
      pins.forEach(([px, py]) => { ctx.moveTo(px + pegR, py); ctx.arc(px, py, pegR, 0, Math.PI * 2); });
      ctx.fillStyle = borderStyle === 'white' ? INK : BRASS;
      ctx.fill();
      if (borderStyle !== 'white') {
        ctx.strokeStyle = BRASS_EDGE;
        ctx.lineWidth = Math.max(0.6, 0.7 * scale);
        ctx.stroke();
        const off = pegR * 0.38;
        const gx = -off * Math.cos(rotation) - off * Math.sin(rotation);
        const gy = off * Math.sin(rotation) - off * Math.cos(rotation);
        const gr = Math.max(0.6, pegR * 0.34);
        ctx.beginPath();
        pins.forEach(([px, py]) => { ctx.moveTo(px + gx + gr, py + gy); ctx.arc(px + gx, py + gy, gr, 0, Math.PI * 2); });
        ctx.fillStyle = 'rgba(255,250,228,0.85)';
        ctx.fill();
      }
    }

    // Center circle (hub) — themed. Skipped when `showCenterSpin` is on so the
    // React `.btn-spin-center` overlay sits on a clean wheel center (no
    // double-stack of canvas hub + button).
    if (!showCenterSpin) {
      const hub = HUB_PRESETS[hubTheme];
      const hubBg0   = hub?.bg[0]  ?? 'hsl(222, 47%, 15%)';
      const hubBg1   = hub?.bg[1]  ?? 'hsl(222, 47%, 8%)';
      const hubBg2   = hub?.bg[2]  ?? 'hsl(222, 47%, 4%)';
      const hubBorder = hub?.border ?? themeColor;
      const hubInner  = hub?.inner  ?? themeColorHalf;
      const hubDot    = hub?.dot    ?? themeColor;

      const hubR = Math.round(30 * scale);
      const hubInnerR = Math.round(18 * scale);
      const hubDotR = Math.round(6 * scale);
      const centerGrad = ctx.createRadialGradient(center - Math.round(5 * scale), center - Math.round(5 * scale), 0, center, center, Math.round(35 * scale));
      centerGrad.addColorStop(0,   hubBg0);
      centerGrad.addColorStop(0.5, hubBg1);
      centerGrad.addColorStop(1,   hubBg2);
      ctx.beginPath();
      ctx.arc(center, center, hubR, 0, Math.PI * 2);
      ctx.fillStyle = centerGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(center, center, hubR, 0, Math.PI * 2);
      ctx.strokeStyle = hubBorder;
      ctx.lineWidth = Math.round(4 * scale);
      ctx.shadowColor = hubBorder;
      ctx.shadowBlur = Math.round(15 * scale);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(center, center, hubInnerR, 0, Math.PI * 2);
      ctx.strokeStyle = hubInner;
      ctx.lineWidth = Math.round(2 * scale);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(center, center, hubDotR, 0, Math.PI * 2);
      ctx.fillStyle = hubDot;
      ctx.fill();
    }

    ctx.restore(); // end of rotated context

    // ── Background image — FIXED (does not rotate with wheel) ──
    // Drawn after rotated context so it overlays segments but stays static.
    // Text + hub were already rendered inside the rotated ctx above.
    // We redraw hub on top after the image so it stays crisp.
    if (bgImgRef.current) {
      // 1. Draw image at full opacity — covers the white segment fills completely
      ctx.save();
      ctx.beginPath();
      if (useShape) drawShapePath(ctx, center, center, radius, wheelShape);
      else ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 1.0;
      ctx.drawImage(bgImgRef.current, center - radius, center - radius, radius * 2, radius * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();

      // 2. Second rotation pass: segment dividers + text drawn on top of image
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(rotation);
      ctx.translate(-center, -center);
      segs.forEach((seg) => {
        // Dividers
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.lineTo(
          center + Math.cos(seg.startAngle - Math.PI / 2) * radius,
          center + Math.sin(seg.startAngle - Math.PI / 2) * radius
        );
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(1, Math.round(scale));
        ctx.stroke();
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
        const visualAngle2 = ((textMidAngle2 + rotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const textRot2 = (visualAngle2 > Math.PI / 2 && visualAngle2 < Math.PI * 3 / 2)
          ? textMidAngle2 + Math.PI : textMidAngle2;
        ctx.rotate(textRot2);
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = Math.round(3 * scale);
        ctx.fillStyle = '#fff';
        ctx.fillText(displayName2, 0, 0);
        ctx.restore();
        ctx.restore(); // end segment clip
      });
      ctx.restore(); // end second rotation pass

      // 3. Redraw hub on top so it's always visible over the image. Skipped
      // when the React `.btn-spin-center` overlay handles the center.
      if (!showCenterSpin) {
        ctx.save();
        const hub2 = HUB_PRESETS[hubTheme];
        const hb0 = hub2?.bg[0] ?? 'hsl(222,47%,15%)';
        const hb1 = hub2?.bg[1] ?? 'hsl(222,47%,8%)';
        const hb2 = hub2?.bg[2] ?? 'hsl(222,47%,4%)';
        const hBorder = hub2?.border ?? themeColor;
        const hInner  = hub2?.inner  ?? themeColorHalf;
        const hDot    = hub2?.dot    ?? themeColor;
        const cg2 = ctx.createRadialGradient(center - Math.round(5*scale), center - Math.round(5*scale), 0, center, center, Math.round(35*scale));
        cg2.addColorStop(0, hb0); cg2.addColorStop(0.5, hb1); cg2.addColorStop(1, hb2);
        ctx.beginPath(); ctx.arc(center, center, Math.round(30*scale), 0, Math.PI * 2); ctx.fillStyle = cg2; ctx.fill();
        ctx.beginPath(); ctx.arc(center, center, Math.round(30*scale), 0, Math.PI * 2);
        ctx.strokeStyle = hBorder; ctx.lineWidth = Math.round(4*scale); ctx.shadowColor = hBorder; ctx.shadowBlur = Math.round(15*scale); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(center, center, Math.round(18*scale), 0, Math.PI * 2); ctx.strokeStyle = hInner; ctx.lineWidth = Math.round(2*scale); ctx.stroke();
        ctx.beginPath(); ctx.arc(center, center, Math.round(6*scale), 0, Math.PI * 2); ctx.fillStyle = hDot; ctx.fill();
        ctx.restore();
      }
    }

    // Release shape clip, then draw shape outline on top
    if (useShape) {
      ctx.restore(); // end shape clip
      ctx.save();
      drawShapePath(ctx, center, center, radius, wheelShape);
      const shapeStroke = borderStyle === 'gold' ? '#FFD700' : borderStyle === 'white' ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.18)';
      ctx.strokeStyle = shapeStroke;
      ctx.lineWidth = Math.round(5 * scale);
      ctx.shadowColor = shapeStroke;
      ctx.shadowBlur = Math.round(18 * scale);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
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
  }, [dpr, fontReady, segments, participants.length, mode, themeColor, themeColorDark, themeColorGlow, themeColorHalf, themeColorLight, themeStroke, borderStyle, bgImgVersion, isAnimating, clickToSpinLabel, clickToSpinSub, wheelShape, hubTheme, canvasDisplaySize, dpr, showCenterSpin, showPercent, slicePatterns]);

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

  // The win: the slice flashes twice and the wheel gives a small jolt. Then it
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
      highlightRef.current = { index, alpha: 0.62 * Math.max(0, Math.sin(t * Math.PI * 4)) * (1 - t * 0.5) };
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
  }
  // Only taking the wheel off the page stops a spin.
  useEffect(() => () => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    window.clearTimeout(resumeIdleRef.current);
    if (flashRafRef.current) cancelAnimationFrame(flashRafRef.current);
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
    foldIdle();
    animatingRef.current = true;
    setIsAnimating(true);
    startTimeRef.current = Date.now();

    // Reduced motion: one short, gentle turn instead of the long spin.
    const reduce = reducedMotion();
    const currentRotation = rotationRef.current;
    const spins = reduce ? REDUCED_SPIN_TURNS : 10 + cryptoRandom() * 5;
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
    const totalRotation = spins * Math.PI * 2 + randomAngle;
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
    const ease = reduce ? GENTLE_EASE_OUT : withWindup(ED_SPIN_EASING, Math.min(0.12, 320 / Math.max(1, duration)));
    const startRotation = currentRotation;

    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const progress = duration > 0 ? Math.min(elapsed / duration, 1) : 1;
      const easeOut = ease(progress);

      const newRotation = startRotation + totalRotation * easeOut;
      rotationRef.current = newRotation;
      // Bypass React state during the spin — draw directly to canvas via the ref.
      // This avoids 60fps full component re-renders + 60fps full canvas redraws
      // (the draw effect would re-fire on every rotation state change). We sync
      // the React state once at the end of the spin below.
      // Every frame is drawn: the face no longer uses per-slice gradients or
      // text shadows, so a redraw is cheap.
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
          if (!first && segs.length > 1) {
            kickPointer();
            hapticTick(); // a light tap on phones, as each peg hits the flapper
          }
          onTickRef.current?.();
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
      drawRef.current?.(newRotation);
      setRotation(newRotation);
      setIsAnimating(false);
      hapticWin();
      onCompleteRef.current(winners, winColor);
      celebrate(winnerIndex);
    };

    animationRef.current = requestAnimationFrame(animate);
  }

  // A spin starts when isSpinning turns true and the wheel is not already
  // turning. New props never stop it (see the clean-up above, run on unmount).
  useEffect(() => {
    if (isSpinning && !animatingRef.current) spin();
  }, [isSpinning]); // eslint-disable-line react-hooks/exhaustive-deps

  if (participants.length === 0) return null;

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

        {/* Flapper: a lacquered tongue on a brass pivot; its tip rests on the pins. */}
        <div className="wheel-flapper" aria-hidden="true">
          <div ref={pointerRef} className="wheel-flapper-arm">
            <svg viewBox="0 0 64 40" focusable="false">
              <path className="wheel-flapper-body" d="M2 20 L42 6.5 Q60 6 60 20 Q60 34 42 33.5 Z" fill="currentColor" />
              <path d="M9 17.6 L41 8.9" stroke="rgba(255,255,255,0.22)" strokeWidth="1.6" strokeLinecap="round" fill="none" />
              <circle cx="45" cy="20" r="6.2" fill={BRASS} stroke={BRASS_EDGE} strokeWidth="1.4" />
              <circle cx="43.3" cy="18.3" r="2" fill="rgba(255,250,228,0.85)" />
            </svg>
          </div>
        </div>

        {/* The hub is the spin button. */}
        {showCenterSpin && (
          <button
            type="button"
            onClick={onSpin}
            disabled={isSpinning}
            className="btn-spin-center"
            aria-label={hubText[2]}
          >
            {isSpinning ? (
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
